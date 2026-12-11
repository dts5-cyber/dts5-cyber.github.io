
class Component extends PageLogic {
  constructor(props) {
    super(props);
    this.state = { agree: false, ferr: {}, sent: false, hp: 0, tp: 0, rm: 0, xp: 0, coK: 0, inks: 0, rv: {} };
    this.onScroll = this.onScroll.bind(this);
    this.onHeroWheel = this.onHeroWheel.bind(this);
  }
  componentDidMount() {
    this.reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    window.addEventListener('scroll', this.onScroll, { passive: true });
    window.addEventListener('resize', this.onScroll);
    window.addEventListener('wheel', this.onHeroWheel, { passive: false });
    this.prInit();
    this.onScroll();
  }
  componentWillUnmount() {
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('resize', this.onScroll);
    window.removeEventListener('wheel', this.onHeroWheel);
    clearTimeout(this.heroWheelTimer);
    if (this.raf) cancelAnimationFrame(this.raf);
    if (this.prRaf) cancelAnimationFrame(this.prRaf);
    if (this.prVRaf) cancelAnimationFrame(this.prVRaf);
    if (this.mdEsc) window.removeEventListener('keydown', this.mdEsc);
  }

  // ---------- Первый экран: оттиск собирается из четырёх красок (CMYK) ----------
  prInit() {
    var self = this, img = new Image();
    img.decoding = 'async';
    img.onload = function () {
      self.prImg = img; self.prT = 99;
      self.prDraw(true);
      if (!self.reduced) self.prVideo();
    };
    img.src = '/assets/printing_hero_poster.webp';
  }
  // Видео типографии рисуется на canvas (первый кадр = постер), по скроллу уходит в ч/б
  prVideo() {
    var self = this, v = document.getElementById('prVid');
    if (!v || this.prVidStarted) return;
    this.prVidStarted = true;
    v.muted = true;
    var loop = function () {
      var hero = document.getElementById('hero');
      var vis = hero && hero.getBoundingClientRect().bottom > 0;
      if (vis && v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      if (!vis && !v.paused) v.pause();
      if (vis && v.readyState >= 2) { self.prVidOn = true; self.prDraw(true); }
      self.prVRaf = requestAnimationFrame(loop);
    };
    this.prVRaf = requestAnimationFrame(loop);
  }
  gClip(q) {
    var el = this.gEl, cc = document.getElementById('prCvC'); if (!el || !cc) return;
    var r = el.getBoundingClientRect(), b = cc.getBoundingClientRect();
    var t = r.top - b.top, lf = r.left - b.left, rt = b.right - r.right, bt = b.bottom - r.bottom;
    var cl = 'inset(' + Math.round(t) + 'px ' + Math.round(rt) + 'px ' + Math.round(bt) + 'px ' + Math.round(lf) + 'px round 20px)';
    this.gOnT = null;
    if (this.state.gH !== q || this.state.gCl !== cl) this.setState({ gH: q, gCl: cl });
    this.prDraw(true);
  }
  prDraw(force) {
    var cv = document.getElementById('prCv'), img = this.prImg; if (!cv || !img) return;
    var vid = this.prVidOn ? document.getElementById('prVid') : null;
    var src = vid && vid.readyState >= 2 && vid.videoWidth ? vid : img;
    var w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (!w || !h) return;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    var ctx = cv.getContext('2d'), cw = cv.width, ch = cv.height, M = window.innerWidth < 768;
    var hp = this.state.hp || 0, t = this.prT == null ? 0 : this.prT;
    var iw = src.videoWidth || img.naturalWidth, ih = src.videoHeight || img.naturalHeight;
    var zoom = 1.06 + 0.08 * Math.max(0, Math.min(1, hp));
    var s = Math.max(cw / iw, ch / ih) * zoom, dw = iw * s, dh = ih * s;
    var fx = M ? 0.7 : 0.05, dx = (cw - dw) * fx, dy = (ch - dh) * 0.5;
    function cl(x) { return Math.max(0, Math.min(1, x)); }
    function eo(k) { return 1 - Math.pow(1 - k, 3); }
    var off = Math.min(cw, ch) * 0.03, DIR = [[-1, -0.55], [0.95, 0.6], [-0.5, 1], [0.75, -0.9]];
    var e = [0, 1, 2, 3].map(function (i) { return eo(cl((t - 0.55 - 0.32 * i) / 0.95)); });
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    if (t >= 99 || !this.prPlates) {
      ctx.drawImage(src, dx, dy, dw, dh);
    } else {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cw, ch);
      ctx.globalCompositeOperation = 'multiply';
      for (var i = 0; i < 4; i++) {
        var a = cl((t - 0.08 * i) / 0.5);
        if (a <= 0) continue;
        ctx.globalAlpha = a;
        ctx.drawImage(this.prPlates[i].c, dx + DIR[i][0] * off * (1 - e[i]), dy + DIR[i][1] * off * (1 - e[i]), dw, dh);
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      // лист «выходит из машины»: до появления красок — бумага гаснет к тёмной сцене
      var dark = 1 - cl(t / 0.6);
      if (dark > 0) { ctx.fillStyle = 'rgba(0,0,0,' + dark + ')'; ctx.fillRect(0, 0, cw, ch); }
    }
    var cc = document.getElementById('prCvC');
    if (cc && this.gOnT && performance.now() - this.gOnT < 900 || cc && this.state.gH != null) {
      if (cc.width !== cw || cc.height !== ch) { cc.width = cw; cc.height = ch; }
      cc.getContext('2d').drawImage(cv, 0, 0);
    }
  }

  onHeroWheel(event) {
    if (event.defaultPrevented || event.ctrlKey || event.shiftKey || !event.cancelable ||
        Math.abs(event.deltaX) >= Math.abs(event.deltaY) || this.state.menu || this.state.md != null) return;
    if (event.deltaY < 0) {
      clearTimeout(this.heroWheelTimer);
      this.heroWheelTimer = 0;
      return;
    }

    if (!this.heroWheelTimer) {
      const section = document.getElementById('tasks');
      if (!event.target.closest?.('#hero, header') || section.getBoundingClientRect().top < window.innerHeight * 0.85) return;
      section.scrollIntoView({ block: 'start', behavior: this.reduced ? 'instant' : 'smooth' });
    }

    // Consume the momentum of this gesture, then release the next wheel movement.
    event.preventDefault();
    clearTimeout(this.heroWheelTimer);
    this.heroWheelTimer = setTimeout(() => { this.heroWheelTimer = 0; }, 160);
  }

  onScroll() {
    if (this.raf) return;
    var self = this;
    this.raf = requestAnimationFrame(function () {
      self.raf = 0;
      var h = window.innerHeight || 900, MM = window.innerWidth < 768, ns = {};
      if (MM !== !!self.state.M) { ns.M = MM; if (!MM) ns.menu = false; }
      function pin(id, top) { var e = document.getElementById(id); if (!e) return 0; var q = e.getBoundingClientRect(); return Math.max(0, Math.min(1, ((top || 0) - q.top) / Math.max(1, q.height - h + (top || 0)))); }
      var hp = pin('hero');
      if (Math.abs(hp - self.state.hp) > 0.0005) ns.hp = hp;
      var rw = document.getElementById('rmWrap');
      if (rw && !self.zzStart && rw.getBoundingClientRect().top < h * 0.6) {
        self.zzStart = 1;
        if (self.reduced) ns.zzK = 1;
        else { var z0 = performance.now() + 1500; (function tk(t) { var k = Math.max(0, Math.min(1, (t - z0) / 2600)); self.setState({ zzK: k }); if (k < 1) requestAnimationFrame(tk); })(z0); }
      }
      if (rw) { var qr = rw.getBoundingClientRect(); var rm = Math.round(Math.max(0, Math.min(1, (h * 0.6 - qr.top) / Math.max(1, qr.height * 0.8))) * 400) / 400; if (rm !== self.state.rm) ns.rm = rm; }
      if (!self.state.rtOn) { var ie = document.getElementById('imp'); if (ie && ie.getBoundingClientRect().top < h * 0.55) ns.rtOn = true; }
      var xg = document.getElementById('xsGrid'); if (xg) { var qx = xg.getBoundingClientRect(); var xp = Math.max(0, Math.min(1, (h * 0.95 - qx.top) / (h * 0.5))); if (Math.abs(xp - self.state.xp) > 0.002) ns.xp = xp; }
      // появление блоков (как на странице «Карьера»): один раз, когда верх блока на 88% высоты экрана
      var rv = self.state.rv, add = null;
      ['tasks', 'services', 'company', 'cases', 'imp', 'faq', 'contact'].forEach(function (id) {
        if (rv[id]) return; var e = document.getElementById(id); if (!e) return;
        var q = e.getBoundingClientRect(); if (id === 'imp') { var zg = document.getElementById('rmWrap'); if (zg) { var zr = zg.getBoundingClientRect(); q = { top: zr.top + zr.height * 0.45 }; } }
        if (q.top < h * 0.88) { add = add || Object.assign({}, rv); add[id] = 1; }
      });
      if (add) ns.rv = add;
      var co = document.getElementById('company');
      if (co && !self.coStart && co.getBoundingClientRect().top < h * 0.7) {
        self.coStart = 1;
        if (self.reduced) ns.coK = 1; else { var t0 = performance.now(); (function tick(t) { var k = Math.min(1, (t - t0) / 1600); self.setState({ coK: 1 - Math.pow(1 - k, 3) }); if (k < 1) requestAnimationFrame(tick); })(t0); }
      }
      if (Object.keys(ns).length) self.setState(ns);
      if (ns.hp !== undefined || ns.M !== undefined) self.prDraw(true);
      if (self.state.gH != null && self.gEl) self.gClip(self.state.gH);
    });
  }

  renderVals() {
    var self = this, st = this.state, v = {};
    function clamp(x) { return Math.max(0, Math.min(1, x)); }
    function r(n) { return Math.round(n * 1000) / 1000; }
    function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    var still = !!st.M || !!this.reduced;

    // первый экран
    var hp = this.reduced ? 0 : (st.hp || 0), out = clamp(hp / 0.22);
    v.prTxtS = 'opacity: ' + r(1 - out) + '; transform: translateY(' + r(-out * 50) + 'px); pointer-events: ' + (hp < 0.15 ? 'auto' : 'none') + ';';
    // по скроллу снимок становится чёрно-белым и темнеет — на нём появляются карточки задач
    var g = this.reduced ? 1 : clamp((hp - 0.12) / 0.35);
    v.prCvS = 'filter: grayscale(' + r(g) + ') contrast(' + r(1 + 0.1 * g) + ') brightness(' + r(1 - 0.3 * g) + ');';
    v.prFadeS = 'opacity: ' + r(clamp((hp - 0.3) / 0.4)) + ';';
    v.svMetaS = 'opacity: ' + r(1 - clamp((hp - 0.25) / 0.15)) + ';';
    v.svHint = 'opacity: ' + r(1 - clamp(hp / 0.06)) + ';';

    // появление блоков
    var rv = st.rv || {};
    v.rvTk = 'rvS' + (rv.tasks ? ' rvIn' : ''); v.rvCs = 'rvS' + (rv.cases ? ' rvIn' : ''); v.rvSvc = 'rvS' + (rv.services ? ' rvIn' : ''); v.rvImp = 'rvS' + (rv.imp ? ' rvIn' : ''); v.rvCo = 'rvS' + (rv.company ? ' rvIn' : '');
    v.rvWhy = 'rvS' + (rv.why ? ' rvIn' : ''); v.rvFaq = 'rvS' + (rv.faq ? ' rvIn' : ''); v.rvCt = 'rvS' + (rv.contact ? ' rvIn' : '');

    // Кейсы Щербинской типографии
    var CS = [
      {
            "client": "АО «РТ-Техприёмка»",
            "title": "Юбилейное книжное издание",
            "task": "Выпустить к юбилею компании корпоративное издание «Техприёмка: качество — вне времени. 1940–2026», посвящённое истории и развитию предприятия.",
            "sol": "Комплексное выполнение работ: корректура текста, печать, изготовление книги в твёрдом переплёте с выборочным УФ-лакированием обложки и разделителями глав из дизайнерской бумаги, организация доставки тиража в регионы России.",
            "details": [
                  "1 500 — экземпляров в тираже.",
                  "424 — страницы в издании."
            ]
      },
      {
            "client": "АО «РТ-Финанс»",
            "title": "Производство и брендирование корпоративного мерча",
            "task": "Изготовить корпоративный мерч для сотрудников компании, в том числе тематическую продукцию ко Дню финансиста.",
            "sol": "Сшили жёлтые и чёрные футболки и нанесли принты методом DTF-печати. На бейсболках вышили логотип, а на пряжках сделали гравировку.",
            "details": [
                  "Собственное швейное производство.",
                  "Индивидуальная кастомизация изделий.",
                  "Три технологии брендирования: DTF-печать, вышивка и гравировка."
            ]
      },
      {
            "client": "Госкорпорация «Ростех»",
            "title": "Изготовление премиальной подарочной упаковки",
            "task": "Изготовить крупноформатную подарочную упаковку с фирменной символикой госкорпорации.",
            "sol": "Производство жёсткой коробки из переплётного картона с двойным дном, фигурной вырубкой логотипа на крышке и верёвочными ручками золотистого цвета.",
            "details": [
                  "Нестандартная конструкция.",
                  "Фигурная вырубка логотипа.",
                  "Крупноформатная жёсткая упаковка."
            ]
      }
], csA = st.cs || 0, MK = !!st.M;
    for (var ci = 0; ci < 3; ci++) (function (i) {
      var on = csA === i;
      v['csHidden' + i] = String(!on);
      v['csSel' + i] = on ? 'true' : 'false';
      v['csPick' + i] = function () { if ((self.state.cs || 0) !== i) self.setState({ cs: i }); };
      v['csC' + i] = 'position: relative; min-height: ' + (MK ? '108px' : 'clamp(110px, 13vh, 150px)') + '; display: flex; flex-direction: column; justify-content: flex-end; align-items: flex-start; gap: 8px; padding: ' + (MK ? '40px 12px 14px 14px' : '22px 64px 22px 24px') + '; border: 1px solid ' + (on ? '#F4F3EF' : 'rgba(244,243,239,.14)') + '; border-radius: 16px; background: ' + (on ? '#F4F3EF' : 'rgba(244,243,239,.025)') + '; color: ' + (on ? '#0D0D0E' : '#F4F3EF') + '; font-family: inherit; text-align: left; cursor: pointer; transition: background .3s, border-color .3s;';
      v['csQ' + i] = 'position: absolute; right: 16px; top: 16px; width: 30px; height: 30px; border-radius: 999px; display: flex; align-items: center; justify-content: center; transition: background .3s, color .3s, border-color .3s; ' + (on ? 'background: #0D0D0E; color: #F4F3EF; border: 1px solid #0D0D0E;' : 'border: 1px solid rgba(244,243,239,.3); color: #F4F3EF;');
      v['csL' + i] = 'display: none;';
      v['csI' + i] = 'opacity: ' + (on ? 1 : 0) + '; transform: scale(' + (on ? 1 : 1.04) + '); transition: opacity .5s ease, transform .9s cubic-bezier(.2,.7,0,1);';
    })(ci);
    var cc = CS[csA];
    v.csTitle = cc.title; v.csTask = cc.task; v.csSol = cc.sol;
    v.csNumbers = csA === 0;
    v.csM1 = '1 500'; v.csM1t = 'экземпляров в тираже'; v.csM2 = '424'; v.csM2t = 'страницы в издании';

    // как работаем: 4 шага
    // шаги загораются по очереди по времени, как только блок появился на экране
    var rm = st.zzK || 0, rfr = [0.02, 0.3, 0.58, 0.86], cur = -1;
    v.rmFill = 'height: ' + r(rm * 100) + '%;';
    for (var s = 0; s < 4; s++) { var on = rm >= rfr[s] - 0.01; if (on) cur = s; v['rmL' + s] = on ? 'rmOnL' : ''; }
    if (cur >= 0) v['rmL' + cur] += ' vCur';
    v.rtCls = st.rtOn ? 'imp-on' : '';

    // цифры
    var coK = st.coK || 0;
    v.coN0 = String(Math.round(80 * coK)); v.coN1 = String(Math.round(46 * coK)); v.coN2 = String(Math.round(8000 * coK)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');

    // другие направления: карточка раскрывается, видео играет при наведении
    for (var xq = 0; xq < 5; xq++) (function (q) {
      v['xsHov' + q] = function () {
        var vd = document.getElementById('xsV' + q);
        if (vd && !self.reduced) { vd.muted = true; var p = vd.play(); if (p && p.catch) p.catch(function () {}); }
        if (self.state.xsOn !== q) self.setState({ xsOn: q });
      };
      v['xsOut' + q] = function () {
        var vd = document.getElementById('xsV' + q); if (vd) vd.pause();
        if (self.state.xsOn === q) self.setState({ xsOn: null });
      };
      v['xsVS' + q] = 'opacity: ' + (st.xsOn === q ? 1 : 0) + ';';
    })(xq);

    // почему выбирают нас: цветной фон за стеклом карточки при наведении
    for (var gq = 0; gq < 4; gq++) (function (q) {
      v['gHov' + q] = function (ev) { if (self.reduced) return; self.gEl = ev && ev.currentTarget; self.gClip(q); };
      v['gOut' + q] = function () { if (self.state.gH === q) { self.gOnT = performance.now(); self.setState({ gH: null }); } };
    })(gq);
    v.prCvCS = 'clip-path: ' + (st.gCl || 'inset(50% 50% 50% 50% round 20px)') + '; opacity: ' + (st.gH != null ? 1 : 0) + ';';

    // что производим: раскрывающиеся карточки + модальная форма
    var exA = st.ex || 0;
    for (var e = 0; e < 4; e++) (function (q) {
      v['exC' + q] = 'exC' + (exA === q ? ' on' : '');
      v['exHov' + q] = function () {
        if ((self.state.ex || 0) !== q) self.setState({ ex: q });
        var vd = document.getElementById('exV' + q);
        if (vd && !self.reduced) { vd.muted = true; var p = vd.play(); if (p && p.catch) p.catch(function () {}); if (self.state.vOn !== q) self.setState({ vOn: q }); }
      };
      v['exOut' + q] = function () {
        var vd = document.getElementById('exV' + q);
        if (vd) vd.pause();
        if (self.state.vOn === q) self.setState({ vOn: null });
      };
      v['exVS' + q] = 'opacity: ' + (st.vOn === q ? 1 : 0) + ';';
    })(e);
    var MDN = ['Полиграфия полного цикла', 'Сувенирные наборы', 'Корпоративный мерч', 'Упаковка: коробки и пакеты'];
    var md = st.md, mdErr = st.mdErr || {};
    MDN.forEach(function (n, q) { v['mdOpen' + q] = function (ev) { if (ev && ev.stopPropagation) ev.stopPropagation(); self.setState({ md: q, mdSent: false, mdErr: {} }); }; });
    if (!this.mdEsc && typeof window !== 'undefined') { this.mdEsc = function (ev) { if (ev.key === 'Escape' && self.state.md != null) self.setState({ md: null }); }; window.addEventListener('keydown', this.mdEsc); }
    v.mdShow = md != null; v.mdDir = md != null ? MDN[md] : '';
    v.mdForm = md != null && !st.mdSent; v.mdDone = md != null && !!st.mdSent;
    v.mdClose = function () { self.setState({ md: null }); };
    v.mdErrN = mdErr.n || ''; v.mdErrP = mdErr.p || ''; v.mdErrM = mdErr.m || '';
    v.mdInpN = 'inp' + (mdErr.n ? ' bad' : ''); v.mdInpP = 'inp' + (mdErr.p ? ' bad' : ''); v.mdInpM = 'inp' + (mdErr.m ? ' bad' : '');
    v.mdSubmit = function (ev) {
      ev.preventDefault(); var f = ev.target, er = {};
      if (!(f.mdname.value || '').trim()) er.n = 'Укажите имя';
      if ((f.mdphone.value || '').replace(/\D/g, '').length < 10) er.p = 'Укажите телефон — 10–11 цифр';
      var ml = (f.mdmail.value || '').trim();
      if (ml && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ml)) er.m = 'Проверьте адрес почты';
      if (er.n || er.p || er.m) self.setState({ mdErr: er }); else self.setState({ mdErr: {}, mdSent: true });
    };

    // FAQ
    var fq = st.fq === undefined ? 0 : st.fq;
    for (var qi = 0; qi < 5; qi++) (function (q) {
      var on = fq === q;
      v['fqSel' + q] = on ? 'true' : 'false';
      v['fqPick' + q] = function () { var c = self.state.fq === undefined ? 0 : self.state.fq; self.setState({ fq: c === q ? -1 : q }); };
      v['fqIco' + q] = 'width: 44px; height: 44px; border-radius: 4px; border: 1px solid ' + (on ? '#F4F3EF' : 'rgba(244,243,239,.4)') + '; display: flex; align-items: center; justify-content: center; justify-self: end; transition: border-color .25s;';
      v['fqIcoS' + q] = 'display: block; transform: rotate(' + (on ? 45 : 0) + 'deg); transition: transform .35s cubic-bezier(.2,.7,0,1);';
      v['fqWrap' + q] = 'display: grid; grid-template-rows: ' + (on ? '1fr' : '0fr') + '; opacity: ' + (on ? 1 : 0) + '; transition: grid-template-rows .5s cubic-bezier(.2,.7,0,1), opacity .35s;';
    })(qi);

    // форма
    var ferr = st.ferr;
    v.submitForm = function (ev) {
      ev.preventDefault(); var f = ev.currentTarget.elements;
      var nm = f.fname.value.trim(), ph = f.fphone.value.replace(/\D/g, ''), ml = f.femail.value.trim();
      var er = { n: !nm, p: ph.length < 10, m: ml !== '' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ml), a: !self.state.agree };
      if (er.n || er.p || er.m || er.a) { self.setState({ ferr: er }); return; }
      self.setState({ sent: true, ferr: {} });
    };
    v.formOpen = !st.sent; v.sent = st.sent;
    v.inpName = ferr.n ? 'inp bad' : 'inp'; v.inpPhone = ferr.p ? 'inp bad' : 'inp'; v.inpMail = ferr.m ? 'inp bad' : 'inp';
    v.errName = ferr.n ? 'Укажите имя' : ''; v.errPhone = ferr.p ? 'Укажите телефон — 10–11 цифр' : ''; v.errMail = ferr.m ? 'Проверьте адрес почты' : '';
    v.errAgree = ferr.a ? 'Нужно согласие, чтобы отправить заявку' : '';
    v.agree = st.agree; v.agreeAria = st.agree ? 'true' : 'false'; v.cbxCls = 'cbx' + (st.agree ? ' on' : '') + (ferr.a && !st.agree ? ' bad' : '');
    v.toggleAgree = function () { self.setState({ agree: !self.state.agree }); };
    v.resetForm = function () { self.setState({ sent: false, agree: false, ferr: {}, dir: null }); };
    v.ctaA = true; v.ctaB = false; v.ctaC = false;
    var dsel = st.dir;
    for (var di = 0; di < 5; di++) (function (q) { var on = dsel === q; v['dirCls' + q] = 'chip' + (on ? ' on' : ''); v['dirAria' + q] = on ? 'true' : 'false'; v['dirPick' + q] = function () { self.setState({ dir: self.state.dir === q ? null : q }); }; })(di);

    // кросс-продажи
    var xp = st.xp || 0;
    for (var xi = 0; xi < 5; xi++) { var xe = ease(clamp(xp * 1.6 - xi * 0.14)); v['xsC' + xi] = 'opacity: ' + r(xe) + '; transform: translateY(' + r((1 - xe) * 36) + 'px);'; }

    // меню
    var mOpen = !!st.M && !!st.menu;
    v.menuOpen = mOpen; v.menuExp = mOpen ? 'true' : 'false';
    v.burgPath = mOpen ? 'M5 5l10 10M15 5L5 15' : 'M3 7h14M3 13h14';
    v.toggleMenu = function () { self.setState({ menu: !self.state.menu }); };
    v.closeMenu = function () { self.setState({ menu: false }); };
    return v;
  }
}


export default Component;
