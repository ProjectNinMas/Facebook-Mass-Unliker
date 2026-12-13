// ==UserScript==
// @name         FB Mass Unlike Pages
// @namespace    anthony.fb-mass-unlike
// @version      1.1
// @description  Adds a Start/Stop button on facebook.com/pages/?category=liked that unfollows/unlikes every liked page
// @match        https://www.facebook.com/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  // Delay between unlikes (ms). Raise these if Facebook starts rate-limiting you.
  const DELAY_MIN = 150;
  const DELAY_MAX = 400;
  const MAX_EMPTY_SCROLLS = 4;

  const BUTTON_SELECTOR = 'div[aria-label="Following"], div[aria-label="Liked"]';
  const CONFIRM_TEXT = /^(unfollow|unlike|confirm)\b/i;

  let running = false;
  let count = 0;
  let ui = null;

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const jitter = () => DELAY_MIN + Math.random() * (DELAY_MAX - DELAY_MIN);
  const visible = el => el && el.offsetParent !== null;

  const onLikedPage = () =>
    location.pathname.replace(/\/$/, '') === '/pages' &&
    new URLSearchParams(location.search).get('category') === 'liked';

  function nextButton() {
    return [...document.querySelectorAll(BUTTON_SELECTOR)]
      .find(el => !el.dataset.fbmuDone && visible(el));
  }

  // Some layouts open a menu or confirm dialog after clicking "Following".
  // Polls briefly and returns as soon as the button flips or a menu option shows up.
  async function handleFollowUp(btn) {
    for (let i = 0; i < 8; i++) {
      await sleep(50);
      const label = btn.getAttribute('aria-label');
      if (label !== 'Following' && label !== 'Liked') return;
      const candidates = document.querySelectorAll(
        '[role="menu"] [role="menuitem"], [role="dialog"] [role="button"], [role="dialog"] [role="menuitem"]'
      );
      for (const el of candidates) {
        if (visible(el) && CONFIRM_TEXT.test((el.innerText || '').trim())) {
          el.click();
          return;
        }
      }
    }
  }

  function setStatus() {
    if (!ui) return;
    ui.textContent = running ? `Stop (${count} unliked)` : (count ? `Resume (${count} unliked)` : 'Unlike all pages');
    ui.style.background = running ? '#d93025' : '#1877f2';
  }

  async function run() {
    let emptyScrolls = 0;
    while (running) {
      const btn = nextButton();
      if (!btn) {
        if (++emptyScrolls > MAX_EMPTY_SCROLLS) break;
        window.scrollTo(0, document.body.scrollHeight);
        await sleep(1200);
        continue;
      }
      emptyScrolls = 0;
      btn.dataset.fbmuDone = '1';
      btn.scrollIntoView({ block: 'center' });
      btn.click();
      await handleFollowUp(btn);
      count++;
      setStatus();
      await sleep(jitter());
    }
    running = false;
    setStatus();
  }

  function toggle() {
    running = !running;
    setStatus();
    if (running) run();
  }

  function mountUI() {
    if (ui) return;
    ui = document.createElement('button');
    Object.assign(ui.style, {
      position: 'fixed', bottom: '20px', right: '20px', zIndex: 99999,
      padding: '10px 16px', border: 'none', borderRadius: '8px',
      color: '#fff', font: 'bold 14px system-ui, sans-serif',
      cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,.3)'
    });
    ui.addEventListener('click', toggle);
    document.body.appendChild(ui);
    setStatus();
  }

  function unmountUI() {
    running = false;
    if (ui) { ui.remove(); ui = null; }
  }

  // Facebook is a SPA, so watch for navigation instead of relying on page load.
  setInterval(() => (onLikedPage() ? mountUI() : unmountUI()), 1000);
})();
