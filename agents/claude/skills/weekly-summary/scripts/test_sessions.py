import json
import os
import subprocess
import sys
import tempfile
import unittest

SCRIPT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sessions.py')
STAMP = '2026-12-10T15:00:00.000Z'
SESSION_FILE = 'abcdef12-0000-0000-0000-000000000000.jsonl'


def user(content, **extra):
    return {'type': 'user', 'timestamp': STAMP, 'cwd': '/work/app', 'gitBranch': 'main',
            'message': {'role': 'user', 'content': content}, **extra}


def run_sessions(rows):
    with tempfile.TemporaryDirectory() as home:
        project = os.path.join(home, '.claude', 'projects', 'proj')
        os.makedirs(project)
        with open(os.path.join(project, SESSION_FILE), 'w') as handle:
            handle.write('\n'.join(json.dumps(row) for row in rows) + '\n')
        result = subprocess.run([sys.executable, SCRIPT, '2026-12-07', '2026-12-13'],
                                env={**os.environ, 'HOME': home, 'USERPROFILE': home}, capture_output=True, text=True, check=True)
        return result.stdout


class SessionsTest(unittest.TestCase):
    def test_prompt_after_leading_system_reminder_is_counted(self):
        out = run_sessions([user([
            {'type': 'text', 'text': '<system-reminder>Codebase instructions</system-reminder>'},
            {'type': 'text', 'text': 'fix the login bug'},
        ])])
        self.assertIn('prompts: 1', out)
        self.assertIn('> fix the login bug', out)
        self.assertNotIn('Codebase instructions', out)

    def test_compaction_summary_is_not_counted_as_a_prompt(self):
        out = run_sessions([
            user('This session is being continued from a previous conversation', isCompactSummary=True),
            user('now add the retry logic'),
        ])
        self.assertIn('prompts: 1', out)
        self.assertIn('> now add the retry logic', out)
        self.assertNotIn('being continued', out)

    def test_prompt_replayed_in_a_resumed_session_is_counted_once(self):
        original = user('add the export button', uuid='u-1')
        replay = {**original, 'timestamp': '2026-12-12T15:00:00.000Z'}
        out = run_sessions([original, replay])
        self.assertIn('prompts: 1', out)
        self.assertEqual(out.count('## '), 1)

    def test_custom_title_wins_over_a_later_ai_title(self):
        out = run_sessions([
            {'type': 'custom-title', 'customTitle': 'Checkout rework'},
            user('start the checkout work'),
            {'type': 'ai-title', 'aiTitle': 'Fix cart totals'},
        ])
        self.assertIn('Checkout rework', out)
        self.assertNotIn('Fix cart totals', out)

    def test_lowercase_ticket_key_in_branch_name_is_reported(self):
        out = run_sessions([user('tidy the form', gitBranch='feature/abc-123-tidy-form')])
        self.assertIn('tickets: ABC-123', out)

    def test_short_ticket_key_is_detected(self):
        out = run_sessions([user('pick up ABC-1 today')])
        self.assertIn('tickets: ABC-1', out)

    def test_common_tokens_are_not_reported_as_tickets(self):
        out = run_sessions([user('hash with SHA-256, parse ISO-8601 dates, decode UTF-16')])
        self.assertIn('tickets: none', out)

    def test_version_fragment_in_branch_name_is_not_reported_as_a_ticket(self):
        out = run_sessions([user('bump the runtime', gitBranch='feature/upgrade-node-18')])
        self.assertIn('tickets: none', out)

    def test_one_digit_tokens_are_not_reported_as_tickets(self):
        out = run_sessions([user('compare HTTP-2 with PEP-8 and convert to UTC-5')])
        self.assertIn('tickets: none', out)


if __name__ == '__main__':
    unittest.main()
