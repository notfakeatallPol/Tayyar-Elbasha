// The official async tracker in index.html is the only source of pageviews.
// This optional read-only badge has no dependency on the game or its saved state.
(() => {
  'use strict';
  const url = 'https://__GOATCOUNTER__.goatcounter.com/counter/TOTAL.json';
  const badge = document.getElementById('visits');
  const value = document.getElementById('visit-count');
  let pending;

  function formatCount(count) {
    if (typeof count !== 'string' && !(Number.isSafeInteger(count) && count >= 0)) return null;
    const text = String(count).trim();
    // The API returns a string, sometimes with grouping separators.
    if (!/^(?:[0-9]{1,20}|[0-9]{1,3}([,.'’\u066C\s])[0-9]{3}(?:\1[0-9]{3}){0,5})$/.test(text)) return null;
    const digits = text.replace(/[^0-9]/g, '');
    const n = digits.length <= 15 ? Number(digits) : BigInt(digits);
    return new Intl.NumberFormat('ar-EG-u-nu-arab', {useGrouping:true}).format(n);
  }

  function hide() {
    badge.hidden = true;
    value.textContent = '';
    if (pending) pending.abort();
    pending = null;
  }

  async function refresh() {
    if (navigator.onLine === false || pending || !window.fetch || !window.AbortController) return;
    hide();
    const request = new AbortController();
    pending = request;
    const timer = setTimeout(() => request.abort(), 6000);
    try {
      const response = await fetch(url, {
        signal:request.signal, credentials:'omit', referrerPolicy:'no-referrer'
      });
      if (!response.ok) return;
      const formatted = formatCount((await response.json()).count);
      if (formatted === null || request.signal.aborted || request !== pending) return;
      value.textContent = formatted;
      badge.classList.toggle('wide-total', formatted.length > 10);
      badge.hidden = false;
    } catch {
      // Offline, blocked, timed out or invalid response. Never guess a total.
    } finally {
      clearTimeout(timer);
      if (request === pending) pending = null;
    }
  }

  window.addEventListener('offline', hide);
  window.addEventListener('online', refresh);
  refresh();
})();
