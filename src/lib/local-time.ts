import { useEffect, useState } from 'react';

/**
 * Date limits for form fields (min/max) in the user's own time zone.
 *
 * Pages are first rendered on the server, whose clock is UTC, and React keeps the server's attribute
 * values when the page loads. A limit such as max={now} would then be two hours behind Kigali time and
 * the browser would refuse the form. These helpers give no limit on the server and the local value
 * once the page is running in the browser.
 */
export const useInBrowser = () => {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready;
};

/** "datetime-local" value for now (local time), optionally hours ahead. */
export const localDateTime = (plusHours = 0) => {
  const d = new Date(Date.now() + plusHours * 3600_000);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

/** "date" value for today (local time). */
export const localDate = () => localDateTime().slice(0, 10);
