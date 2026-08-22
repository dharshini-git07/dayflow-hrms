/**
 * Helper utility for handling Asia/Kolkata timezone business dates and time checks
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

/**
 * Extracts hour and minute in Asia/Kolkata timezone from a Date object
 * @param {Date} dateObj
 * @returns {{ hour: number, minute: number }|null}
 */
const getKolkataTimeComponents = (dateObj) => {
  if (!dateObj) return null;
  const d = new Date(dateObj);
  if (isNaN(d.getTime())) return null;

  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false
  });
  const parts = formatter.formatToParts(d);
  let hour = 0;
  let minute = 0;
  for (const part of parts) {
    if (part.type === 'hour') hour = parseInt(part.value, 10);
    if (part.type === 'minute') minute = parseInt(part.value, 10);
  }
  return { hour, minute };
};

/**
 * Checks if a checkIn timestamp is after 09:30 in Asia/Kolkata
 * @param {Date} checkInDate
 * @returns {boolean}
 */
const isLateCheckIn = (checkInDate) => {
  const time = getKolkataTimeComponents(checkInDate);
  if (!time) return false;
  return time.hour > 9 || (time.hour === 9 && time.minute > 30);
};

/**
 * Checks if a checkOut timestamp is before 18:00 in Asia/Kolkata
 * @param {Date} checkOutDate
 * @returns {boolean}
 */
const isEarlyCheckout = (checkOutDate) => {
  const time = getKolkataTimeComponents(checkOutDate);
  if (!time) return false;
  return time.hour < 18;
};

module.exports = {
  getKolkataBusinessDate,
  parseBusinessDateString,
  getKolkataTimeComponents,
  isLateCheckIn,
  isEarlyCheckout
};
