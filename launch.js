'use strict';

const { digest: approvedDigest, route } = document.querySelector('main').dataset;
const message = document.querySelector('#launch-message');
const instructions = document.querySelector('section');
const button = document.querySelector('button');
const invalid = '指定された起動用リンクを開いてください。';

async function launch() {
  instructions.hidden = true;
  const url = new URL(location.href);
  const id = url.hash.slice(1);
  const setup = url.search === '?setup=1';
  if ((!setup && url.search) || !/^AKfycb[A-Za-z0-9_-]{66}(?:[A-Za-z0-9_-]{2})?$/.test(id) || !crypto.subtle) {
    message.textContent = invalid;
    return;
  }

  message.textContent = '起動リンクを確認しています。';
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(id));
  const digest = Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
  if (url.href !== location.href) return;
  if (digest !== approvedDigest) {
    message.textContent = invalid;
    return;
  }

  if (setup) {
    url.search = '';
    history.replaceState(null, '', url.href);
    message.textContent = '次回からアイコンをタップするだけで開けます。';
    instructions.hidden = false;
    return;
  }

  message.textContent = '開いています。';
  const path = route === 'shift' ? '/a/macros/sooken.jp/s/' : '/macros/s/';
  location.replace('https://script.google.com' + path + id + '/exec');
}

function checkLaunch() {
  launch().catch(() => {
    message.textContent = '起動リンクを確認できませんでした。';
  });
}

button.addEventListener('click', checkLaunch);
window.addEventListener('hashchange', checkLaunch);
checkLaunch();
