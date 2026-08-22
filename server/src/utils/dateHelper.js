/**
 * Helper utility for handling Asia/Kolkata timezone business dates for attendance
 */

/**
 * Returns today's business date in Asia/Kolkata timezone formatted as a UTC midnight Date object (YYYY-MM-DDT00:00:00.000Z)
 * @param {Date} [now=new Date()]
 * @returns {Date}
 */
const getKolkataBusinessDate = (now = new Date()) => {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
  const dateString = formatter.format(now); // Produces YYYY-MM-DD
  return new Date(`${dateString}T00:00:00.000Z`);
};

/**
 * Converts a YYYY-MM-DD string into a UTC midnight Date object for querying
 * @param {string} dateString
 * @returns {Date|null}
 */
const parseBusinessDateString = (dateString) => {
  if (!dateString || typeof dateString !== 'string') return null;
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateString.trim())) return null;
  const parsed = new Date(`${dateString.trim()}T00:00:00.000Z`);
  return isNaN(parsed.getTime()) ? null : parsed;
};

module.exports = {
  getKolkataBusinessDate,
  parseBusinessDateString
};
