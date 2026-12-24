export function initQualityRequest() {
  const opener = document.querySelector<HTMLButtonElement>('#ckp-open')!;
  const dialog = document.querySelector<HTMLDialogElement>('#ckp-request')!;
  const form = dialog.querySelector('form')!;
  const sent = dialog.querySelector<HTMLElement>('.sent')!;
  opener.hidden = false;
  opener.addEventListener('click', () => {
    if (!sent.hidden) {
      form.reset();
      sent.hidden = true;
      form.hidden = false;
    }
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  dialog.querySelector('.close')!.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => opener.focus({ preventScroll:true }));
}
