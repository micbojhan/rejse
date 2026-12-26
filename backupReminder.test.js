import test from 'node:test';
import assert from 'node:assert/strict';
import { BACKUP_REMINDER_KEY, backupReminderDue, readBackupReminder, recordBackupExport } from './backupReminder.js';

function storage() {
  const values = new Map();
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
}

test('påmindelsen starter lokalt og udsættes i 30 dage ved eksport', () => {
  const target = storage();
  const start = new Date('2026-01-01T00:00:00Z');
  const reminder = readBackupReminder(target, start);
  assert.equal(backupReminderDue(reminder, new Date('2026-01-30T23:59:59Z')), false);
  assert.equal(backupReminderDue(reminder, new Date('2026-01-31T00:00:00Z')), true);
  const exported = recordBackupExport(target, reminder, new Date('2026-01-31T00:00:00Z'));
  assert.deepEqual(readBackupReminder(target), exported);
  assert.equal(backupReminderDue(exported, new Date('2026-02-01T00:00:00Z')), false);
});

test('ugyldig påmindelse erstattes ikke lydløst', () => {
  const target = storage();
  target.setItem(BACKUP_REMINDER_KEY, '{"startedAt":"invalid","lastExportAt":null}');
  assert.throws(() => readBackupReminder(target), /ugyldig/);
  assert.match(target.getItem(BACKUP_REMINDER_KEY), /invalid/);
});
