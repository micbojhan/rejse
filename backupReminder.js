export const BACKUP_REMINDER_KEY = 'pak-og-afsted-backup-reminder-v1';
export const BACKUP_REMINDER_DAYS = 30;

function isTimestamp(value) {
  if (typeof value !== 'string') return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.toISOString() === value;
}

export function readBackupReminder(storage, now = new Date()) {
  const saved = storage.getItem(BACKUP_REMINDER_KEY);
  if (saved === null) {
    const reminder = { startedAt: now.toISOString(), lastExportAt: null };
    storage.setItem(BACKUP_REMINDER_KEY, JSON.stringify(reminder));
    return reminder;
  }
  const reminder = JSON.parse(saved);
  if (!reminder || !isTimestamp(reminder.startedAt)
    || (reminder.lastExportAt !== null && !isTimestamp(reminder.lastExportAt))) {
    throw new Error('Påmindelsen om sikkerhedskopi er ugyldig.');
  }
  return reminder;
}

export function recordBackupExport(storage, reminder, now = new Date()) {
  const next = { ...reminder, lastExportAt: now.toISOString() };
  storage.setItem(BACKUP_REMINDER_KEY, JSON.stringify(next));
  return next;
}

export function backupReminderDue(reminder, now = new Date()) {
  const since = reminder.lastExportAt || reminder.startedAt;
  return now.getTime() - Date.parse(since) >= BACKUP_REMINDER_DAYS * 24 * 60 * 60 * 1000;
}
