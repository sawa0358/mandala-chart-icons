'use strict';

const { digest: approvedDigest, route } = document.querySelector('main').dataset;
const message = document.querySelector('#launch-message');
const instructions = document.querySelector('section');
const button = document.querySelector('button');
const invalid = '指定された起動用リンクを開いてください。';

function showInstallGuide() {
  message.textContent = 'この画面のままホーム画面に追加してください。';
  const steps = [
    '「共有」→「ホーム画面に追加」を選びます。',
    '登録先が sawa0358.github.io で始まることを確認します。script.google.com と表示されたらキャンセルしてください。',
    '「ウェブアプリとして開く」をオンにして「追加」をタップします。',
  ];
  instructions.querySelector('ol').replaceChildren(...steps.map(text => {
    const item = document.createElement('li');
    item.textContent = text;
    return item;
  }));
  instructions.querySelector('p').textContent = '設定が表示されない場合はそのまま追加してください。起動後にこの画面が出たら、下のボタンで開けます。';
  button.textContent = '登録済みの方はこちらから開く';
  instructions.hidden = false;
}

async function launch(manual) {
  instructions.hidden = true;
  const url = new URL(location.href);
  const id = url.hash.slice(1);
  const setup = url.search === '?setup=1';
  const install = url.search === '?install=1';
  if ((!setup && !install && url.search) || !/^AKfycb[A-Za-z0-9_-]{66}(?:[A-Za-z0-9_-]{2})?$/.test(id) || !crypto.subtle) {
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

  if (install && !manual && navigator.standalone !== true && !window.matchMedia?.('(display-mode: standalone)').matches) {
    showInstallGuide();
    return;
  }

  if (setup) {
    url.search = '';
    history.replaceState(null, '', url.href);
    const link = document.createElement('a');
    url.search = '?install=1';
    link.href = url.href;
    link.textContent = 'iPadをご利用の方は、こちらの登録画面へ';
    instructions.prepend(link);
    message.textContent = '次回からアイコンをタップするだけで開けます。';
    instructions.hidden = false;
    return;
  }

  message.textContent = '開いています。';
  const path = route === 'shift' ? '/a/macros/sooken.jp/s/' : '/macros/s/';
  location.replace('https://script.google.com' + path + id + '/exec');
}

function checkLaunch(manual = false) {
  launch(manual).catch(() => {
    message.textContent = '起動リンクを確認できませんでした。';
  });
}

button.addEventListener('click', () => checkLaunch(true));
window.addEventListener('hashchange', () => checkLaunch());
checkLaunch();
