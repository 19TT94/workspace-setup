#!/usr/bin/env python3
"""Print Claude Code session activity per local day: sessions.py START END (YYYY-MM-DD, inclusive)."""
import collections
import datetime
import glob
import json
import os
import re
import sys

TICKET = re.compile(r'\b[A-Z][A-Z0-9]{1,9}-\d{2,6}\b')
PASTED = re.compile(r'<pasted_content.*?</pasted_content[^>]*>', re.S)


def text_of(content):
    if isinstance(content, list):
        content = ' '.join(c.get('text', '') for c in content if c.get('type') == 'text')
    content = (content or '').strip()
    if content.startswith('[Request interrupted'):
        return ''
    stripped = PASTED.sub('', content).strip()
    return stripped or ('(pasted text)' if content else '')


def main(start, end):
    days = collections.defaultdict(dict)
    pattern = os.path.expanduser('~/.claude/projects/*/*.jsonl')
    for path in glob.glob(pattern):
        title = None
        seen = {}
        with open(path, errors='ignore') as handle:
            for line in handle:
                try:
                    row = json.loads(line)
                except ValueError:
                    continue
                title = row.get('customTitle') or row.get('aiTitle') or title
                if row.get('type') != 'user' or row.get('isMeta') or row.get('isSidechain'):
                    continue
                text = text_of(row.get('message', {}).get('content'))
                if not text or text.startswith('<') or not row.get('timestamp'):
                    continue
                stamp = datetime.datetime.fromisoformat(row['timestamp'].replace('Z', '+00:00'))
                day = stamp.astimezone().date().isoformat()
                if not start <= day <= end:
                    continue
                info = seen.setdefault(day, {'folders': set(), 'branches': set(), 'tickets': set(), 'prompts': []})
                info['folders'].add(os.path.basename(row.get('cwd') or ''))
                info['branches'].add(row.get('gitBranch') or '')
                info['tickets'].update(TICKET.findall(text))
                info['prompts'].append(' '.join(text.split())[:160])
        for day, info in seen.items():
            info['title'] = title
            info['tickets'].update(TICKET.findall(' '.join([title or '', *info['branches']])))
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
