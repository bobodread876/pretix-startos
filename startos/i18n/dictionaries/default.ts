export const DEFAULT_LANG = 'en_US'
const dict = {
  'Set administrator password': 0,
  'Generate a password for the original pretix administrator.': 1,
  'Replace the administrator password?': 2,
  'Administrator login': 3,
  'Sign in at /control/ once pretix is ready. The initial email address is admin@localhost.': 4,
  'Configure SMTP': 5,
  'Add SMTP credentials for sending emails': 6,
  'Open ticket shops and the organizer dashboard.': 7,
  'Set the administrator password before starting pretix.': 8,
  'Choose an address for your ticket shop.': 9,
  'The database is ready.': 10,
  'Waiting for the database.': 11,
  'The queue is ready.': 12,
  'Waiting for the queue.': 13,
  'Ticket shop': 14,
  'The ticket shop is ready.': 15,
  'Waiting for the ticket shop.': 16,
  'Ticket worker': 17,
  'The ticket worker is ready.': 18,
  'Waiting for the ticket worker.': 19,
  'Scheduled jobs': 20,
  'Scheduled jobs are running.': 21,
  'Waiting for scheduled jobs.': 22,
  'Set Primary URL': 23,
  'Choose the address used in ticket links and email.': 24,
} as const
export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict
