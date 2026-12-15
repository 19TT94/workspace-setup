#!/usr/bin/env python3
"""Print Claude Code session activity per local day: sessions.py START END (YYYY-MM-DD, inclusive)."""
import collections
import datetime
import glob
import json
import os
import re
import sys

TICKET = re.compile(r'\b[A-Z][A-Z0-9]{1,9}-\d{1,6}\b')
BRANCH_TICKET = re.compile(r'(?<![^/\s])' + TICKET.pattern, re.I)
NOT_TICKETS = {'SHA', 'ISO', 'UTF', 'RFC', 'AES', 'RSA', 'TLS', 'SSL', 'GPT', 'CVE', 'HTTP', 'PEP', 'UTC'}


def find_tickets(pattern, text):
    keys = (key.upper() for key in pattern.findall(text))
    return {key for key in keys if key.split('-')[0] not in NOT_TICKETS}
REMINDER = re.compile(r'<system-reminder>.*?</system-reminder>', re.S)
PASTED = re.compile(r'<pasted_content.*?</pasted_content[^>]*>', re.S)


def text_of(content):
    if isinstance(content, list):
        content = ' '.join(c.get('text', '') for c in content if c.get('type') == 'text')
    content = REMINDER.sub('', content or '').strip()
    if content.startswith('[Request interrupted'):
        return ''
    stripped = PASTED.sub('', content).strip()
    return stripped or ('(pasted text)' if content else '')


def main(start, end):
    days = collections.defaultdict(dict)
    pattern = os.path.expanduser('~/.claude/projects/*/*.jsonl')
    for path in glob.glob(pattern):
        custom_title = ai_title = None
        seen = {}
        replayed = set()
        with open(path, errors='ignore') as handle:
            for line in handle:
                try:
                    row = json.loads(line)
                except ValueError:
                    continue
                custom_title = row.get('customTitle') or custom_title
                ai_title = row.get('aiTitle') or ai_title
                if row.get('type') != 'user' or row.get('isMeta') or row.get('isSidechain') or row.get('isCompactSummary'):
                    continue
                text = text_of(row.get('message', {}).get('content'))
                if not text or text.startswith('<') or not row.get('timestamp'):
                    continue
                key = row.get('uuid') or text
                if key in replayed:
                    continue
                replayed.add(key)
                stamp = datetime.datetime.fromisoformat(row['timestamp'].replace('Z', '+00:00'))
                day = stamp.astimezone().date().isoformat()
                if not start <= day <= end:
                    continue
                info = seen.setdefault(day, {'folders': set(), 'branches': set(), 'tickets': set(), 'prompts': []})
                info['folders'].add(os.path.basename(row.get('cwd') or ''))
                info['branches'].add(row.get('gitBranch') or '')
                info['tickets'].update(find_tickets(TICKET, text))
                info['prompts'].append(' '.join(text.split())[:160])
        for day, info in seen.items():
            title = custom_title or ai_title
            info['title'] = title
            info['tickets'].update(find_tickets(TICKET, title or ''))
            info['tickets'].update(find_tickets(BRANCH_TICKET, ' '.join(info['branches'])))
            days[day][os.path.basename(path)[:8]] = info

    for day in sorted(days):
        print(f"\n## {datetime.date.fromisoformat(day):%A} {day}")
        for session, info in days[day].items():
            print(f"- [{session}] {info['title'] or '(untitled)'}")
            print(f"  folder: {', '.join(sorted(info['folders']))} | branch: {', '.join(sorted(info['branches']))}"
                  f" | tickets: {', '.join(sorted(info['tickets'])) or 'none'} | prompts: {len(info['prompts'])}")
            for prompt in info['prompts'][:3]:
                print(f"    > {prompt}")


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
