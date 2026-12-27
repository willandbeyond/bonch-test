/* Shared site chrome. Use <bonch-header page-title="…"> on project pages,
   or <bonch-header home> on the landing page. Keep page CSS out of this component. */
(() => {
  // Prevent the chrome from shifting horizontally between short and scrolling pages.
  // On platforms with overlay scrollbars this has no layout effect.
  const pageChromeStyle = document.createElement('style');
  pageChromeStyle.textContent = ':root { scrollbar-gutter: stable; }';
  document.head.append(pageChromeStyle);
  const template = document.createElement('template');
  template.innerHTML = `
    <style>
      :host { display: block; width: 100%; font: 400 16px/1.35 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; color: #18232b; }
      :host([home]) { position: fixed; inset: 0 0 auto; z-index: 10; }
      *, *::before, *::after { box-sizing: border-box; }
      header { display: grid; grid-template-columns: 90px minmax(0,1fr) 90px; align-items: center;
        min-height: 45px; padding: 7px 12px; margin: 0; background: #eaf5f4; color: #126e73;
        border-bottom: 1px solid #dce5e8; font: 800 clamp(10px,2.2vw,14px)/1.35 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; text-align: center; }
      header.test { background: #fff0f0; color: #b42318; border-color: #f0caca; }
      .contact-home, .contact-open { color: #52636b; font: 500 12px/1.35 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; white-space: nowrap; }
      .contact-home { justify-self: start; text-decoration: none; }
      .contact-open { justify-self: end; cursor: pointer; padding: 5px 0; border: 0; background: transparent; }
      .contact-home:hover, .contact-open:hover { text-decoration: underline; }
      .contact-live { color: inherit; font: inherit; text-decoration: underline; white-space: nowrap; margin-left: 4px; }
      [hidden] { display: none !important; }
      .contact-home[hidden] + .contact-title { grid-column: 2; }
      .contact-open { grid-column: 3; }
      @media (max-width: 760px) {
        header { grid-template-columns: 70px minmax(0,1fr) 70px; min-height: 56px; padding: 6px 7px; }
        .contact-home, .contact-open { font-size: 11px; }
      }
      dialog { border: 1px solid #dce5e8; border-radius: 16px; padding: 24px;
        width: min(92vw,430px); max-height: 90vh; overflow: auto; box-shadow: 0 18px 65px #18232b35;
        color: #18232b; background: white; font: 400 15px/1.45 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; }
      dialog::backdrop { background: #0c18218c; }
      dialog h2 { margin: 0 35px 18px 0; font-size: 20px; }
      dialog p { margin: 14px 0 8px; color: #52636b; }
      .contact-close { position: absolute; top: 12px; right: 14px; border: 0; background: none; font: inherit; font-size: 20px; color: #52636b; cursor: pointer; }
      .contact-links { display: flex; flex-wrap: wrap; gap: 10px; }
      .contact-links a { display: inline-flex; align-items: center; gap: 7px; padding: 9px 12px; border: 1px solid #cbd9db; border-radius: 8px; color: #126e73; font-size: 14px; font-weight: 600; text-decoration: none; }
      .contact-links svg { display: block; flex: none; }
      .contact-links a[href*="strava"] svg { color: #fc4c02; }
      dialog label { display: block; margin: 12px 0 5px; font-size: 13px; font-weight: 600; }
      dialog input, dialog textarea { display: block; width: 100%; padding: 10px; border: 1px solid #c5d0d3; border-radius: 8px; background: white; color: #18232b; font: inherit; }
      dialog textarea { min-height: 110px; resize: vertical; }
      .contact-send { margin-top: 14px; border: 0; border-radius: 8px; padding: 10px 16px; background: #126e73; color: white; font: inherit; font-weight: 650; cursor: pointer; }
      a:focus-visible, button:focus-visible, input:focus-visible, textarea:focus-visible { outline: 2px solid #126e73; outline-offset: 2px; }
    </style>
    <header>
      <a class="contact-home" href="/">⌂ bonch.fyi</a>
      <span class="contact-title"></span>
      <button type="button" class="contact-open" id="contactOpen" aria-haspopup="dialog" aria-controls="contactModal">Contact</button>
    </header>
    <dialog id="contactModal" class="contact-modal" aria-labelledby="contactTitle"><button type="button" class="contact-close" id="contactClose" aria-label="Close contact">✕</button><h2 id="contactTitle">Contact</h2><p>Message me on:</p><div class="contact-links"><a href="https://www.instagram.com/willandbeyond/" target="_blank" rel="noopener noreferrer"><svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="2.5" width="19" height="19" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.7" cy="6.4" r="1" fill="currentColor" stroke="none"/></svg><span>Instagram</span></a><a href="https://strava.app.link/jCTZKgD537b" target="_blank" rel="noopener noreferrer"><svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="currentColor"><path d="M10.7 1.5 4.5 13.8h4.1l2.1-4.4 2.1 4.4h4.1L10.7 1.5Zm6.5 10.1-4.4 8.8h3l1.4-3 1.5 3h3l-4.5-8.8Z"/></svg><span>Strava</span></a></div><p>Or send me an email:</p><form id="contactForm"><label for="contactName">Your name</label><input id="contactName" autocomplete="name" maxlength="120" required><label for="contactEmail">Your email</label><input id="contactEmail" type="email" autocomplete="email" maxlength="254" required><label for="contactMessage">Message</label><textarea id="contactMessage" maxlength="5000" required></textarea><button class="contact-send" type="submit">Open email app</button></form></dialog>
  `;

  class BonchHeader extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const root = this.attachShadow({mode: 'open'});
      root.append(template.content.cloneNode(true));
      const home = this.hasAttribute('home');
      const test = location.hostname === 'test.bonch.fyi';
      const title = this.getAttribute('page-title') || '';
      root.querySelector('.contact-home').hidden = home;
      root.querySelector('header').classList.toggle('test', test);
      const titleNode = root.querySelector('.contact-title');
      titleNode.textContent = test ? (title ? title + ' - ' : '') + 'TEST ENVIRONMENT' : title;
      if (test) {
        const live = document.createElement('a');
        live.className = 'contact-live';
        live.href = 'https://bonch.fyi/';
        live.textContent = '(LIVE)';
        titleNode.append(' ', live);
      }
      const d = root.getElementById('contactModal');
      root.getElementById('contactOpen').addEventListener('click', () => d.showModal());
      root.getElementById('contactClose').addEventListener('click', () => d.close());
      d.addEventListener('click', e => {
        if (e.target !== d) return;
        const r = d.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
      });
      root.getElementById('contactForm').addEventListener('submit', e => {
        e.preventDefault();
        const n = root.getElementById('contactName').value.trim();
        const a = root.getElementById('contactEmail').value.trim();
        const m = root.getElementById('contactMessage').value.trim();
        if (!n || !a || !m) return;
        location.href = 'mailto:' + ['will','boncher'].join('.') + '@' + ['gmail','com'].join('.') +
          '?subject=' + encodeURIComponent('Message from bonch.fyi') + '&body=' + encodeURIComponent(m + '\n\nFrom: ' + n + ' (' + a + ')');
      });
    }
  }
  customElements.define('bonch-header', BonchHeader);
})();
