export function setError(input: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement, text: string) {
  input.classList.toggle('bad', Boolean(text));
  input.setAttribute('aria-invalid', String(Boolean(text)));
  document.getElementById(input.getAttribute('aria-describedby')!)!.textContent = text;
}

export function validateFeedback(form: HTMLFormElement, local = false) {
  const input = (key: string) => form.elements.namedItem(key) as HTMLInputElement;
  const name = input('fname'), phone = input('fphone'), email = input('femail'), agree = input('agree');
  const digits = phone.value.replace(/\D/g, '');
  setError(name, name.value.trim() ? '' : 'Укажите имя');
  let phoneError = digits.length >= 10 && digits.length <= 11 ? '' : 'Укажите телефон — 10–11 цифр';
  if (local && !phone.value.trim()) {
    phoneError = email.value.trim() ? '' : 'Укажите телефон или почту';
  } else if (local && !/^\+?[\d\s()–-]+$/.test(phone.value.trim())) {
    phoneError = 'Проверьте номер телефона';
  }
  setError(phone, phoneError);
  setError(email, email.value && (!email.validity.valid || !email.value.split('@')[1]?.includes('.')) ? 'Проверьте адрес почты' : '');
  setError(agree, agree.checked ? '' : local ? 'Подтвердите согласие' : 'Нужно согласие, чтобы отправить заявку');
  const firstError = form.querySelector<HTMLElement>('.bad');
  firstError?.focus();
  return !firstError;
}

function initFeedback(form: HTMLFormElement, sent: HTMLElement) {
  const area = form.querySelector<HTMLInputElement>('[name="area"]')!;
  const chips = form.querySelectorAll<HTMLButtonElement>('.chip');
  const choose = (value: string) => {
    area.value = value;
    chips.forEach(chip => {
      const selected = chip.value === value;
      chip.classList.toggle('on', selected);
      chip.setAttribute('aria-pressed', String(selected));
    });
    area.dispatchEvent(new Event('input', { bubbles:true }));
  };
  chips.forEach(chip => chip.addEventListener('click', () => {
    choose(area.value === chip.value ? '' : chip.value);
  }));
  form.addEventListener('input', event => {
    const target = event.target;
    if (target instanceof HTMLInputElement && target.classList.contains('bad')) setError(target, '');
  });
  form.addEventListener('reset', () => {
    form.querySelectorAll<HTMLInputElement>('input.bad').forEach(input => setError(input, ''));
  });
  sent.querySelector('button')!.addEventListener('click', () => {
    form.reset();
    if (chips.length) choose('');
    sent.hidden = true;
    form.hidden = false;
    form.querySelector<HTMLInputElement>('[name="fname"]')!.focus();
  });
}

export function initQualityForm(root: HTMLElement) {
  const form = root.querySelector('form')!;
  const submit = form.querySelector<HTMLButtonElement>('[type="submit"]')!;
  const message = form.querySelector<HTMLTextAreaElement>('[name="fmsg"]')!;
  const error = form.querySelector<HTMLElement>('.error')!;
  const fallback = form.querySelector<HTMLElement>('.fallback')!;
  const copy = fallback.querySelector('button')!;
  const manual = fallback.querySelector('textarea')!;
  const sent = root.querySelector<HTMLElement>('.sent')!;
  const { endpoint, mail, source } = form.dataset;

  const ckp = source === 'ckp';
  if (!ckp) initFeedback(form, sent);
  const subject = ckp ? 'Запрос в ЦКП' : 'Контроль качества сырья и продукции';
  form.hidden = false;

  form.addEventListener('input', () => {
    message.setCustomValidity('');
    error.textContent = '';
    fallback.hidden = manual.hidden = true;
    copy.textContent = 'Скопировать запрос';
  });

  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(manual.value);
      copy.textContent = 'Запрос скопирован';
    } catch {
      manual.hidden = false;
      manual.select();
    }
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    if (!ckp && !validateFeedback(form)) return;
    if (ckp && !message.value.trim()) {
      message.setCustomValidity('Опишите задачу');
      message.reportValidity();
      return;
    }
    const data = new FormData(form);
    const field = (key: string) => String(data.get(key) ?? '').trim();
    const area = field('area') || 'Консультация';
    const body = [
      ckp ? 'Для Центра качества поставок' : subject, 'Направление — ' + area, '', field('fmsg'), '',
      ...[field('fname'), field('fcompany'), field('femail'), field('fphone')].filter(Boolean),
    ].join('\n').trim().replace(/\n/g, '\r\n');
    manual.value = body;
    error.textContent = '';
    fallback.hidden = true;

    if (!endpoint) {
      // Почтовый клиент не сообщает браузеру о фактической отправке.
      const link = document.createElement('a');
      link.href = mail + '?subject=' + encodeURIComponent(subject + ' — ' + area)
        + '&body=' + encodeURIComponent(body);
      fallback.hidden = false;
      fallback.scrollIntoView({ block:'nearest' });
      link.hidden = true;
      form.append(link);
      link.click();
      link.remove();
      return;
    }

    const fields = form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | HTMLButtonElement>('input,select,textarea,.chip');
    const dialog = form.closest('dialog');
    const openers = dialog ? document.querySelectorAll<HTMLButtonElement>(`[aria-controls="${dialog.id}"]`) : null;
    openers?.forEach(button => { button.disabled = true; });
    fields.forEach(field => { field.disabled = true; });
    submit.disabled = true;
    submit.setAttribute('aria-busy', 'true');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type':'application/json' },
        body: JSON.stringify({
          ...Object.fromEntries(data), area, agree:true, source, page:location.pathname,
        }),
        signal:AbortSignal.timeout(15000),
      });
      if (!response.ok) throw new Error();
      form.hidden = true;
      sent.hidden = false;
      if (!dialog || dialog.open) sent.focus();
    } catch {
      error.textContent = 'Не удалось подтвердить отправку. Попробуйте ещё раз или напишите нам по почте.';
      fallback.hidden = false;
      fallback.scrollIntoView({ block:'nearest' });
    } finally {
      openers?.forEach(button => { button.disabled = false; });
      fields.forEach(field => { field.disabled = false; });
      submit.disabled = false;
      submit.removeAttribute('aria-busy');
    }
  });
}
