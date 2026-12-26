import { useEffect, useState } from 'react';
import { BACKUP_REMINDER_KEY, backupReminderDue, readBackupReminder, recordBackupExport } from './backupReminder.js';

export function useBackupReminder() {
  const [reminder, setReminder] = useState(null);
  const [now, setNow] = useState(() => Date.now());
  const [error, setError] = useState(false);

  useEffect(() => {
    function refresh() {
      try {
        setReminder(readBackupReminder(localStorage));
        setError(false);
      } catch (problem) {
        console.error('Kunne ikke indlæse backup-påmindelsen:', problem);
        setError(true);
      }
      setNow(Date.now());
    }
    function storageChanged(event) {
      if (event.key === BACKUP_REMINDER_KEY || event.key === null) refresh();
    }
    refresh();
    window.addEventListener('focus', refresh);
    window.addEventListener('storage', storageChanged);
    const timer = window.setInterval(refresh, 24 * 60 * 60 * 1000);
    return () => {
      window.removeEventListener('focus', refresh);
      window.removeEventListener('storage', storageChanged);
      window.clearInterval(timer);
    };
  }, []);

  function recordExport() {
    try {
      const current = readBackupReminder(localStorage);
      setReminder(recordBackupExport(localStorage, current));
      setNow(Date.now());
      setError(false);
      return true;
    } catch (problem) {
      console.error('Kunne ikke gemme backup-påmindelsen:', problem);
      setError(true);
      return false;
    }
  }

  return { due: reminder ? backupReminderDue(reminder, new Date(now)) : false, error, recordExport };
}
