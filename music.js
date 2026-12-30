// 背景音乐：卡农（D 大调，钢琴版，CC0）。封面点击后随首次操作响起，可随时手动关闭。
const bgm = new Audio('./art/canon.mp3');
bgm.loop = true;
bgm.volume = 0.5;
bgm.preload = 'auto';

let started = false;
let muted = localStorage.getItem('xuan-bgm-muted') === '1';

const toggle = document.createElement('button');
toggle.type = 'button';
toggle.id = 'music-toggle';
toggle.setAttribute('aria-pressed', String(muted));
toggle.setAttribute('aria-label', muted ? '打开背景音乐' : '关闭背景音乐');

const svgOn = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">'
  + '<path fill="currentColor" d="M3 9v6h4l5 5V4L7 9H3z"/>'
  + '<path fill="currentColor" d="M16.5 12a4.5 4.5 0 0 0-2.5-4.03v8.06A4.5 4.5 0 0 0 16.5 12z"/>'
  + '<path fill="currentColor" d="M14 3.23v2.06a7 7 0 0 1 0 13.42v2.06a9 9 0 0 0 0-17.54z"/>'
  + '</svg>';
const svgOff = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">'
  + '<path fill="currentColor" d="M3 9v6h4l5 5V4L7 9H3z"/>'
  + '<path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16 9l6 6M22 9l-6 6"/>'
  + '</svg>';

function renderToggle() {
  toggle.innerHTML = (muted ? svgOff : svgOn) + '<span class="music-label">' + (muted ? '音乐 关' : '音乐 开') + '</span>';
  toggle.classList.toggle('off', muted);
  toggle.setAttribute('aria-pressed', String(muted));
  toggle.setAttribute('aria-label', muted ? '打开背景音乐' : '关闭背景音乐');
}

function playBgm() {
  if (muted || started) return;
  bgm.play().then(() => { started = true; }).catch(() => {});
}

function toggleBgm() {
  muted = !muted;
  localStorage.setItem('xuan-bgm-muted', muted ? '1' : '0');
  if (muted) {
    bgm.pause();
  } else {
    bgm.play().then(() => { started = true; }).catch(() => {});
  }
  renderToggle();
}

toggle.addEventListener('click', (event) => {
  event.stopPropagation();
  toggleBgm();
});

// 浏览器要求音频由用户手势触发：首次点击/触摸/按键时响起。
document.addEventListener('pointerdown', playBgm, { passive: true });
document.addEventListener('keydown', playBgm);

document.body.append(toggle);
renderToggle();
