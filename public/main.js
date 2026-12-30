
// Демонстрационные данные. Компании и показатели вымышлены.
const CASES = {
  1: { name: 'Осевик', logo: '/assets/clients/osevik.svg', tile: 0, ind: 'Машиностроение',
       title: 'Проверка подшипников до сборки редукторов',
       task: 'При сборке редукторов часть подшипников не вставала на вал. Приходилось разбирать узел и подбирать замену.',
       sol: 'На заводе поставщика проверили размеры колец. Подшипники с отклонениями отложили до отгрузки.',
       res: 'Поставщик заменил детали до отправки. Весь заказ собрали без повторной разборки.',
       m1: '640', m1t: 'подшипников проверили', m2: '18', m2t: 'деталей заменили' },
  2: { name: 'Магнитро', logo: '/assets/clients/magnitro.svg', tile: 1, ind: 'Электротехника',
       title: 'Приёмка статоров для электродвигателей',
       task: 'После монтажа статора в корпус проверить изоляцию обмотки было сложно. Заказчик хотел перенести проверку на более ранний этап.',
       sol: 'Специалисты проверили обмотки на стенде поставщика. К каждому статору приложили протокол с его серийным номером.',
       res: 'Три статора вернули на доработку. После повторных испытаний заказчик принял всю партию.',
       m1: '120', m1t: 'статоров в партии', m2: '3', m2t: 'статора доработали' },
  3: { name: 'Люмера', logo: '/assets/clients/lumera.svg', tile: 2, ind: 'Стекольная промышленность',
       title: 'Осмотр фасадного стекла перед упаковкой',
       task: 'Сколы на кромках стекла замечали только на стройплощадке. Замена одного листа задерживала монтаж целой секции.',
       sol: 'На заводе осмотрели кромки и поверхность каждого листа при боковом освещении. Сверили размеры с картой раскроя.',
       res: 'Завод заменил повреждённые листы до упаковки. На площадку приехал полный комплект для монтажа.',
       m1: '360', m1t: 'листов осмотрели', m2: '7', m2t: 'листов заменили' },
  4: { name: 'Вольтра', logo: '/assets/clients/voltra.svg', tile: 3, ind: 'Кабельная промышленность',
       title: 'Контроль длины и маркировки кабеля',
       task: 'Монтажникам требовались отрезки кабеля заданной длины. На двух барабанах маркировка не совпадала с ведомостью.',
       sol: 'При перемотке сверили длину каждого отрезка с заказом. Номер барабана и назначение кабеля внесли в ведомость.',
       res: 'До отправки поставщик исправил маркировку. Монтажники распределили барабаны по участкам без повторного обмера.',
       m1: '24', m1t: 'барабана проверили', m2: '2', m2t: 'ошибки исправили' },
  6: { name: 'Аквадин', logo: '/assets/clients/aquadine.svg', tile: 4, ind: 'Насосное оборудование',
       title: 'Стендовые испытания насосов для молочного завода',
       task: 'До остановки линии на плановый ремонт заводу нужно было убедиться, что новые насосы обеспечат нужную подачу.',
       sol: 'На стенде изготовителя измерили подачу и напор каждого насоса. Показания сравнили с рабочими режимами линии.',
       res: 'Один насос прошёл повторные испытания после регулировки. Завод получил весь комплект к началу ремонта.',
       m1: '8', m1t: 'насосов приняли', m2: '3', m2t: 'режима проверили на каждом' },
  7: { name: 'Линзора', logo: '/assets/clients/linzora.svg', tile: 5, ind: 'Оптика',
       title: 'Проверка линз для лабораторных микроскопов',
       task: 'Царапины на просветляющем покрытии обнаруживали после сборки объективов. Для замены линз приходилось разбирать оправы.',
       sol: 'На участке упаковки осмотрели линзы в отражённом свете. Для каждого лотка отметили ячейки с повреждёнными деталями.',
       res: 'Поставщик заменил линзы до отправки. При сборке первой партии объективов все оправы укомплектовали с первого раза.',
       m1: '480', m1t: 'линз осмотрели', m2: '6', m2t: 'линз заменили' },
  8: { name: 'Крафтель', logo: '/assets/clients/kraftel.svg', tile: 6, ind: 'Упаковка',
       title: 'Проверка картонных заготовок для упаковочной линии',
       task: 'Часть коробок застревала в автомате при складывании. Заказчик попросил проверить первые заготовки нового тиража.',
       sol: 'Специалисты собрали пробные коробки и сравнили линии сгиба с чертежом. Типография скорректировала положение штампа.',
       res: 'После настройки все коробки из контрольной партии прошли через автомат без остановок.',
       m1: '200', m1t: 'коробок в пробном запуске', m2: '0', m2t: 'остановок линии' },
  9: { name: 'Рельсон', logo: '/assets/clients/relson.svg', tile: 7, ind: 'Железнодорожный транспорт',
       title: 'Сверка колёсных пар с заводскими паспортами',
       task: 'Депо получало колёсные пары из нескольких цехов. Расхождения в номерах задерживали передачу комплектов в ремонт.',
       sol: 'Перед отгрузкой специалисты сопоставили маркировку каждой пары с паспортом и протоколом измерений.',
       res: 'Изготовитель уточнил записи в четырёх паспортах. Депо приняло поставку без дополнительных запросов в цеха.',
       m1: '56', m1t: 'колёсных пар проверили', m2: '4', m2t: 'паспорта уточнили' },
  11: { name: 'Терморебро', logo: '/assets/clients/termorebro.svg', tile: 8, ind: 'Теплотехника',
       title: 'Контроль алюминиевых радиаторов для светильников',
       task: 'Из-за разной ширины основания часть радиаторов не помещалась в корпус светильника. Сборщики подгоняли детали вручную.',
       sol: 'Перед отправкой проверили ширину профиля и расположение крепёжных отверстий по согласованному шаблону.',
       res: 'Поставщик заменил радиаторы с отклонениями. На сборке весь комплект установили без подгонки.',
       m1: '900', m1t: 'радиаторов проверили', m2: '14', m2t: 'деталей заменили' },
  0: { name: 'Аэрокон', logo: '/assets/logo_aerokon.png', w: 'clamp(150px, 13vw, 210px)', p: 1, ind: 'Авиастроение',
       title: 'Входной контроль деталей двигателя от 12 поставщиков',
       task: 'Детали двигателя поступали от 12 поставщиков, несоответствия выявлялись уже на сборке.',
       sol: 'Техническую приёмку перенесли на площадки поставщиков: контроль по согласованной программе до отгрузки.',
       res: 'Брак отсекается у поставщика, сборка идёт по графику.',
       m1: '−38%', m1t: 'возвратов поставщикам', m2: '12', m2t: 'поставщиков под приёмкой' },
  5: { name: 'Сталь-Меридиан', logo: '/assets/logo_stal.png', w: 'clamp(140px, 12vw, 196px)', p: 2, ind: 'Металлургия',
       title: 'Приёмка проката для гособоронзаказа',
       task: 'Подтверждать соответствие каждой партии проката требованиям заказчика по ГОЗ.',
       sol: 'Постоянное представительство технической приёмки на заводе: контроль партий, документации и маркировки.',
       res: 'Партии уходят с подтверждённым качеством, без повторных проверок у заказчика.',
       m1: '4 200 т', m1t: 'проката принято за год', m2: '0', m2t: 'рекламаций за год' },
  10: { name: 'Кварта-Электроника', logo: '/assets/logo_kvarta.png', w: 'clamp(134px, 11.5vw, 186px)', p: 3, ind: 'Электроника',
       title: 'Приёмка печатных плат для приборостроения',
       task: 'Сократить цикл приёмки плат без потери глубины контроля.',
       sol: 'Контроль по критическим параметрам, визуальный и микроскопический осмотр, единый протокол приёмки.',
       res: 'Цикл приёмки короче, соответствие стабильно выше 99%.',
       m1: '99,7%', m1t: 'соответствия', m2: '−21 день', m2t: 'цикла приёмки' }
};

class Component extends PageLogic {
  constructor(props) {
    super(props);
    this.state = { y: 0, vh: 900, vw: 1440, clTop: 99999, caseSel: -1, agree: false, ferr: {}, sent: false };
    // Сохраняем содержимое каждого ряда до конца анимации закрытия.
    this.rowCases = [0, 5, 10];
    // Остановки в высотах экрана. Хиро, карта, вводный текст и карточки используют один закреплённый экран.
    this.mapStop = 4.1;
    this.landing = this.mapStop * .64;
    this.summaryStop = this.mapStop + 1.6;
    this.cardStops = [7.1, 8.4, 9.7];
    this.cardStarts = this.cardStops.map(stop => stop - 1.06);
    this.stackEnd = this.cardStops.at(-1) + 1.2;
    this.onScroll = this.onScroll.bind(this);
  }
  componentDidMount() {
    window.addEventListener('scroll', this.onScroll, { passive: true });
    window.addEventListener('resize', this.onScroll);
    this.opening = document.querySelector('.opening');
    const poster = document.getElementById('heroPoster');
    if (poster) {
      import('/hero-cubes.js').then(({mountHero}) => {
        if (poster.isConnected) return mountHero(poster, this.landing);
      }).then(dispose => { this.disposeHero = dispose; })
        .catch(() => { /* Резервный кадр остаётся до появления карты. */ });
    }
    this.films = Array.from(document.querySelectorAll('.direction-cards .card-film'));
    this.motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.motion.addEventListener('change', this.onScroll);
    this.initEcoDots();
    this.initClientIntro();
    this.initContactIntro();
    this.onCaseKey = event => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (!event.target.closest?.('#clients') && event.target !== document.body) return;
      if (this.state.caseSel < 0) {
        if (document.querySelector('#clients .client-intro')) this.cancelClientIntro?.();
        return;
      }
      const panel = document.querySelector('#clients .client-case[aria-hidden="false"]');
      const bounds = panel?.getBoundingClientRect();
      if (!bounds || bounds.top >= window.innerHeight || bounds.bottom <= 0) return;
      event.preventDefault();
      this.closeCase();
    };
    window.addEventListener('keydown', this.onCaseKey);
    this.onVisibility = () => this.syncFilms(window.scrollY / window.innerHeight);
    document.addEventListener('visibilitychange', this.onVisibility);
    for (const film of this.films) {
      film.muted = true;
      film.addEventListener('playing', () => film.classList.add('is-ready'));
      film.addEventListener('error', () => film.classList.remove('is-ready'));
    }
    this.autoInit();
    this.onScroll();
  }
  initContactIntro() {
    const heading = document.querySelector('#contact h2');
    if (!heading || this.motion.matches || !window.IntersectionObserver) return;
    heading.classList.add('contact-wait');
    this.contactObserver = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.intersectionRatio >= .35)) return;
      heading.classList.replace('contact-wait', 'contact-enter');
      this.contactObserver.disconnect();
    }, {threshold: .35});
    this.contactObserver.observe(heading);
  }
  initClientIntro() {
    const section = document.getElementById('clients');
    const heading = section.querySelector('h2');
    const title = heading.querySelector('span');
    const first = section.querySelector('.client-logo');
    const forced = window.matchMedia('(forced-colors: active)');
    const finish = () => {
      title.classList.remove('client-intro');
      title.classList.add('client-accent');
      first.classList.remove('preview-line');
      title.removeEventListener('animationstart', transfer);
      title.removeEventListener('animationend', open);
      section.removeEventListener('focusin', finish);
      forced.removeEventListener('change', finish);
      this.motion.removeEventListener('change', finish);
      this.syncClientIntro = this.cancelClientIntro = null;
    };
    const inView = () => {
      const box = first.getBoundingClientRect();
      return box.top >= (window.innerWidth < 768 ? 64 : 84) && box.bottom <= window.innerHeight;
    };
    const transfer = event => {
      if (event.animationName === 'eco-tint') first.classList.add('preview-line');
    };
    const open = event => {
      if (event && event.animationName !== 'eco-tint') return;
      if (!document.hidden && inView() && this.state.caseSel < 0) this.setState({caseSel:0});
      finish();
    };
    // Вход заголовка и автопоказ запускаются один раз. Ручной выбор всегда важнее.
    this.cancelClientIntro = finish;
    this.syncClientIntro = top => {
      if (top >= window.innerHeight) {
        if (title.classList.contains('client-intro')) finish();
        return;
      }
      if (heading.getBoundingClientRect().top < window.innerHeight) heading.classList.add('client-enter');
      if (title.classList.contains('client-intro')) {
        if (!inView()) finish();
      } else if (inView()) {
        if (this.motion.matches || forced.matches) return open();
        title.classList.add('client-intro');
      }
    };
    section.addEventListener('focusin', finish);
    title.addEventListener('animationstart', transfer);
    title.addEventListener('animationend', open);
    forced.addEventListener('change', finish);
    this.motion.addEventListener('change', finish);
  }
  closeCase() {
    const trigger = document.querySelector('#clients .client-logo[aria-expanded="true"]');
    this.setState({ caseSel: -1 });
    trigger?.focus();
  }
  initEcoDots() {
    const canvas = document.querySelector('.eco-dots');
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    const section = canvas.closest('.eco');
    const title = section.querySelector('.eco-title');
    const map = section.querySelector('.eco-map');
    const network = canvas.closest('.eco-network');
    // Центр холста 1000 × 554 совпадает с центром неподвижного знака.
    const cx = 500, cy = 277;
    const points = canvas.dataset.points.split(' ').map((pair, i) => {
      const [x, y] = pair.split(',').map(Number);
      const distance = Math.hypot(x - cx, y - cy);
      // Разброс старта до 144 мс размыкает плотное кольцо на краю волны.
      const delay = 210 + distance * .92 + (i * 79 % 145);
      return {x, y, delay, duration:360 + distance * 1.1, heat:0};
    });
    const style = getComputedStyle(canvas);
    let hoverGradient;
    let cursor, previous, frame = 0, last = 0, scale, radius, base;
    let started = null, ready = this.motion.matches, visible = false;
    let folding = false;
    let ripples = [], running = false, waveVisible = false, cooling = false;
    const syncLines = () => {
      running = visible && ready && !this.motion.matches;
      network.style.setProperty('--play', running ? 'running' : 'paused');
      if (running && !frame) frame = requestAnimationFrame(tick);
    };
    // Соседние ячейки одного ряда образуют маску суши. В проливах и за берегом точек нет.
    const land = new Path2D();
    for (let i = 0; i < points.length; i++) {
      const first = points[i];
      while (points[i+1]?.y === first.y && points[i+1].x - points[i].x < 8.3) i++;
      land.rect(first.x - 4.1, first.y - 3.55, points[i].x - first.x + 8.2, 7.1);
    }
    const outline = canvas.dataset.outline && new Path2D(canvas.dataset.outline);
    let mobileOutline;
    const spread = elapsed => {
      ctx.clearRect(0, 0, 1000, 554);
      ctx.save();
      ctx.clip(mobileOutline || land);
      ctx.fillStyle = style.color;
      ctx.globalAlpha = .22;
      ctx.beginPath();
      for (const {x, y, delay, duration} of points) {
        // Сначала расходятся ближние точки, дальние продолжают движение к краям.
        const t = Math.min(1, (elapsed - delay) / duration);
        if (t <= 0) continue;
        const k = 1 - (1 - t) ** 2;
        const px = cx + (x - cx) * k, py = cy + (y - cy) * k;
        const size = radius * (.35 + .65 * k);
        ctx.moveTo(px + size, py);
        ctx.arc(px, py, size, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.restore();
    };
    // Берём фазу из CSS-анимации каждой точки, включая задержку пары и паузы.
    // Белая волна усиливает только существующие точки карты.
    const draw = (force = false) => {
      let active = false;
      for (const ripple of ripples) {
        const phase = running ? ripple.effect.getComputedTiming().progress : 0;
        ripple.t = (phase - .05) / .16;
        if (ripple.t > 0 && ripple.t < 1) active = true;
      }
      // Во время паузы карта не меняется, если курсор не двигается.
      if (!force && !active && !waveVisible) return;
      waveVisible = active;
      ctx.clearRect(0, 0, 1000, 554);
      ctx.fillStyle = style.color;
      ctx.globalAlpha = .22;
      ctx.fillRect(0, 0, 1000, 554);
      for (const {x, y, t} of ripples) {
        if (t <= 0 || t >= 1) continue;
        const r = 14 + 245 * (1 - (1 - t) ** 1.4);
        const band = 16 + 24 * t;
        const wave = ctx.createRadialGradient(x, y, Math.max(0, r - band), x, y, r + band);
        wave.addColorStop(0, '#ffffff00');
        wave.addColorStop(.52, '#ffffff');
        wave.addColorStop(1, '#ffffff00');
        ctx.globalAlpha = .72 * Math.min(1, t * 12) * (1 - t ** 1.45);
        ctx.fillStyle = wave;
        ctx.fillRect(x-r-band, y-r-band, 2*(r+band), 2*(r+band));
      }
      ctx.save();
      ctx.resetTransform();
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(base, 0, 0);
      ctx.restore();
      if (!cursor && !cooling) return;
      ctx.save();
      if (mobileOutline) ctx.clip(mobileOutline);
      ctx.fillStyle = hoverGradient;
      for (const dot of points) {
        if (!dot.heat) continue;
        ctx.globalAlpha = dot.heat;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };
    const reset = () => {
      cancelAnimationFrame(frame);
      frame = last = 0;
      cursor = previous = null;
      cooling = false;
      const {width, height, left, top} = canvas.getBoundingClientRect();
      if (!width || !height) return;
      const dpr = Math.min(window.devicePixelRatio, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      scale = width / 1000;
      ctx.scale(dpr * scale, dpr * scale);
      radius = Math.max(.7 / scale, 1.55);
      // Маску карты и центры узлов пересчитываем только при смене геометрии.
      base = document.createElement('canvas');
      base.width = canvas.width;
      base.height = canvas.height;
      const mask = base.getContext('2d');
      mask.scale(dpr * scale, dpr * scale);
      mobileOutline = window.innerWidth < 768 ? outline : null;
      if (mobileOutline) mask.clip(mobileOutline);
      for (const dot of points) {
        dot.heat = 0;
        mask.moveTo(dot.x + radius, dot.y);
        mask.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
      }
      mask.fill();
      ripples = Array.from(network.querySelectorAll('.eco-node'), node => {
        const rect = node.getBoundingClientRect();
        const effect = node.getAnimations().find(a => a.animationName === 'eco-node')?.effect;
        return {x:(rect.left + rect.width/2 - left)/scale, y:(rect.top + rect.height/2 - top)/scale, effect};
      }).filter(ripple => ripple.effect);
      if (ready) {
        draw(true);
        if (running) frame = requestAnimationFrame(tick);
      } else if (started !== null) frame = requestAnimationFrame(tick);
    };
    const tick = time => {
      if (!ready) {
        if (time - started < 1700) {
          spread(time - started);
          frame = requestAnimationFrame(tick);
          return;
        }
        ready = true;
        syncLines();
        draw(true);
      }
      if (!cursor && !cooling) {
        draw();
        last = time;
        frame = running ? requestAnimationFrame(tick) : 0;
        return;
      }
      const dt = last ? Math.min(48, time - last) : 16;
      last = time;
      const warm = 1 - Math.exp(-dt / 35), cool = 1 - Math.exp(-dt / 155);
      const reach = Math.min(105 / scale, 105);
      // Градиент движется за курсором и остаётся на месте, пока гаснет след.
      if (cursor && cursor.x !== previous?.x) {
        const half = reach * .5;
        hoverGradient = ctx.createLinearGradient(cursor.x - half, 0, cursor.x + half, 0);
        hoverGradient.addColorStop(0, '#FFF1E2');
        hoverGradient.addColorStop(.5, '#FFD190');
        hoverGradient.addColorStop(1, '#F19E65');
      }
      // Ближайшая точка на пути мыши между кадрами, чтобы быстрый взмах не оставлял пропусков.
      const from = previous || cursor;
      const vx = cursor ? cursor.x - from.x : 0, vy = cursor ? cursor.y - from.y : 0;
      const length2 = vx * vx + vy * vy;
      let moving = false;
      for (const dot of points) {
        let target = 0;
        if (cursor) {
          const x = dot.x - from.x, y = dot.y - from.y;
          const t = length2 ? Math.max(0, Math.min(1, (x * vx + y * vy) / length2)) : 0;
          const rx = x - t * vx, ry = y - t * vy;
          const falloff = Math.max(0, 1 - (rx * rx + ry * ry) / (reach * reach));
          target = falloff * falloff;
        }
        const delta = target - dot.heat;
        if (Math.abs(delta) > .004) {
          dot.heat += delta * (delta > 0 ? warm : cool);
          moving = true;
        } else {
          dot.heat = target;
        }
      }
      previous = cursor;
      draw(moving || cooling || !!length2);
      cooling = moving;
      frame = running || moving || length2 ? requestAnimationFrame(tick) : 0;
      if (!frame) last = 0;
    };
    const point = e => {
      if (folding || (e.pointerType && e.pointerType !== 'mouse')) return;
      cursor = e.type === 'pointermove' ? {x:e.offsetX / scale, y:e.offsetY / scale} : null;
      if (!cursor) previous = null;
      if (ready && !frame) frame = requestAnimationFrame(tick);
    };
    const motionChange = () => {
      section.classList.toggle('entering', !this.motion.matches);
      if (this.motion.matches) {
        ready = true;
        syncLines();
      }
      reset();
    };
    if (!ready) section.classList.add('entering');
    const observer = new ResizeObserver(reset);
    observer.observe(canvas);
    observer.observe(network);
    // Знак и карта занимают один экран с хиро. Запускаем волну только после стыковки.
    this.syncEco = (landed, progress) => {
      if (landed !== map.classList.contains('in')) {
        title.classList.toggle('in', landed);
        map.classList.toggle('in', landed);
        if (landed && !this.motion.matches) {
          ready = false;
          started = performance.now();
          reset();
        } else if (!landed) {
          cancelAnimationFrame(frame);
          frame = last = 0;
          started = cursor = previous = null;
        }
      }
      // Обратный ход той же волны до момента, когда стекло снова увеличивается.
      const fold = landed && ready && !this.motion.matches && progress < this.mapStop - .01;
      if (fold && base) {
        if (!folding) {
          cancelAnimationFrame(frame);
          frame = last = 0;
          cursor = previous = null;
        }
        const fraction = (progress - this.landing) / (this.mapStop - this.landing);
        section.style.setProperty('--map-copy', String(Math.min(1, fraction * 1.6)));
        spread(1700 * fraction);
      } else if (folding) {
        section.style.removeProperty('--map-copy');
        if (landed) reset();
      }
      folding = fold;
      visible = landed && !folding && progress < this.summaryStop;
      syncLines();
    };
    const events = ['pointermove', 'pointerleave', 'pointercancel'];
    events.forEach(type => canvas.addEventListener(type, point));
    window.addEventListener('blur', point);
    this.motion.addEventListener('change', motionChange);
    this.disposeEcoDots = () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      events.forEach(type => canvas.removeEventListener(type, point));
      window.removeEventListener('blur', point);
      this.motion.removeEventListener('change', motionChange);
    };
  }
  // Вступление и переходы между карточками используют одну анимацию прокрутки.
  autoInit() {
    var self = this;
    var busy = false, ty0 = null, tx0 = null, touchTaken = false;
    var lastWheel = -Infinity, lastFreeUp = -Infinity;
    const wheelGap = 160;
    const stops = [0, this.mapStop, this.summaryStop, ...this.cardStops];
    function ease(t) { return -(Math.cos(Math.PI * t) - 1) / 2; }
    function go(y) { try { window.scrollTo({ top: y, behavior: 'instant' }); } catch (e) { window.scrollTo(0, y); } }
    // От «Нам доверяют» до последней карточки прокруткой управляет браузер.
    function belowCards() {
      return window.scrollY > Math.round(stops.at(-1) * window.innerHeight);
    }
    function run(direction) {
      if (self.motion.matches || self.state.menu) return false;
      const vh = window.innerHeight, y0 = window.scrollY, pos = y0 / vh;
      const fromHero = pos < self.mapStop - 1 / vh;
      const tolerance = 1 / vh;
      if (belowCards()) return false;
      const target = direction > 0
        ? stops.find(stop => stop > pos + tolerance)
        : stops.findLast(stop => stop < pos - tolerance);
      if (target == null) return false;
      const easeScroll = fromHero || target === self.mapStop || pos < self.summaryStop - tolerance;
      const d = Math.round(target * vh) - y0;
      const betweenMapAndSummary = target === self.mapStop || (target === self.summaryStop && pos < self.summaryStop);
      const dur = target === 0 ? 2050 : fromHero ? 3500 : betweenMapAndSummary ? 1450 : 1000;
      const t0 = performance.now();
      busy = true;
      function step(t) {
        if (!busy) return;
        const k = Math.max(0, Math.min(1, (t - t0) / dur));
        // У раскрытия карточек уже есть своё плавное ускорение и замедление.
        go(y0 + d * (easeScroll ? ease(k) : k));
        if (k < 1) self.autoRaf = requestAnimationFrame(step); else busy = false;
      }
      self.autoRaf = requestAnimationFrame(step);
      return true;
    }
    function typing(e) { return /^(input|textarea|select)$/i.test((e.target && e.target.tagName) || ''); }
    var KEYS = [' ', 'PageDown', 'ArrowDown', 'PageUp', 'ArrowUp', 'Home', 'End'];
    this.onAutoWheel = function (e) {
      if (e.ctrlKey || e.metaKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const now = performance.now();
      // Хвост жеста с трекпада не должен перелистывать ещё одну карточку.
      if (e.deltaY < 0 && (belowCards() || now - lastFreeUp < wheelGap)) {
        lastFreeUp = now;
        return;
      }
      lastFreeUp = -Infinity;
      if (busy || now - lastWheel < wheelGap || run(Math.sign(e.deltaY))) {
        lastWheel = now;
        e.preventDefault();
      }
    };
    this.onAutoTS = function (e) {
      touchTaken = false;
      ty0 = e.touches[0].clientY;
      tx0 = e.touches[0].clientX;
    };
    this.onAutoTM = function (e) {
      if (e.touches.length !== 1 || ty0 == null) return;
      if (busy || touchTaken) { touchTaken = true; e.preventDefault(); return; }
      const dy = ty0 - e.touches[0].clientY;
      if (Math.abs(dy) < 8 || Math.abs(dy) < Math.abs(tx0 - e.touches[0].clientX)) return;
      touchTaken = run(Math.sign(dy));
      if (touchTaken) e.preventDefault();
      else ty0 = null;
    };
    this.onAutoKey = function (e) {
      if (typing(e) || e.ctrlKey || e.altKey || e.metaKey || e.target.closest?.('button,summary,[contenteditable]')) return;
      if (busy) { if (e.key === 'Escape') self.onAutoStop(); else if (KEYS.includes(e.key)) e.preventDefault(); return; }
      const dir = e.key === ' ' ? (e.shiftKey ? -1 : 1)
        : ['PageDown','ArrowDown'].includes(e.key) ? 1 : ['PageUp','ArrowUp'].includes(e.key) ? -1 : 0;
      if (dir && !e.repeat && run(dir)) e.preventDefault();
    };
    this.onAutoStop = function () {
      busy = false;
      cancelAnimationFrame(self.autoRaf);
      lastWheel = lastFreeUp = -Infinity;
    };
    window.addEventListener('wheel', this.onAutoWheel, { passive: false });
    window.addEventListener('touchstart', this.onAutoTS, { passive: true });
    window.addEventListener('touchmove', this.onAutoTM, { passive: false });
    window.addEventListener('keydown', this.onAutoKey);
    window.addEventListener('mousedown', this.onAutoStop);
  }
  componentWillUnmount() {
    window.removeEventListener('keydown', this.onCaseKey);
    this.cancelClientIntro?.();
    this.contactObserver?.disconnect();
    this.disposeHero?.();
    this.disposeEcoDots?.();
    this.motion.removeEventListener('change', this.onScroll);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.films.forEach(film => film.pause());
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('resize', this.onScroll);
    if (this.raf) cancelAnimationFrame(this.raf);
    if (this.autoRaf) cancelAnimationFrame(this.autoRaf);
    if (this.onAutoWheel) {
      window.removeEventListener('wheel', this.onAutoWheel);
      window.removeEventListener('touchstart', this.onAutoTS);
      window.removeEventListener('touchmove', this.onAutoTM);
      window.removeEventListener('keydown', this.onAutoKey);
      window.removeEventListener('mousedown', this.onAutoStop);
    }
  }
  syncFilms(progress) {
    const enabled = !document.hidden && !this.motion.matches;
    this.films.forEach((film, i) => {
      const start = this.cardStarts[i];
      // Предыдущая карточка видна, пока следующая не закрыла её полностью.
      const end = this.cardStarts[i + 1] ? this.cardStarts[i + 1] + .85 : this.stackEnd;
      if (enabled && progress > start - .65 && progress < end && !film.hasAttribute('src')) {
        film.preload = 'auto';
        film.src = film.dataset.src;
      }
      if (enabled && progress > start && progress < end) {
        if (film.paused && !film.error) film.play().catch(() => film.classList.remove('is-ready'));
      } else if (!film.paused) film.pause();
    });
  }
  onScroll() {
    if (this.raf) return;
    var self = this;
    this.raf = requestAnimationFrame(function () {
      self.raf = 0;
      var y = window.scrollY || document.documentElement.scrollTop || 0;
      var h = window.innerHeight || 900;
      const progress = y / h;
      self.syncFilms(progress);
      const landed = progress >= self.landing;
      self.opening.classList.toggle('landed', landed);
      self.syncEco?.(landed, progress);
      var cl = document.getElementById('clients');
      var ct = cl ? cl.getBoundingClientRect().top : 99999;
      self.syncClientIntro?.(ct);
      var vwN = window.innerWidth || 1440;
      self.setState({ y: y, vh: h, vw: vwN, clTop: ct, menu: vwN < 768 ? self.state.menu : false });
    });
  }
  renderVals() {
    var accent = this.props.accent || '#F4F3EF';
    var vh = this.state.vh || 900;
    var D = this.state.y / vh;
    function clamp(x) { return Math.max(0, Math.min(1, x)); }
    function seg(a, b) { return clamp((D - a) / (b - a)); }
    function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function r(n) { return Math.round(n * 1000) / 1000; }
    // Телефон (< 768px): меньше шапка и логотип, отдельные отступы сцены, меню-бургер
    var M = (this.state.vw || (typeof window !== 'undefined' ? window.innerWidth : 1440)) < 768, selfM = this;
    var mOpen = M && !!this.state.menu;
    var mv = { menuOpen: mOpen, menuExp: mOpen ? 'true' : 'false', burgPath: mOpen ? 'M5 5l10 10M15 5L5 15' : 'M3 7h14M3 13h14',
      toggleMenu: function () { selfM.setState({ menu: !selfM.state.menu }); }, closeMenu: function () { selfM.setState({ menu: false }); } };

    // Фон и стекло отдаляются вместе, шапка появляется независимо.
    const textProgress = this.motion?.matches ? 0 : seg(.6, 1.15);
    var heroText = 'transform: translateY(' + r(-textProgress * 60) + 'px); opacity: ' + r(1 - textProgress) + '; visibility: ' + (textProgress === 1 ? 'hidden' : 'visible') + ';';
    var LH = M ? 32 : 40;
    var k = this.motion?.matches ? 0 : ease(seg(.08, 1.18));
    var gradStyle = 'position: absolute; inset: 0; background: linear-gradient(60deg, rgba(8,8,9,.85) 0%, rgba(8,8,9,.4) 35%, rgba(8,8,9,0) 60%); opacity: ' + r(1 - k) + ';';
    var markIn = seg(2.86, 3.02), wordIn = ease(seg(2.98, 3.4));
    var hBase = 'position: absolute; left: 0; top: 0; height: ' + LH + 'px; width: auto; display: block; ';
    var hMark = hBase + 'clip-path: inset(0 79% 0 0); opacity: ' + r(markIn) + ';';
    var hWord = hBase + 'clip-path: inset(0 ' + r((1 - wordIn) * 73) + '% 0 27%); opacity: ' + r(wordIn > 0 ? 1 : 0) + '; transform: translateX(' + r((1 - wordIn) * -14) + 'px);';
    var hNav = [0, 1, 2, 3, 4].map(function (i) {
      var t = ease(seg(3.12 + i * 0.07, 3.45 + i * 0.07));
      return 'display: inline-block; opacity: ' + r(t) + '; transform: translateY(' + r((1 - t) * -14) + 'px); pointer-events: ' + (t > 0.5 ? 'auto' : 'none') + ';';
    });
    var headerBg = D > 3.45 ? 'background: rgba(13,13,14,.8); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); transition: background .3s;' : 'background: transparent; transition: background .3s;';

    // После карты текст загорается по словам и уступает место первой карточке.
    var txt = 'Развиваем производство, контролируем качество, обеспечиваем предприятия всем необходимым.';
    var parts = txt.split(' ');
    // Положение обеих половин зависит от прокрутки, включая обратный ход.
    const reduced = this.motion?.matches;
    const transition = seg(this.mapStop, this.summaryStop);
    const phase = (a, b) => reduced ? Number(transition >= .5) : clamp((transition - a) / (b - a));
    const depth = phase(0, .66);
    const ecoSceneStyle = depth === 0 ? '' : depth === 1 ? 'visibility:hidden' :
      '--exit-copy:' + r(1 - phase(.015, .29)) + ';transform:scale(' + r(1 / (1 + depth * .87)) + ');opacity:' + r(1 - phase(.06, .64)) + ';pointer-events:none;';
    const photo = 1 - (1 - phase(.12, .96)) ** 2;
    const copy = 1 - (1 - phase(.18, 1)) ** 2;
    const reveal = phase(.31, .99);
    const eco = {
      // Координаты узлов в двух зеркальных SVG. На десктопе обе половины привязаны к ширине карты.
      sides: [
        {cls:'eco-left', top:M?132:175, middle:M?110:116, bottom:M?195:212},
        {cls:'eco-right', top:M?152:216, middle:M?180:179, bottom:M?204:223}
      ]
    };

    var N = parts.length;
    // Три глагола-направления выделены; вариант выделения — в Tweaks («Акцент глаголов»)
    var KEY = ['развиваем', 'контролируем', 'обеспечиваем'];
    var acc = this.props.verbs || 'Медь из херо';
    var caps = acc.indexOf('Капс') === 0, grad = { 'Медь из херо': 'copper', 'Янтарь': 'amber', 'Красный отлив': 'red', 'Красный глубокий': 'red2', 'Металл': 'metal', 'Холодный синий': 'blue' }[acc] || 'copper';
    // Остальные варианты акцента по-прежнему следуют за прокруткой.
    var GR = { amber: '#FFFFFF 0%, #FFE3B8 20%, #FFD190 34%, #E6895B 50%, #FFF1DE 72%, #F19E65 100%', red: '#FFFFFF 0%, #F3CFCC 22%, #D9463F 50%, #FFFFFF 72%, #EBA8A3 100%', red2: '#FFFFFF 0%, #EE9C96 20%, #C4161C 50%, #FFFFFF 72%, #E0736D 100%', metal: '#FFFFFF 0%, #C9D0D8 24%, #76828F 50%, #FFFFFF 72%, #B9C1CA 100%', blue: '#FFFFFF 0%, #C4D4F4 22%, #6E93D8 50%, #FFFFFF 72%, #B4C8F0 100%' };
    var words = parts.map(function (w, i) {
      var t = clamp(reveal * N * 1.15 - i), verbIndex = KEY.indexOf(w.replace(/[^а-яё]/gi, '').toLowerCase()), key = verbIndex >= 0;
      var ks = '';
      if (key && caps) ks += 'text-transform: uppercase; letter-spacing: -.005em; font-weight: 600;';
      var copper = key && grad === 'copper';
      if (copper) ks += '--verb-index:' + verbIndex + ';';
      else if (key && grad) {
        var u = ease(clamp((reveal * N * 1.15 - i) / 3));
        ks += ' background: linear-gradient(100deg, ' + GR[grad] + '); background-size: 200% 100%; background-position: ' + r((1 - u) * 100) + '% 0; -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; color: transparent;';
      }
      return { text: w, cls: copper && reveal > 0 ? 'summary-verb' : '', ks: ks, style: 'opacity: ' + r(0.16 + (key ? 0.84 : 0.62) * t) + ';' + (key ? ' white-space: nowrap;' : '') };
    });
    const stackStyle = 'position: absolute; inset: 0; z-index: 3; visibility: ' + (D > this.cardStarts[0] && D < this.stackEnd ? 'visible' : 'hidden') + ';';
    const summaryOut = ease(seg(this.cardStarts[0] - .05, this.cardStarts[0] + .65));
    const introStyle = photo === 0 || summaryOut === 1 ? 'visibility:hidden' : [
      '--photo-x:' + r(-114 * (1 - photo)) + '%',
      '--photo-zoom:' + r(1 + .16 * (1 - phase(.12, 1))),
      '--copy-x:' + r(114 * (1 - copy)) + '%',
      '--copy-alpha:' + r(phase(.19, .55)),
      'opacity:' + r(phase(.12, .38) * (1 - summaryOut)),
      'transform:translateY(' + r(-summaryOut * 80) + 'px)'
    ].join(';');

    // КАРТОЧКИ
    var variant = this.props.cards || 'C — фото на всю карточку';
    var isA = variant.indexOf('A') === 0, isB = variant.indexOf('B') === 0, isC = variant.indexOf('C') === 0, isR = !isA && !isB && !isC;
    var starts = this.cardStarts;
    var data = [
      { title: 'РАЗВИВАТЬ', label: 'Развитие производства', text: 'Роботизируем участки, внедряем цифровые решения и ИИ, консультируем по развитию производства.', links: ['Автоматизация', 'Цифровизация и AI', 'Консалтинг'], caption: 'Кадр: роботизированная ячейка «Кибермодуль» в цеху', g: '160deg' },
      { title: 'КОНТРОЛИРОВАТЬ', label: 'Качество и соответствие', text: 'Контролируем качество продукции и поставщиков, обеспечиваем единство измерений, сертифицируем системы менеджмента.', links: ['Контроль качества', 'Метрологическая служба', 'Сертификация'], caption: 'Кадр: метролог за аттестацией испытательного оборудования', g: '200deg' },
      { title: 'ОБЕСПЕЧИВАТЬ', label: 'Снабжение и оборудование', text: 'Обеспечиваем предприятия по всей России всей необходимой продукцией — от средств измерений до полиграфии.', links: ['Средства измерений', 'Снабжение', 'Полиграфия'], caption: 'Кадр: оборудование «Эталон» / склад и отгрузка', g: '140deg' }
    ];
    var cards = data.map(function (d, i) {
      var e = ease(seg(starts[i], starts[i] + 0.85));
      var p = i < 2 ? ease(seg(starts[i + 1], starts[i + 1] + 0.85)) : 0;
      var late = ease(seg(starts[i] + 0.35, starts[i] + 1.05));
      var media = '';
      var links = d.links.map(function (t, j) {
        var o = clamp(late * 1.8 - j * 0.16);
        return {
          t: t, n: '0' + (j + 1), notFirst: j > 0, href: t === 'Контроль качества' ? '/activities/quality-control/' : t === 'Консалтинг' ? '/activities/konsalting/' : t === 'Автоматизация' ? '/activities/automation/' : t === 'Цифровизация и AI' ? '/activities/digital-products-and-services/' : t === 'Средства измерений' ? '/solutions/etalon' : (t === 'Сертификация' ? '/activities/certification/' : (t === 'Снабжение' ? '/activities/mto/' : t === 'Полиграфия' ? '/solutions/printing' : (t === 'Метрологическая служба' ? '/activities/metrolog-service/' : '#'))),
          low: j === 0 ? t : (t === 'AI' ? t : t.charAt(0).toLowerCase() + t.slice(1)),
          style: 'border-top: 1px solid #2C2C2E; opacity: ' + r(o) + '; transform: translateY(' + r((1 - o) * 14) + 'px);',
          cStyle: 'opacity: ' + r(o) + '; transform: translateY(' + r((1 - o) * 16) + 'px);',
          bStyle: 'display: flex; align-items: baseline; gap: 18px; font-size: clamp(24px, 2.5vw, 44px); line-height: 1.1; font-weight: 500; letter-spacing: -.02em; opacity: ' + r(o) + '; transform: translateX(' + r((1 - o) * 30) + 'px);'
        };
      });
      return {
        img: 'img' + (i + 1), e: e, idx: '0' + (i + 1), title: d.title, label: d.label, text: d.text, caption: '', links: links,
        film: '/assets/home/' + ['develop','control','supply'][i] + '.mp4',
        cWrap: 'position: absolute; ' + (M ? 'left: 12px; right: 12px; top: 74px; bottom: 14px;' : 'left: 4vw; right: 4vw; top: calc(84px + 2vh); bottom: 3vh;') + ' border-radius: 16px; overflow: hidden; background: #141415; z-index: ' + (i + 3) + '; clip-path: inset(' + r((1 - e) * 100) + '% 0 0 0 round 16px); filter: brightness(' + r(1 - p * 0.55) + ');',
        cMedia: media + ' transform: scale(' + r(1.14 - 0.14 * e) + ');',
        cTitle: 'margin: 0; font-size: ' + (M ? '34px' : 'clamp(52px, 6.4vw, 124px)') + '; line-height: .92; font-weight: 500; letter-spacing: -.05em; white-space: nowrap; transform: translateY(' + r((1 - late) * 40) + 'px); opacity: ' + r(late) + ';',
        cText: 'margin: 0; font-size: ' + (M ? '15px' : 'clamp(17px, 1.4vw, 22px)') + '; line-height: 1.4; max-width: 36ch; opacity: ' + r(late) + ';',
        // A
        aWrap: 'position: absolute; left: 5vw; right: 5vw; top: calc(84px + 3vh); bottom: 4vh; z-index: ' + (i + 3) + '; clip-path: inset(' + r((1 - e) * 100) + '% 0 0 0 round 14px);',
        aPanel: 'position: absolute; inset: 0; box-sizing: border-box; padding: 3vh 3vw 3.5vh; background: #141415; border: 1px solid #2C2C2E; border-radius: 14px; display: grid; grid-template-rows: auto auto minmax(0, 1fr); row-gap: 2.4vh; filter: brightness(' + r(1 - p * 0.55) + ');',
        aTitle: 'margin: 0; font-size: clamp(56px, 7.4vw, 140px); line-height: .9; font-weight: 500; letter-spacing: -.055em; white-space: nowrap; transform: translateY(' + r((1 - late) * 50) + 'px); opacity: ' + r(late) + ';',
        aMedia: media + ' transform: scale(' + r(1.15 - 0.15 * e) + ');',
        // B
        bWrap: 'position: absolute; inset: 0; z-index: ' + (i + 3) + '; background: #0D0D0E; display: grid; grid-template-columns: 44% 11vw minmax(0, 1fr); transform: translateX(' + r((1 - e) * 100 - p * 18) + '%); box-shadow: -30px 0 60px rgba(0,0,0,' + r(e < 1 ? 0.5 : 0) + ');',
        bDim: 'filter: brightness(' + r(1 - p * 0.6) + ');',
        bMedia: media + ' transform: scale(' + r(1.2 - 0.2 * e) + ');',
        bTitle: 'margin: 0; writing-mode: vertical-rl; transform: rotate(180deg); font-size: clamp(56px, 6.6vw, 124px); line-height: 1; font-weight: 500; letter-spacing: -.04em; white-space: nowrap; color: ' + accent + '; opacity: ' + r(late) + ';',
        // исходный
        rWrap: 'position: absolute; left: 6vw; right: 6vw; top: 19vh; bottom: 4vh; z-index: ' + (i + 3) + '; transform: translateY(' + r((1 - e) * 110 - p * 3) + 'vh) scale(' + r(1 - p * 0.05) + '); transform-origin: 50% 0;',
        rArt: 'filter: brightness(' + r(1 - p * 0.6) + ');',
        rTitle: 'position: absolute; left: 0; right: 0; top: 0; transform: translateY(-60%); margin: 0; text-align: center; font-size: clamp(56px, 8.4vw, 160px); line-height: 1; font-weight: 500; letter-spacing: -.05em; white-space: nowrap; background: linear-gradient(180deg, #F4F3EF 0 60%, ' + accent + ' 60% 100%); -webkit-background-clip: text; background-clip: text; color: transparent; opacity: ' + r(clamp(1 - p * 1.8)) + ';'
      };
    });
    // Под каждым рядом раскрывается одна панель с выбранным кейсом.
    var clTop = this.state.clTop, sel = this.state.caseSel, selfC = this;
    var cellsAll = [];
    for (var j = 0; j < 12; j++) {
      (function (j) {
        var o = clamp(((vh - clTop) / vh - 0.18 - j * 0.035) / 0.3);
        var item = CASES[j], on = sel === j;
        cellsAll.push({
          name: item.name, sel: on ? 'true' : 'false',
          logo: item.logo,
          logoStyle: 'display: block; width: ' + (item.w || 'clamp(140px, 12vw, 196px)') + '; height: auto; opacity: ' + (on ? 1 : 0.62) + '; transition: opacity .3s;',
          aria: 'Кейс: ' + item.name,
          pick: function (event) {
            selfC.cancelClientIntro?.();
            var button = event.currentTarget;
            button.focus({ preventScroll: true });
            var top = button.getBoundingClientRect().top;
            var opening = selfC.state.caseSel !== j;
            selfC.rowCases[Math.floor(j / 4)] = j;
            selfC.setState({ caseSel: opening ? j : -1 });
            if (!opening) return;
            // После сворачивания верхнего ряда удерживаем выбранный логотип в окне.
            requestAnimationFrame(function () {
              var panel = document.getElementById(button.getAttribute('aria-controls'));
              var offset = button.getBoundingClientRect().top;
              var header = window.innerWidth < 768 ? 64 : 84;
              var limit = window.innerHeight - (panel.getBoundingClientRect().top - offset) - 180;
              var target = Math.max(header, Math.min(top, limit));
              if (Math.abs(offset - target) > 1) window.scrollBy({ top: offset - target, behavior: 'instant' });
            });
          },
          style: 'position: relative; height: clamp(130px, 17vh, 190px); display: flex; align-items: center; justify-content: center; color: #F4F3EF; font-family: Onest, sans-serif; cursor: pointer; transition: opacity .5s, transform .5s; opacity: ' + r(o) + '; transform: translateY(' + r((1 - o) * 18) + 'px);',
          markStyle: 'position: absolute; right: 14px; top: 14px; width: 26px; height: 26px; border-radius: 3px; display: flex; align-items: center; justify-content: center; transition: background .3s, color .3s; ' + (on ? 'background: #F4F3EF; color: #0D0D0E;' : 'border: 1px solid rgba(244,243,239,.45); color: #F4F3EF;')
        });
      })(j);
    }
    var rows = this.rowCases.map(function (index, ri) {
      var open = sel >= ri * 4 && sel < ri * 4 + 4;
      var c = CASES[index];
      var position = '';
      if (c.tile != null) {
        var x = [0.58, 50, 99.42][c.tile % 3];
        var y = [2.03, 50, 97.97][Math.floor(c.tile / 3)];
        position = 'background-position:' + x + '% ' + y + '%;';
      }
      return {
        panelId: 'client-case-' + ri, hidden: open ? 'false' : 'true', above: sel >= (ri + 1) * 4,
        imageClass: c.p ? 'cimg' + c.p : 'cimg-grid',
        imageStyle: position,
        ind: c.ind, title: c.title, task: c.task, sol: c.sol, res: c.res,
        m1: c.m1, m1t: c.m1t, m2: c.m2, m2t: c.m2t,
        cells: cellsAll.slice(ri * 4, ri * 4 + 4)
      };
    });

    var active = cards[2].e > 0.5 ? 2 : cards[1].e > 0.5 ? 1 : 0;
    const stops = this.cardStops;
    var dots = ['Развивать', 'Контролировать', 'Обеспечивать'].map(function (l, i) {
      var on = i === active;
      return {
        label: l,
        go: function () { window.scrollTo({ top: stops[i] * vh, behavior: selfM.motion.matches ? 'instant' : 'smooth' }); },
        style: 'width: 10px; height: 10px; padding: 0; border-radius: 50%; cursor: pointer; border: 1.5px solid ' + (on ? accent : 'rgba(244,243,239,.75)') + '; background: ' + (on ? accent : 'transparent') + ';'
      };
    });
    var dotsStyle = 'position: absolute; right: ' + (M ? '20px' : '2vw') + '; top: 50%; transform: translateY(-50%); z-index: 10; display: flex; flex-direction: column; gap: 22px; opacity: ' + r(seg(starts[0]-.1, starts[0]+.3)) + ';';

    var cta = this.props.cta || 'Контур';
    // Форма заявки: валидация, экран «отправлено»
    var selfF = this, ferr = this.state.ferr;
    var submitForm = function (e) {
      e.preventDefault();
      var f = e.currentTarget.elements;
      var nm = f.fname.value.trim(), ph = f.fphone.value.replace(/\D/g, ''), ml = f.femail.value.trim();
      var er = { n: !nm, p: ph.length < 10, m: ml !== '' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ml), a: !selfF.state.agree };
      if (er.n || er.p || er.m || er.a) { selfF.setState({ ferr: er }); return; }
      selfF.setState({ sent: true, ferr: {} });
    };
    var formVals = {
      submitForm: submitForm, formOpen: !this.state.sent, sent: this.state.sent,
      inpName: ferr.n ? 'inp bad' : 'inp', inpPhone: ferr.p ? 'inp bad' : 'inp', inpMail: ferr.m ? 'inp bad' : 'inp',
      errName: ferr.n ? 'Укажите имя' : '', errPhone: ferr.p ? 'Укажите телефон — 10–11 цифр' : '', errMail: ferr.m ? 'Проверьте адрес почты' : '',
      errAgree: ferr.a ? 'Нужно согласие, чтобы отправить заявку' : '',
      agree: this.state.agree, agreeAria: this.state.agree ? 'true' : 'false', cbxCls: 'cbx' + (this.state.agree ? ' on' : '') + (ferr.a && !this.state.agree ? ' bad' : ''),
      toggleAgree: function () { selfF.setState({ agree: !selfF.state.agree }); },
      resetForm: function () { selfF.setState({ sent: false, agree: false, ferr: {} }); }
    };
    return Object.assign(formVals, mv, { eco:eco, hMark: hMark, hWord: hWord, hNav0: hNav[0], hNav1: hNav[1], hNav2: hNav[2], hNav3: hNav[3], hNav4: hNav[4], hcText: this.props.headerCta === 'Текст', hcIcon: (this.props.headerCta || 'Квадрат') === 'Квадрат', hcExp: this.props.headerCta === 'Квадрат с раскрытием', rows: rows, closeCase: () => this.closeCase(), ctaA: cta === 'Контур', ctaB: cta === 'Контур + квадрат', ctaC: cta === 'Ссылка + квадрат', gradStyle: gradStyle, accent: accent, isA: isA, isB: isB, isC: isC, isR: isR, cards: cards, headerBg: headerBg, heroText: heroText, words: words, openingHeight: r(this.stackEnd * 100), mapTop: r(this.mapStop * 100), summaryTop: r(this.summaryStop * 100), firstCardTop: r(stops[0] * 100), controlCardTop: r(stops[1] * 100), ecoSceneStyle: ecoSceneStyle, stackStyle: stackStyle, introStyle: introStyle, dots: dots, dotsStyle: dotsStyle });
  }
}

export default Component;
