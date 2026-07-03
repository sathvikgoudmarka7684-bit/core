// CORE Watch Analytics Tracker v1.0
// Tracks hover time, view time, and clicks on product cards.
// Data is stored in localStorage under 'core_analytics'.

(function () {
  'use strict';

  const ANALYTICS_KEY = 'core_analytics';

  function getAnalytics() {
    try { return JSON.parse(localStorage.getItem(ANALYTICS_KEY) || '{}'); }
    catch (e) { return {}; }
  }

  function saveAnalytics(data) {
    try { localStorage.setItem(ANALYTICS_KEY, JSON.stringify(data)); }
    catch (e) { /* quota exceeded */ }
  }

  function ensureEntry(data, id) {
    if (!data[id]) {
      data[id] = { clicks: 0, totalTime: 0, views: 0, sessions: [], lastSeen: null };
    }
  }

  function recordClick(id) {
    const d = getAnalytics();
    ensureEntry(d, id);
    d[id].clicks++;
    d[id].lastSeen = Date.now();
    saveAnalytics(d);
  }

  function recordTime(id, ms) {
    if (!ms || ms < 400) return; // ignore accidental quick hovers
    const d = getAnalytics();
    ensureEntry(d, id);
    d[id].totalTime += ms;
    d[id].views++;
    d[id].sessions.push({ ms: ms, at: Date.now() });
    // Keep only the last 50 sessions per product to limit storage
    if (d[id].sessions.length > 50) {
      d[id].sessions = d[id].sessions.slice(-50);
    }
    d[id].lastSeen = Date.now();
    saveAnalytics(d);
  }

  function init() {
    // ── Hover time tracking ──────────────────────────────────────────────────
    const hoverMap = {};

    document.addEventListener('mouseover', function (e) {
      const card = e.target.closest('[data-track-id]');
      if (!card) return;
      const id = card.getAttribute('data-track-id');
      if (!hoverMap[id]) hoverMap[id] = Date.now();
    });

    document.addEventListener('mouseout', function (e) {
      const card = e.target.closest('[data-track-id]');
      if (!card) return;
      // Only fire when truly leaving the card (not moving to a child element)
      if (card.contains(e.relatedTarget)) return;
      const id = card.getAttribute('data-track-id');
      if (hoverMap[id]) {
        recordTime(id, Date.now() - hoverMap[id]);
        delete hoverMap[id];
      }
    });

    // ── Click tracking ───────────────────────────────────────────────────────
    document.addEventListener('click', function (e) {
      const card = e.target.closest('[data-track-id]');
      if (card) recordClick(card.getAttribute('data-track-id'));
    });

    // ── Visibility tracking (IntersectionObserver) ───────────────────────────
    // Measures how long a card is actually in the viewport.
    const visMap = {};
    const obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        const id = entry.target.getAttribute('data-track-id');
        if (entry.isIntersecting) {
          visMap[id] = Date.now();
        } else if (visMap[id]) {
          recordTime(id, Date.now() - visMap[id]);
          delete visMap[id];
        }
      });
    }, { threshold: 0.5 });

    function observeAll() {
      document.querySelectorAll('[data-track-id]').forEach(function (el) {
        obs.observe(el);
      });
    }

    observeAll();

    // Re-observe after dynamic renders (gallery page)
    const grid = document.getElementById('productsContainer');
    if (grid) {
      new MutationObserver(observeAll).observe(grid, { childList: true });
    }
  }

  // Run after DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
