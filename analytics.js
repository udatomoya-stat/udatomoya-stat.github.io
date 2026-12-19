(() => {
  'use strict';
  if (location.origin !== 'https://udatomoya-stat.github.io') return;

  const id = 'G-SE2YJH61SD';
  const key = 'site-analytics-v1';
  const ja = document.documentElement.lang === 'ja';
  const label = ja ? 'プライバシー・アクセス解析の設定' : 'Privacy and analytics settings';
  const notice = ja
    ? '閲覧状況の分析に Google アナリティクスの Cookie を使用してもよろしいですか？'
    : 'May this site use Google Analytics cookies to measure visits?';
  const policy = ja
    ? '許可した場合に限り、Google アナリティクス 4（GA4）で訪問数や閲覧時間を集計します。Google は Cookie を使い、閲覧したページ、参照元のドメイン、端末やブラウザに関する情報などを収集・処理します。このサイトでは広告目的に利用しません。選択はこのブラウザに保存され、ページ下部の設定からいつでも変更できます。'
    : 'With your permission, this site uses Google Analytics 4 to measure visits and reading time. Google uses cookies to collect and process data such as the pages viewed, referring domain, device and browser. This site does not use this data for advertising. Your choice is stored in this browser. You can change it at the bottom of any page.';
  const box = document.createElement('aside');
  box.id = 'site-privacy';
  box.setAttribute('aria-label', label);
  box.setAttribute('data-nosnippet', '');
  box.innerHTML = `
    <button type="button" class="settings" aria-controls="analytics-choice">${label}</button>
    <div id="analytics-choice" hidden>
      <div class="question">
        <div>${notice} <button type="button" class="more" aria-expanded="false" aria-controls="analytics-policy">${ja ? '詳細' : 'Details'}</button></div>
        <div class="choices">
          <button type="button" value="no">${ja ? '許可しない' : 'Decline'}</button>
          <button type="button" value="yes">${ja ? '許可する' : 'Allow'}</button>
        </div>
      </div>
      <div id="analytics-policy" hidden>${policy}
        <a href="https://policies.google.com/technologies/partner-sites?hl=${ja ? 'ja' : 'en'}" target="_blank" rel="noopener noreferrer">${ja ? 'Google によるデータの利用について' : 'How Google uses this data'}</a>
      </div>
    </div>`;
  const settings = box.querySelector('.settings');
  const panel = box.querySelector('#analytics-choice');
  const more = box.querySelector('.more');
  const details = box.querySelector('#analytics-policy');
  const choices = box.querySelectorAll('.choices button');

  function readChoice() {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  let loaded = false;
  function start() {
    window['ga-disable-' + id] = false;
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('js', new Date());
    gtag('config', id, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname,
      page_referrer: /^https?:\/\//.test(document.referrer) ? new URL(document.referrer).origin : '',
      cookie_domain: 'none',
      cookie_expires: 180 * 86400,
      cookie_update: false
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(tag);
  }

  function stop() {
    window['ga-disable-' + id] = true;
    for (const name of ['_ga', '_ga_' + id.slice(2)]) {
      document.cookie = name + '=; Path=/; Max-Age=0; Secure; SameSite=Lax';
    }
  }

  function showDetails(open) {
    details.hidden = !open;
    more.setAttribute('aria-expanded', String(open));
  }

  function apply(choice) {
    const decided = choice === 'yes' || choice === 'no';
    if (choice === 'yes') start();
    else if (choice === 'no' || loaded) stop();
    settings.hidden = !decided;
    settings.setAttribute('aria-expanded', 'false');
    panel.hidden = decided;
    box.classList.toggle('first-visit', !decided);
    showDetails(false);
    choices.forEach(button => button.setAttribute('aria-pressed', String(choice === button.value)));
  }

  settings.onclick = () => {
    panel.hidden = !panel.hidden;
    settings.setAttribute('aria-expanded', String(!panel.hidden));
    showDetails(!panel.hidden);
    if (!panel.hidden) panel.scrollIntoView({block: 'nearest'});
  };
  more.onclick = () => showDetails(details.hidden);
  choices.forEach(button => {
    button.onclick = () => {
      try { localStorage.setItem(key, button.value); } catch { /* This page only. */ }
      apply(button.value);
      settings.focus({preventScroll: true});
    };
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) apply(readChoice());
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) apply(readChoice());
  });
  apply(readChoice());
  document.body.append(box);
})();
