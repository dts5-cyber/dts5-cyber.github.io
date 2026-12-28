const map = document.querySelector<HTMLElement>('.office .map')!;
const zoom = map.querySelector<HTMLElement>('.zoom')!;
const [plus, minus] = zoom.querySelectorAll('button');
const levels = [.85, 1, 1.3, 1.65, 2];
let level = 1;
function scaleMap(step: number) {
  level = Math.min(Math.max(0, level + step), levels.length - 1);
  map.style.setProperty('--scale', String(levels[level]));
  zoom.querySelector('span')!.textContent = 'Масштаб ' + Math.round(levels[level] * 100) + '%';
  plus.disabled = level === levels.length - 1;
  minus.disabled = level === 0;
}
plus.onclick = () => scaleMap(1);
minus.onclick = () => scaleMap(-1);
zoom.hidden = false;

// Карта Яндекса загружается только по запросу. Схема и маршрут доступны независимо от неё.
const dialog = document.querySelector<HTMLDialogElement>('.office dialog')!;
const frame = dialog.querySelector('iframe')!;
const expand = map.querySelector<HTMLButtonElement>('.map-open')!;
expand.hidden = false;
expand.onclick = () => {
  frame.src = frame.dataset.src!;
  dialog.showModal();
};
dialog.querySelector('button')!.onclick = () => dialog.close();
dialog.onclose = () => frame.removeAttribute('src');

const copyStatus = document.querySelector<HTMLElement>('.copy-status')!;
const manual = document.querySelector<HTMLTextAreaElement>('#details .manual')!;
let timer: number;
document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach(button => {
  button.hidden = false;
  button.onclick = async () => {
    clearTimeout(timer);
    manual.hidden = true;
    copyStatus.textContent = '';
    const value = button.dataset.copy!;
    try {
      await navigator.clipboard.writeText(value);
      copyStatus.textContent = button.closest('dl') ? 'Скопировано' : 'Реквизиты скопированы';
    } catch {
      manual.value = value;
      manual.hidden = false;
      manual.focus();
      manual.select();
      copyStatus.textContent = 'Скопируйте выделенный текст вручную';
    }
    timer = window.setTimeout(() => { copyStatus.textContent = ''; }, 2400);
  };
});
