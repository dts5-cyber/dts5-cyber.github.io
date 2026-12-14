// Форма заявки: валидация 1:1 из макета (имя, телефон 10–11 цифр, почта по маске, согласие).
// Приёмник заявок не выбран. Если задан PUBLIC_FORM_ENDPOINT, данные уходят туда POST-запросом
// в JSON; если нет, форма только показывает экран «отправлено», как в макете.

const ENDPOINT = import.meta.env.PUBLIC_FORM_ENDPOINT as string | undefined;

const MSG = {
  n: 'Укажите имя',
  p: 'Укажите телефон — 10–11 цифр',
  m: 'Проверьте адрес почты',
  a: 'Нужно согласие, чтобы отправить заявку',
} as const;
type ErrKey = keyof typeof MSG;

export function initContactForms() {
  document.querySelectorAll<HTMLElement>('[data-contact]').forEach((root) => {
    if (root.dataset.ready) return;
    root.dataset.ready = '1';
    const form = root.querySelector('form')!;
    const sent = root.querySelector<HTMLElement>('[data-sent]')!;
    const cbx = root.querySelector<HTMLButtonElement>('[data-agree]')!;
    const tick = cbx.querySelector('svg')!;
    let agree = false;
    let errs: Partial<Record<ErrKey, boolean>> = {};

    const inputs: Record<'n' | 'p' | 'm', HTMLInputElement> = {
      n: form.elements.namedItem('fname') as HTMLInputElement,
      p: form.elements.namedItem('fphone') as HTMLInputElement,
      m: form.elements.namedItem('femail') as HTMLInputElement,
    };

    const render = () => {
      (Object.keys(inputs) as ('n' | 'p' | 'm')[]).forEach((k) => {
        inputs[k].className = errs[k] ? 'inp bad' : 'inp';
        inputs[k].setAttribute('aria-invalid', errs[k] ? 'true' : 'false');
      });
      root.querySelectorAll<HTMLElement>('[data-err]').forEach((el) => {
        const k = el.dataset.err as ErrKey;
        el.textContent = errs[k] ? MSG[k] : '';
      });
      cbx.className = 'cbx' + (agree ? ' on' : '') + (errs.a && !agree ? ' bad' : '');
      cbx.setAttribute('aria-checked', agree ? 'true' : 'false');
      tick.style.display = agree ? '' : 'none';
    };

    cbx.addEventListener('click', () => { agree = !agree; render(); });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nm = inputs.n.value.trim();
      const ph = inputs.p.value.replace(/\D/g, '');
      const ml = inputs.m.value.trim();
      const er = { n: !nm, p: ph.length < 10, m: ml !== '' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ml), a: !agree };
      if (er.n || er.p || er.m || er.a) {
        errs = er;
        render();
        const first = (['n', 'p', 'm'] as const).find((k) => er[k]);
        if (first) inputs[first].focus(); else if (er.a) cbx.focus();
        return;
      }
      if (ENDPOINT) {
        const data = Object.fromEntries(new FormData(form).entries());
        const status = root.querySelector<HTMLElement>('[data-err="a"]')!;
        try {
          const res = await fetch(ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...data, agree, source: root.dataset.source, page: location.pathname }),
          });
          if (!res.ok) throw new Error(String(res.status));
        } catch (err) {
          console.error('Не удалось отправить заявку', err);
          status.textContent = 'Не удалось отправить заявку. Позвоните или напишите нам — контакты слева.';
          return;
        }
      }
      errs = {};
      render();
      form.hidden = true;
      sent.hidden = false;
      sent.focus?.();
    });

    root.querySelector('[data-reset]')!.addEventListener('click', () => {
      form.reset();
      agree = false;
      errs = {};
      render();
      sent.hidden = true;
      form.hidden = false;
    });
  });
}
