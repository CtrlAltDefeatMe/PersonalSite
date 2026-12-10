// Civil dates use UTC internally so the visitor's time zone never shifts a deadline.
(() => {
  const formatDay = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
  });

  function utcDate(iso) {
    return new Date(iso + 'T00:00:00Z');
  }

  function valid(iso) {
    if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso) || iso.startsWith('0000')) return false;
    const day = utcDate(iso);
    return Number.isFinite(day.getTime()) && day.toISOString().slice(0, 10) === iso;
  }

  function isoDay(day) {
    if (!Number.isFinite(day.getTime()) || day.getUTCFullYear() < 1 || day.getUTCFullYear() > 9999) return '';
    return day.toISOString().slice(0, 10);
  }

  function addDays(iso, count) {
    if (!valid(iso) || !Number.isInteger(count)) return '';
    const day = utcDate(iso);
    day.setUTCDate(day.getUTCDate() + count);
    return isoDay(day);
  }

  function endOfMonth(iso) {
    if (!valid(iso)) return '';
    const day = utcDate(iso);
    day.setUTCMonth(day.getUTCMonth() + 1, 0);
    return isoDay(day);
  }

  function addMonths(iso, count) {
    if (!valid(iso) || !Number.isInteger(count)) return '';
    const day = utcDate(iso);
    const originalDay = day.getUTCDate();
    day.setUTCMonth(day.getUTCMonth() + count + 1, 0);
    day.setUTCDate(Math.min(originalDay, day.getUTCDate()));
    return isoDay(day);
  }

  // Saturday or Sunday moves to the following Monday. Public holidays are not adjusted.
  function nextWeekday(iso) {
    if (!valid(iso)) return '';
    const day = utcDate(iso).getUTCDay();
    return day === 6 ? addDays(iso, 2) : day === 0 ? addDays(iso, 1) : iso;
  }
  // N months after a period end: a month-end stays a month-end.
  function monthsAfter(iso, count) {
    if (!valid(iso)) return '';
    return iso === endOfMonth(iso) ? endOfMonth(addMonths(iso, count)) : addMonths(iso, count);
  }

  globalThis.TPDeadlineDates = {
    valid, addDays, addMonths, endOfMonth, nextWeekday, monthsAfter,
    isMonthEnd: iso => valid(iso) && iso === endOfMonth(iso),
    format: iso => valid(iso) ? formatDay.format(utcDate(iso)) : ''
  };
  globalThis.TPDeadlineRules = {};
  globalThis.TPDeadlineCatalog = {};
})();
