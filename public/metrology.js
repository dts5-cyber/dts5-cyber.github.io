
class Component extends PageLogic {
  constructor(props) {
    super(props);
    this.state = { agree: false, ferr: {}, sent: false, hp: 0, svc: 0, abSel: 0, rp: 0 };
    this.onScroll = this.onScroll.bind(this);
  }
  componentDidMount() {
    this.motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.taskCards = document.querySelectorAll('.metro-task-grid article');
    this.cardHover = new AbortController();
    const options = { signal: this.cardHover.signal };
    for (const video of document.querySelectorAll('#xsell .xpVid')) {
      const card = video.closest('.xp');
      const syncVideo = () => {
        if (!this.motionPreference.matches && card.matches(':hover, :focus-visible')) {
          video.play().catch(() => {});
        } else {
          video.pause();
          video.classList.remove('is-playing');
        }
      };
      video.addEventListener('playing', () => video.classList.toggle('is-playing', !video.paused), options);
      for (const event of ['mouseenter', 'mouseleave', 'focus', 'blur']) {
        card.addEventListener(event, syncVideo, options);
      }
      this.motionPreference.addEventListener('change', syncVideo, options);
    }
    const changeHover = event => {
      if (event.pointerType === 'touch') return;
      this.hoveredTask = event.type === 'pointerenter' ? event.currentTarget : null;
      this.updateTaskWindows();
    };
    for (const card of this.taskCards) {
      card.addEventListener('pointerenter', changeHover, { signal: this.cardHover.signal });
      card.addEventListener('pointerleave', changeHover, { signal: this.cardHover.signal });
    }
    this.cardResize = new ResizeObserver(this.onScroll);
    this.taskCards.forEach(card => this.cardResize.observe(card));
    const section = document.getElementById('work-steps');
    const steps = Array.from(section.querySelectorAll('.zzS'));
    this.stepTimers = [];
    if (this.motionPreference.matches || !('IntersectionObserver' in window)) {
      steps.forEach(step => step.classList.add('rmOnL'));
    } else {
      section.classList.add('steps-pending');
      this.stepObserver = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        this.stepObserver.disconnect();
        section.classList.remove('steps-pending');
        section.classList.add('rvIn');
        steps.forEach((step, index) => {
          this.stepTimers.push(setTimeout(() => {
            steps[index - 1]?.classList.remove('vCur');
            step.classList.add('rmOnL', 'vCur');
          }, 1526 + index * 728));
        });
      });
      this.stepObserver.observe(section);
    }
    this.startDirectionSequence();
    window.addEventListener('scroll', this.onScroll, { passive: true });
    window.addEventListener('resize', this.onScroll);
    this.rmInit();
    this.autoInit();
    this.onScroll();
  }
  // Первый скролл переводит к задачам службы.
  autoInit() {
    var self = this;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var busy = false, ty0 = null;
    function target() {
      const tasks = document.getElementById('metro-tasks');
      return tasks.getBoundingClientRect().top + window.scrollY;
    }
    function ease(t) { return -(Math.cos(Math.PI * t) - 1) / 2; }
    function go(y) { try { window.scrollTo({ top: y, behavior: 'instant' }); } catch (e) { window.scrollTo(0, y); } }
    function run() {
      var y0 = window.scrollY, d = target() - y0;
      if (d < 40) return false;
      var dur = Math.max(650, Math.min(1150, d)), t0 = performance.now();
      busy = true;
      function step(t) {
        if (!busy) return;
        var k = Math.min(1, (t - t0) / dur);
        go(y0 + d * ease(k));
        if (k < 1) self.autoRaf = requestAnimationFrame(step); else busy = false;
      }
      self.autoRaf = requestAnimationFrame(step);
      return true;
    }
    function armed() { return window.scrollY < 40; }
    function typing(e) { return /^(input|textarea|select)$/i.test((e.target && e.target.tagName) || ''); }
    var KEYS = [' ', 'PageDown', 'ArrowDown', 'PageUp', 'ArrowUp', 'Home', 'End'];
    this.onAutoWheel = function (e) {
      if (busy) { e.preventDefault(); return; }
      if (e.deltaY > 0 && armed() && run()) e.preventDefault();
    };
    this.onAutoTS = function (e) { ty0 = e.touches && e.touches[0] ? e.touches[0].clientY : null; };
    this.onAutoTM = function (e) {
      if (busy) { e.preventDefault(); return; }
      if (ty0 != null && e.touches && e.touches[0] && ty0 - e.touches[0].clientY > 8 && armed() && run()) e.preventDefault();
    };
    this.onAutoKey = function (e) {
      if (typing(e)) return;
      if (busy) { if (e.key === 'Escape') busy = false; else if (KEYS.indexOf(e.key) >= 0) e.preventDefault(); return; }
      if ((e.key === ' ' || e.key === 'PageDown' || e.key === 'ArrowDown') && armed() && run()) e.preventDefault();
    };
    this.onAutoStop = function () { busy = false; };
    window.addEventListener('wheel', this.onAutoWheel, { passive: false });
    window.addEventListener('touchstart', this.onAutoTS, { passive: true });
    window.addEventListener('touchmove', this.onAutoTM, { passive: false });
    window.addEventListener('keydown', this.onAutoKey);
    window.addEventListener('mousedown', this.onAutoStop);
  }
  updateTaskWindows() {
    const stage = document.querySelector('#hero .svStage');
    const card = this.hoveredTask;
    if (!card) {
      stage.style.removeProperty('--task-mask');
      return;
    }
    const frame = stage.getBoundingClientRect();
    let path = 'M0 0H' + frame.width + 'V' + frame.height + 'H0Z';
    const box = card.getBoundingClientRect();
    const x = box.left - frame.left, y = box.top - frame.top;
    const right = x + box.width, bottom = y + box.height, r = 20;
    path += ` M${x+r} ${y}H${right-r}Q${right} ${y} ${right} ${y+r}V${bottom-r}Q${right} ${bottom} ${right-r} ${bottom}H${x+r}Q${x} ${bottom} ${x} ${bottom-r}V${y+r}Q${x} ${y} ${x+r} ${y}Z`;
    stage.style.setProperty('--task-mask', 'path(evenodd, "' + path + '")');
  }
  startDirectionSequence() {
    const title = document.querySelector('.metro-directions');
    const film = document.getElementById('etVideo');
    const introSeconds = 69 / 24;
    const labels = Array.from(title.children, node => node.textContent);
    const typed = document.createElement('span');
    typed.className = 'metro-typed';
    typed.setAttribute('aria-hidden', 'true');
    const ink = document.createTextNode('');
    const rest = document.createElement('i');
    typed.append(ink, rest);
    title.append(typed);
    let frame, enabled = false, lastIndex = -1, lastLength = -1;
    const draw = () => {
      if (!enabled) return;
      const time = Math.max(0, film.currentTime - introSeconds);
      // The montage contains a five-second monitoring scene between the remaining directions.
      if (time >= 10 && time < 15 && !film.seeking) film.currentTime = introSeconds + 15;
      const index = Math.min(labels.length - 1, Math.floor(time / 5));
      const label = labels[index];
      const phase = time % 5;
      const fraction = Math.max(0, Math.min(1, phase / .95, (5 - phase) / .32));
      const length = Math.ceil(label.length * fraction);
      if (index !== lastIndex || length !== lastLength) {
        ink.data = label.slice(0, length);
        rest.textContent = label.slice(length);
        lastIndex = index;
        lastLength = length;
      }
      frame = requestAnimationFrame(draw);
    };
    const stop = () => {
      enabled = false;
      cancelAnimationFrame(frame);
      film.pause();
      title.classList.remove('is-typing');
    };
    const start = () => {
      stop();
      if (this.motionPreference.matches) return;
      title.classList.add('is-typing');
      ink.data = '';
      rest.textContent = labels[0];
      lastIndex = -1;
      enabled = true;
      film.play().catch(stop);
      draw();
    };
    const repeatDirections = () => {
      if (!enabled) return;
      film.currentTime = introSeconds;
      film.play().catch(stop);
    };
    film.addEventListener('ended', repeatDirections);
    this.motionPreference.addEventListener('change', start);
    start();
    this.stopDirections = () => {
      stop();
      typed.remove();
      film.removeEventListener('ended', repeatDirections);
      this.motionPreference.removeEventListener('change', start);
    };
  }
  componentWillUnmount() {
    this.stepObserver?.disconnect();
    this.stepTimers.forEach(clearTimeout);
    this.cardHover.abort();
    this.cardResize.disconnect();
    this.stopDirections();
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
  onScroll() {
    if (this.raf) return;
    var self = this;
    this.raf = requestAnimationFrame(function () {
      self.raf = 0;
      var MM = window.innerWidth < 768;
      if (MM !== !!self.state.M) self.setState({ M: MM, menu: MM ? self.state.menu : false });
      var el = document.getElementById('hero'), h = window.innerHeight || 900;
      if (!el) return;
      var rc = el.getBoundingClientRect();
      var hp = Math.max(0, Math.min(1, -rc.top / Math.max(1, rc.height - h)));
      const scrolled = Math.max(0, window.scrollY);
      const tone = Math.min(1, scrolled / (h * .48));
      el.style.setProperty('--task-tone', tone.toFixed(3));
      el.style.setProperty('--hero-visibility', tone >= 1 ? 'hidden' : 'visible');
      if (tone > 0 && rc.bottom > 0) self.updateTaskWindows();
      self.svDraw(hp);
      var coE = document.getElementById('company'); if (coE && !self.coStart && coE.getBoundingClientRect().top < h * 0.7) { self.coStart = 1; var t0 = performance.now(); (function tick(t) { var k = Math.min(1, (t - t0) / 1600); self.setState({ coK: 1 - Math.pow(1 - k, 3) }); if (k < 1) requestAnimationFrame(tick); })(t0); }
      if (!self.state.rtOn) { var ie = document.getElementById('imp'); if (ie && ie.getBoundingClientRect().top < h * 0.55) self.setState({ rtOn: true }); }
      var rw = document.getElementById('rmWrap'); if (rw) { var qr = rw.getBoundingClientRect(); var rm = Math.max(0, Math.min(1, (h * 0.6 - qr.top) / Math.max(1, qr.height * 0.8))); rm = Math.round(rm * 400) / 400; if (rm !== self.state.rm) self.setState({ rm: rm }); }
      var st = document.getElementById('svcStack'), sp = 0;
      if (st) { var rs = st.getBoundingClientRect(); sp = Math.max(0, Math.min(1, (84 - rs.top) / Math.max(1, rs.height - h + 84))); }
      var rl = document.getElementById('abReelSec'), rp = 0;
      if (rl) { var rr = rl.getBoundingClientRect(); rp = Math.max(0, Math.min(1, (84 - rr.top) / Math.max(1, rr.height - h + 84))); }
      if (Math.abs(rp - (self.state.rp || 0)) > 0.001) self.setState({ rp: rp });
      function pin(id) { var e = document.getElementById(id); if (!e) return 0; var q = e.getBoundingClientRect(); return Math.max(0, Math.min(1, (84 - q.top) / Math.max(1, q.height - h + 84))); }
      var wl = pin('whyPin'), wk = pin('whyKinPin'), wr = [], wb = 0;
      document.querySelectorAll('.whyRow').forEach(function (e) { var q = e.getBoundingClientRect(); wr.push(Math.round(Math.max(0, Math.min(1, (h * 0.9 - q.top) / (h * 0.3))) * 1000) / 1000); });
      var bg = document.getElementById('whyBentoGrid'); if (bg) { var qb = bg.getBoundingClientRect(); wb = Math.max(0, Math.min(1, (h * 0.95 - qb.top) / (h * 0.7))); }
      var wrs = wr.join(',');
      if (Math.abs(wl - (self.state.wl || 0)) > 0.001 || Math.abs(wk - (self.state.wk || 0)) > 0.001 || Math.abs(wb - (self.state.wb || 0)) > 0.002 || wrs !== (self.state.wrs || '')) self.setState({ wl: wl, wk: wk, wb: wb, wrs: wrs });
      var xg = document.getElementById('xsGrid'), xp = 0; if (xg) { var qx = xg.getBoundingClientRect(); xp = Math.max(0, Math.min(1, (h * 0.95 - qx.top) / (h * 0.5))); }
      if (Math.abs(xp - (self.state.xp || 0)) > 0.002) self.setState({ xp: xp });
      var asS = document.getElementById('abSceneSec'), asp = 0;
      if (asS) { var qa = asS.getBoundingClientRect(); asp = Math.max(0, Math.min(1, -qa.top / Math.max(1, qa.height - h))); var aon = qa.top <= 0.5; if (aon !== !!self.state.asOn) self.setState({ asOn: aon }); }
      if (Math.abs(asp - (self.state.asp || 0)) > 0.001) self.setState({ asp: asp });
      var ipp = 0, ipE = document.getElementById('impPin'); if (ipE) { var qi = ipE.getBoundingClientRect(); ipp = Math.max(0, Math.min(1, (84 - qi.top) / Math.max(1, qi.height - h + 84))); }
      var itr = []; document.querySelectorAll('.impRow').forEach(function (e) { var q = e.getBoundingClientRect(); itr.push(Math.round(Math.max(0, Math.min(1, (h * 0.92 - q.top) / (h * 0.3))) * 1000) / 1000); });
      var icp = 0, icE = document.getElementById('impCards'); if (icE) { var qc = icE.getBoundingClientRect(); icp = Math.max(0, Math.min(1, (h * 0.95 - qc.top) / (h * 0.6))); }
      var itrs = itr.join(',');
      if (Math.abs(ipp - (self.state.ipp || 0)) > 0.001 || itrs !== (self.state.itrs || '') || Math.abs(icp - (self.state.icp || 0)) > 0.002) self.setState({ ipp: ipp, itrs: itrs, icp: icp });
      var mi = document.getElementById('mission'), mp = 0;
      if (mi) { var rm = mi.getBoundingClientRect(); mp = Math.max(0, Math.min(1, (h * 0.92 - rm.top) / (h * 0.62))); }
      if (Math.abs(hp - self.state.hp) > 0.0005 || Math.abs(sp - (self.state.sp || 0)) > 0.0005 || Math.abs(mp - (self.state.mp || 0)) > 0.002) self.setState({ hp: hp, sp: sp, mp: mp });
    });
  }
  svVals() {
    var hp = this.state.hp || 0;
    function cl(x) { return Math.max(0, Math.min(1, x)); }
    function r(n) { return Math.round(n * 1000) / 1000; }
    function op(a, b, c, d) { return cl((hp - a) / (b - a)) * (1 - cl((hp - c) / (d - c))); }
    function st(o, dir) { return 'opacity: ' + r(o) + '; transform: translateY(' + r((1 - o) * 26 * dir) + 'px); pointer-events: ' + (o > 0.5 ? 'auto' : 'none') + ';'; }
    var o1 = 1 - cl(Math.max(0, window.scrollY) / (window.innerHeight * .42)), o2 = op(0.3, 0.38, 0.58, 0.65), o3 = op(0.7, 0.78, 2, 3);
    var act = hp < 0.27 ? 0 : (hp < 0.66 ? 1 : 2);
    var fr = Math.round(cl(hp / 0.9) * 80) + 1;
    var selfV = this; requestAnimationFrame(function () { selfV.svDraw(selfV.state.hp || 0); });
    var rmv = {}, rmp = this.state.rm || 0, pts = this.rmPts, rfr = this.rmFr || [0.02, 0.22, 0.42, 0.62, 0.82];
    rmv.rmProg = 'stroke-dashoffset: ' + r(1000 - rmp * 1000) + ';';
    rmv.rmFill = 'height: ' + r(rmp * 100) + '%;';
    if (pts) { var pi = Math.round(rmp * 200), pt = pts[Math.max(0, Math.min(200, pi))]; rmv.rmCar = 'transform: translate(' + r(pt[0]) + 'px, ' + r(pt[1]) + 'px); opacity: ' + (rmp > 0.005 && rmp < 0.995 ? 1 : 0) + '; transition: opacity .3s;'; } else rmv.rmCar = 'opacity: 0;';
    var rcur = -1; for (var ri = 0; ri < 5; ri++) { var on = rmp >= rfr[ri] - 0.01; if (on) rcur = ri; rmv['rmN' + ri] = on ? 'rmOn' : ''; rmv['rmL' + ri] = on ? 'rmOnL' : ''; }
    if (rcur >= 0) rmv['rmL' + rcur] += ' vCur';
    var coK = this.state.coK || 0;
    rmv.coN0 = String(Math.round(370 * coK)); rmv.coN1 = (Math.round(75 * coK) / 10).toFixed(1).replace('.', ','); rmv.coN2 = String(Math.round(121 * coK));
    return Object.assign(rmv, { rtCls: this.state.rtOn ? 'imp-on' : '', svC1: st(o1, -1), svC2: st(o2, 1), svC3: st(o3, 1), svR0: act === 0 ? 'on' : '', svR1: act === 1 ? 'on' : '', svR2: act === 2 ? 'on' : '',
      svBar: 'width: ' + r(cl(hp) * 100) + '%;', svHint: 'opacity: ' + r(1 - cl(hp / 0.06)) + ';', svMetaS: 'opacity: ' + r(1 - cl((hp - 0.8) / 0.12)) + ';', svFr: String(fr).padStart(3, '0') });
  }
  rmInit() {
    var pth = document.getElementById('rmPath'); if (!pth || !pth.getTotalLength) return;
    var L = pth.getTotalLength(), pts = [];
    for (var i = 0; i <= 200; i++) { var q = pth.getPointAtLength(L * i / 200); pts.push([q.x, q.y]); }
    var NX = [80, 340, 600, 860, 1120], fr = NX.map(function (x) { var best = 0, bd = 1e9; pts.forEach(function (p, i) { var dd = Math.abs(p[0] - x); if (dd < bd) { bd = dd; best = i; } }); return best / 200; });
    this.rmPts = pts; this.rmFr = fr; this.setState({ rmReady: true });
  }
  svInit() {
    var ids = '3a88d04bc333639e935f6d881e67abec'.split(' '), self = this;
    this.svImgs = ids.map(function (id, i) {
      var im = new Image(); im.decoding = 'async';
      im.onload = function () { im.ok = true; if (i === self.svLast) self.svDraw(self.state.hp || 0, true); };
      im.src = '/_blob/' + id; return im;
    });
  }
  svDraw(hp, force) {
    var cv = document.getElementById('svCv'); if (!cv || !this.svImgs) return;
    var w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (!w || !h) return;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); force = true; }
    var n = this.svImgs.length, x = Math.max(0, Math.min(1, hp / 0.9)) * (n - 1), i0 = Math.floor(x), t = x - i0;
    var key = Math.round(hp * 400);
    if (!force && key === this.svKey) return;
    this.svKey = key; this.svLast = i0;
    var A = this.svImgs[i0], B = this.svImgs[Math.min(n - 1, i0 + 1)];
    if (!A.ok) { for (var k = i0; k >= 0; k--) { if (this.svImgs[k].ok) { A = this.svImgs[k]; break; } } if (!A.ok) return; t = 0; }
    var ctx = cv.getContext('2d'), iw = A.naturalWidth || 1600, ih = A.naturalHeight || 900, cw = cv.width, ch = cv.height;
    var s = Math.max(cw / iw, ch / ih) * (1.14 - 0.14 * Math.max(0, Math.min(1, hp / 0.9))), dw = iw * s, dh = ih * s, fx = 0.5;
    var dx = (cw - dw) * fx, dy = (ch - dh) / 2;
    ctx.globalAlpha = 1; ctx.drawImage(A, dx, dy, dw, dh);
    if (t > 0.04 && B.ok && B !== A) { ctx.globalAlpha = t; ctx.drawImage(B, dx, dy, dw, dh); ctx.globalAlpha = 1; }
  }
  renderVals() {
    // Сцена первого экрана: hp — прогресс закреплённой секции (0…1)
    function clamp(x) { return Math.max(0, Math.min(1, x)); }
    function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function r(n) { return Math.round(n * 1000) / 1000; }

    // «Три направления работы»: вкладки / аккордеон
    var sv = this.props.services || 'Карточка на экран', svc = this.state.svc, selfS = this, svv = {};
    [0, 1, 2].forEach(function (i) {
      var on = svc === i;
      svv['svSel' + i] = on ? 'true' : 'false';
      svv['svOn' + i] = on;
      svv['svPick' + i] = function () { selfS.setState({ svc: i }); };
      svv['svToggle' + i] = function () { selfS.setState({ svc: selfS.state.svc === i ? -1 : i }); };
      svv['svTab' + i] = 'display: flex; flex-direction: column; align-items: flex-start; gap: 8px; padding: 22px 24px 22px 0; background: transparent; border: 0; border-bottom: 2px solid ' + (on ? '#F4F3EF' : 'transparent') + '; margin-bottom: -1px; color: #F4F3EF; font-family: inherit; font-size: clamp(18px, 1.5vw, 24px); font-weight: 500; text-align: left; cursor: pointer; opacity: ' + (on ? 1 : 0.5) + '; transition: opacity .25s, border-color .25s;';
      svv['svIco' + i] = 'width: 48px; height: 48px; border-radius: 4px; border: 1px solid ' + (on ? '#F4F3EF' : 'rgba(244,243,239,.4)') + '; display: flex; align-items: center; justify-content: center; justify-self: end; transition: border-color .25s;';
      svv['svIcoS' + i] = 'display: block; transform: rotate(' + (on ? 45 : 0) + 'deg); transition: transform .35s cubic-bezier(.2,.7,0,1);';
      svv['svWrap' + i] = 'display: grid; grid-template-rows: ' + (on ? '1fr' : '0fr') + '; opacity: ' + (on ? 1 : 0) + '; transition: grid-template-rows .5s cubic-bezier(.2,.7,0,1), opacity .35s;';
    });

    svv.svStack = true; svv.svHead = !svv.svStack;
    svv.svSecStyle = svv.svStack ? 'padding: 10vh 0 0;' : 'padding: 14vh 4vw 0;';
    var sp = this.state.sp || 0, starts = [-1, 0.14, 0.31, 0.48, 0.65, 0.82];
    [0, 1, 2, 3, 4, 5].forEach(function (i) {
      var e = i === 0 ? 1 : ease(clamp((sp - starts[i]) / 0.15));
      var nx = i < 5 ? ease(clamp((sp - starts[i + 1]) / 0.15)) : 0;
      var late = i === 0 ? 1 : ease(clamp((sp - starts[i] - 0.06) / 0.1));
      svv['stL' + i] = 'position: absolute; left: 4vw; right: 4vw; top: 2vh; bottom: 3vh; border-radius: 16px; overflow: hidden; background: #141415; z-index: ' + (i + 1) + '; clip-path: inset(' + r((1 - e) * 100) + '% 0 0 0 round 16px); filter: brightness(' + r(1 - nx * 0.55) + ');';
      svv['stM' + i] = 'transform: scale(' + r(1.14 - 0.14 * e) + ');';
      svv['stT' + i] = 'margin: 0; font-size: clamp(52px, 6.4vw, 124px); line-height: .92; font-weight: 500; letter-spacing: -.05em; white-space: nowrap; transform: translateY(' + r((1 - late) * 40) + 'px); opacity: ' + r(late) + ';';
      svv['stB' + i] = 'position: absolute; left: 2.8vw; right: 2.8vw; bottom: 3.6vh; display: flex; flex-direction: column; gap: 2.6vh; opacity: ' + r(late) + '; transform: translateY(' + r((1 - late) * 16) + 'px);';
    });
    // Миссия: слова проявляются по прокрутке, как интро на главной
    var mp = this.state.mp || 0, MWN = 8;
    for (var wi = 0; wi < MWN; wi++) svv['mw' + wi] = 'opacity: ' + r(0.16 + 0.84 * clamp(mp * MWN * 1.15 - wi)) + ';';
    svv.mEy = 'opacity: ' + r(clamp(mp * 3)) + ';';
    var mb = clamp((mp - 0.85) / 0.15);
    svv.mBtn = 'opacity: ' + r(mb) + '; transform: translateY(' + r((1 - mb) * 16) + 'px);';
    // FAQ: аккордеон, первый вопрос открыт
    var fq = this.state.fq === undefined ? 0 : this.state.fq, selfQ = this;
    for (var qi = 0; qi < 6; qi++) (function (i) {
      var on = fq === i;
      svv['fqSel' + i] = on ? 'true' : 'false';
      svv['fqPick' + i] = function () { var cur = selfQ.state.fq === undefined ? 0 : selfQ.state.fq; selfQ.setState({ fq: cur === i ? -1 : i }); };
      svv['fqIco' + i] = 'width: 44px; height: 44px; border-radius: 4px; border: 1px solid ' + (on ? '#F4F3EF' : 'rgba(244,243,239,.4)') + '; display: flex; align-items: center; justify-content: center; justify-self: end; transition: border-color .25s;';
      svv['fqIcoS' + i] = 'display: block; transform: rotate(' + (on ? 45 : 0) + 'deg); transition: transform .35s cubic-bezier(.2,.7,0,1);';
      svv['fqWrap' + i] = 'display: grid; grid-template-rows: ' + (on ? '1fr' : '0fr') + '; opacity: ' + (on ? 1 : 0) + '; transition: grid-template-rows .5s cubic-bezier(.2,.7,0,1), opacity .35s;';
    })(qi);
    // Кросс-продажи: карточки проявляются по очереди
    var xp = this.state.xp || 0;
    for (var xi = 0; xi < 5; xi++) { var xe = ease(clamp(xp * 1.6 - xi * 0.14)); svv['xsC' + xi] = ['grid-column: 1 / span 7; grid-row: 1 / span 2;', 'grid-column: 8 / span 5; grid-row: 1;', 'grid-column: 8 / span 5; grid-row: 2;', 'grid-column: 1 / span 7; grid-row: 3;', 'grid-column: 8 / span 5; grid-row: 3;'][xi] + ' opacity: ' + r(xe) + '; transform: translateY(' + r((1 - xe) * 36) + 'px);'; }
    // «О предприятии» — сцена: фото на весь экран сжимается влево, справа выезжают карточки
    var asp = this.state.asp || 0, ae = ease(clamp(asp / 0.32));
    var akA = (this.state.asks || '').split(',').map(Number);
    var ib = 1 - ae; svv.asPanel = 'position: absolute; left: ' + r(4 * ae) + 'vw; top: calc(' + r(84 * ae) + 'px + ' + r(2.4 * ae) + 'vh); bottom: ' + r(3 * ae) + 'vh; width: calc((100% - ' + r(8 * ae) + 'vw) * ' + r(0.5 + 0.5 * ib) + ' - ' + r(8 * ae) + 'px); border-radius: ' + r(16 * ae) + 'px; overflow: hidden; background: #08080A; pointer-events: auto;';
    svv.asFade = 'opacity: ' + r(clamp((ae - 0.25) / 0.6)) + ';';
    var aOn = !!this.state.asOn; svv.asPanel += ' visibility: ' + (aOn ? 'visible' : 'hidden') + ';'; svv.asBg = aOn ? 'background: #0D0D0E;' : '';
    svv.asPhoto = 'background: #08080A url(/assets/metrology_about.webp) ' + r(50 + 38 * ae) + '% 50% / cover no-repeat;';
    svv.asH = 'margin: 0; font-size: ' + r(6.6 - 3.1 * ae) + 'vw; line-height: .96; font-weight: 500; letter-spacing: -.045em; max-width: ' + r(17 + 1 * ae) + 'ch; opacity: ' + r(clamp((ae - 0.35) / 0.55)) + '; transform: translateY(' + r((1 - clamp((ae - 0.35) / 0.55)) * 24) + 'px);';
    svv.asLead = 'margin: 0; font-size: clamp(16px, 1.25vw, 20px); line-height: 1.5; color: rgba(244,243,239,.78); max-width: 44ch; opacity: ' + r(clamp((ae - 0.6) / 0.4)) + '; transform: translateY(' + r((1 - clamp((ae - 0.6) / 0.4)) * 16) + 'px);';
    for (var ak = 0; ak < 3; ak++) { var kq = ease(clamp((asp - 0.36 - ak * 0.16) / 0.16)); svv['asK' + ak] = 'opacity: ' + r(kq) + '; transform: translateY(' + r((1 - kq) * 40) + 'px);'; }
    if (this.state.M) {
      svv.asPanel = 'position: relative; height: 64svh; min-height: 420px; border-radius: 14px; overflow: hidden; background: #08080A;';
      svv.asFade = 'opacity: 1;';
      svv.asPhoto = 'background: #08080A url(/assets/metrology_about.webp) 84% 50% / cover no-repeat;';
      svv.asH = 'margin: 0; font-size: 32px; line-height: 1.04; font-weight: 500; letter-spacing: -.04em;';
      for (var am = 0; am < 3; am++) svv['asK' + am] = '';
      for (var xm = 0; xm < 5; xm++) svv['xsC' + xm] = svv['xsC' + xm].replace(/grid-column:[^;]*; grid-row:[^;]*;/, '');
    }
    svv.abScene = true;
    // Импортозамещение: табло / таблица / карточки
    var imp = this.props.imp || 'Табло на скролле';
    svv.impA = imp === 'Табло на скролле'; svv.impB = imp === 'Таблица замен'; svv.impC = imp === 'Карточки «было → стало»';
    var IN = 5, ipp = this.state.ipp || 0, iAct = Math.min(IN - 1, Math.floor(ipp * IN * 0.999));
    var iLoc = clamp(ipp * IN - iAct);
    svv.ipNum = '0' + (iAct + 1);
    svv.ipRL = 'height: 100%; transform: translateY(' + (-iAct * 100) + '%); transition: transform .7s cubic-bezier(.7,0,.2,1);';
    svv.ipRR = 'height: 100%; transform: translateY(' + (-iAct * 100) + '%); transition: transform .7s cubic-bezier(.7,0,.2,1) .18s;';
    svv.ipArr = 'color: #F19E65; display: flex; transform: translateX(' + r(ease(clamp(iLoc / 0.3)) * 10 - 5) + 'px);';
    var itA = (this.state.itrs || '').split(',').map(Number), icp = this.state.icp || 0;
    for (var ii = 0; ii < IN; ii++) {
      var strike = ii < iAct ? 1 : (ii === iAct ? ease(clamp((iLoc - 0.15) / 0.35)) : 0);
      svv['ipS' + ii] = 'position: absolute; left: -2%; right: -2%; top: 54%; height: 3px; background: #F4F3EF; opacity: .7; transform-origin: left; transform: scaleX(' + r(strike) + ');';
      svv['ipB' + ii] = 'position: absolute; inset: 0; background: #F4F3EF; transform-origin: left; transform: scaleX(' + r(clamp(ipp * IN - ii)) + ');';
      var tq = itA[ii] || 0;
      svv['itS' + ii] = 'position: absolute; left: -2%; right: -2%; top: 54%; height: 2px; background: rgba(244,243,239,.75); transform-origin: left; transform: scaleX(' + r(ease(clamp(tq / 0.5))) + ');';
      svv['itA' + ii] = 'color: #F19E65; display: flex; opacity: ' + r(clamp((tq - 0.35) / 0.3)) + '; transform: translateX(' + r((1 - ease(clamp((tq - 0.35) / 0.4))) * -20) + 'px);';
      svv['itE' + ii] = 'display: flex; flex-direction: column; gap: 6px; opacity: ' + r(clamp((tq - 0.5) / 0.5)) + '; transform: translateY(' + r((1 - ease(clamp((tq - 0.5) / 0.5))) * 16) + 'px);';
      var ce = ease(clamp(icp * 1.6 - ii * 0.15));
      svv['icC' + ii] = 'display: flex; flex-direction: column; border: 1px solid #2C2C2E; border-radius: 12px; background: #121213; overflow: hidden; opacity: ' + r(ce) + '; transform: translateY(' + r((1 - ce) * 30) + 'px);';
    }
    // Первый экран «Кволити+»: этапы сертификации идут вместе с печатью
    var qh = this.state.hp || 0, qShow = clamp((qh - 0.12) / 0.08), qk = clamp((qh - 0.16) / 0.6) * 6, qd = clamp((qh - 0.8) / 0.08);
    svv.qStg = 'position: absolute; left: 4vw; top: 50%; transform: translateY(calc(-50% + ' + r((1 - qShow) * 30) + 'px)); width: min(40vw, 560px); display: flex; flex-direction: column; gap: 0; z-index: 2; opacity: ' + r(qShow) + '; pointer-events: none;';
    for (var qi2 = 0; qi2 < 6; qi2++) {
      var qa = clamp(qk - qi2), qon = qk >= qi2 && qk < qi2 + 1 && qd < 0.5;
      svv['qs' + qi2] = 'display: flex; align-items: baseline; gap: 14px; padding: 1.5vh 0; border-top: 1px solid ' + (qon ? 'rgba(244,243,239,.7)' : 'rgba(244,243,239,.14)') + '; opacity: ' + r((0.28 + 0.72 * qa) * (1 - qd * 0.55)) + '; transition: border-color .3s;';
      svv['qsT' + qi2] = 'font-size: ' + (qon ? 'clamp(26px, 2.4vw, 40px)' : 'clamp(18px, 1.5vw, 24px)') + '; font-weight: 500; letter-spacing: -.02em; transition: font-size .35s cubic-bezier(.2,.7,0,1); color: ' + (qa >= 1 && !qon ? 'rgba(244,243,239,.75)' : '#F4F3EF') + ';';
    }
    svv.qDone = 'display: flex; align-items: center; gap: 18px; margin-top: 3vh; opacity: ' + r(qd) + '; transform: translateY(' + r((1 - qd) * 20) + 'px);';
    // Кейсы: переключение по ячейкам предприятий
    var CS = [
      { name: 'Металлургический комбинат', ind: 'Металлургия · Урал', tag: 'Импортозамещение', title: 'Заменили импортные термопары в сталеплавильной печи',
        task: 'Европейский поставщик прекратил отгрузки, запас термопар для дуговой печи заканчивался. Рабочая температура — до +1700 °C.',
        sol: 'Подобрали отечественный аналог с совместимыми размерами и защитной арматурой — установили без переделки узлов.',
        res: 'Печь работает без простоев, ресурс термопар не ниже импортных.',
        m1: '6 недель', m1t: 'от заявки до поставки', m2: '+1700 °C', m2t: 'рабочая температура' },
      { name: 'Производитель технических газов', ind: 'Химия и газы', tag: 'Индивидуальная разработка', title: 'Спроектировали датчик для жидкого азота',
        task: 'Нужен контроль температуры в криогенной ёмкости при −196 °C. Серийные датчики давали погрешность на низких температурах.',
        sol: 'КБ разработало датчик под криогенную среду, испытания прошли в собственной лаборатории.',
        res: 'Стабильные показания во всём рабочем диапазоне, датчик перешёл в серийную поставку.',
        m1: '±0,5 °C', m1t: 'погрешность при −196 °C', m2: '−196 °C', m2t: 'рабочая температура' },
      { name: 'Машиностроительный завод', ind: 'Машиностроение', tag: 'Метрологическое оборудование', title: 'Перенесли поверку датчиков на площадку заказчика',
        task: '800 датчиков в год приходилось возить на поверку в сторонний центр — линия простаивала.',
        sol: 'Поставили комплект поверочного оборудования: калибратор, термостат, эталонный термометр. Обучили метрологов завода.',
        res: 'Поверка проходит на месте, без вывоза датчиков и простоя линии.',
        m1: '2 дня', m1t: 'вместо 3 недель на поверку', m2: '800', m2t: 'датчиков в год поверяют на месте' }
    ];
    var cs = this.state.cs || 0, selfK = this;
    CS.forEach(function (c, i) {
      var on = cs === i;
      svv['csName' + i] = c.name; svv['csInd' + i] = c.ind; svv['csSel' + i] = on ? 'true' : 'false';
      svv['csPick' + i] = function () { if ((selfK.state.cs || 0) !== i) selfK.setState({ cs: i }); };
      svv['csC' + i] = 'position: relative; min-height: clamp(120px, 15vh, 170px); display: flex; flex-direction: column; justify-content: flex-end; align-items: flex-start; gap: 8px; padding: 22px 70px 22px 24px; border: 0; border-right: 1px solid #2C2C2E; border-bottom: 1px solid #2C2C2E; background: ' + (on ? 'rgba(244,243,239,.06)' : 'transparent') + '; color: #F4F3EF; font-family: inherit; cursor: pointer; opacity: ' + (on ? 1 : 0.6) + '; transition: background .3s, opacity .3s;';
      svv['csQ' + i] = 'position: absolute; right: 14px; top: 14px; width: 26px; height: 26px; border-radius: 3px; display: flex; align-items: center; justify-content: center; transition: background .3s, color .3s; ' + (on ? 'background: #F4F3EF; color: #0D0D0E;' : 'border: 1px solid rgba(244,243,239,.45); color: #F4F3EF;');
      svv['csL' + i] = 'position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; background: #F4F3EF; transform-origin: left; transform: scaleX(' + (on ? 1 : 0) + '); transition: transform .4s cubic-bezier(.2,.7,0,1);';
      svv['csI' + i] = 'opacity: ' + (on ? 1 : 0) + '; transform: scale(' + (on ? 1 : 1.04) + '); transition: opacity .6s ease, transform 1.2s cubic-bezier(.2,.7,0,1);';
    });
    var cc = CS[cs];
    svv.csTag = cc.tag; svv.csIndT = cc.ind; svv.csTitle = cc.title; svv.csTask = cc.task; svv.csSol = cc.sol; svv.csRes = cc.res;
    svv.csM1 = cc.m1; svv.csM1t = cc.m1t; svv.csM2 = cc.m2; svv.csM2t = cc.m2t;
    svv.csBody = 'display: flex; flex-direction: column; gap: 2.6vh;';
    // «Почему выбирают»: варианты
    var why = 'Крупно по одному';
    svv.whyList = why === 'Список на скролле'; svv.whyKin = why === 'Крупно по одному'; svv.whyPain = why === 'Задача → решение'; svv.whyBento = why === 'Бенто со счётчиками'; svv.whyOrig = why === 'Колонки (исходный)';
    var wl = this.state.wl || 0, wAct = Math.min(3, Math.floor(wl * 4 * 0.999 + 0.0001));
    var wk = this.state.wk || 0, kAct = Math.min(4, Math.floor(wk * 5 * 0.999));
    var wrA = (this.state.wrs || '').split(',').map(Number), wb = this.state.wb || 0;
    [0, 1, 2, 3, 4].forEach(function (i) {
      var on = wAct === i;
      svv['wyF' + i] = 'position: absolute; left: 0; bottom: 0; opacity: ' + (on ? 1 : 0) + '; transform: translateY(' + (on ? 0 : (i < wAct ? -24 : 24)) + 'px); transition: opacity .45s ease, transform .6s cubic-bezier(.2,.7,0,1);';
      svv['wyR' + i] = 'display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: 12px; padding: 3.2vh 0; border-top: 1px solid ' + (on ? 'rgba(244,243,239,.7)' : '#2C2C2E') + '; opacity: ' + (on ? 1 : (i < wAct ? 0.35 : 0.22)) + '; transition: opacity .4s, border-color .4s;';
      svv['wyD' + i] = 'display: block; font-size: 17px; line-height: 1.5; color: rgba(244,243,239,.72); max-width: 50ch; max-height: ' + (on ? '90px' : '0') + '; margin-top: ' + (on ? '14px' : '0') + '; overflow: hidden; transition: max-height .5s cubic-bezier(.2,.7,0,1), margin-top .5s;';
      // крупно по одному: локальный прогресс сегмента
      var lp = wk * 5 - i, inn = ease(clamp(lp / 0.28)), outp = i === 4 ? 0 : ease(clamp((lp - 0.78) / 0.22));
      var op = i === 0 ? 1 - outp : inn * (1 - outp);
      svv['wkS' + i] = 'position: absolute; left: 0; right: 0; top: 50%; transform: translateY(calc(-50% + ' + r((1 - inn) * 60 - outp * 60) + 'px)); opacity: ' + r(i === 0 && wk === 0 ? 1 : op) + ';';
      svv['wkB' + i] = 'position: absolute; inset: 0; background: #F4F3EF; transform-origin: left; transform: scaleX(' + r(clamp(lp)) + ');';
      // задача → решение
      var q = wrA[i] || 0, qe = ease(q);
      svv['wpR' + i] = 'display: grid; grid-template-columns: minmax(0, 5fr) 80px minmax(0, 7fr); gap: 0 2vw; align-items: start; padding: 4.4vh 0; border-top: 1px solid #2C2C2E;';
      svv['wpA' + i] = 'color: #F19E65; padding-top: .5em; opacity: ' + r(clamp((q - 0.3) / 0.4)) + '; transform: translateX(' + r((1 - clamp((q - 0.3) / 0.7)) * -24) + 'px);';
      svv['wpS' + i] = 'display: flex; flex-direction: column; gap: 14px; opacity: ' + r(clamp((q - 0.45) / 0.55)) + '; transform: translateY(' + r((1 - ease(clamp((q - 0.45) / 0.55))) * 24) + 'px);';
    });
    svv.wkNum = '0' + (kAct + 1);
    var tl = 'border: 1px solid #2C2C2E; border-radius: 12px; padding: 30px; display: flex; flex-direction: column; justify-content: space-between; gap: 5vh; background: #111112;';
    for (var ti = 0; ti < 5; ti++) { var te = ease(clamp(wb * 1.6 - ti * 0.12)); svv['wbT' + ti] = 'grid-column: ' + ['1 / span 7; min-height: 46vh', '8 / span 5', '1 / span 4', '5 / span 4', '9 / span 4'][ti] + '; ' + tl + ' opacity: ' + r(te) + '; transform: translateY(' + r((1 - te) * 30) + 'px);'; }
    var cnt = ease(clamp((wb - 0.1) / 0.8));
    svv.wbN0 = Math.round(1000 * cnt) + (cnt > 0.999 ? '+' : '');
    svv.wbN1 = Math.round(20 * cnt) + (cnt > 0.999 ? '+' : '');
    // «О предприятии»: фото + список, лента
    var abSel = this.state.abSel, selfA = this, UN = ['01 · Конструкторское бюро', '02 · Лаборатория микроэлектроники', '03 · Гальванический цех', '04 · Поверочная лаборатория'];
    [0, 1, 2, 3].forEach(function (i) {
      var on = abSel === i;
      svv['abF' + i] = 'opacity: ' + (on ? 1 : 0) + '; transform: scale(' + (on ? 1 : 1.04) + '); transition: opacity .6s ease, transform 1.2s cubic-bezier(.2,.7,0,1);';
      svv['abPick' + i] = function () { if (selfA.state.abSel !== i) selfA.setState({ abSel: i }); };
      svv['abR' + i] = 'width: 100%; display: grid; grid-template-columns: 56px minmax(0, 1fr); align-items: start; gap: 12px; padding: 2vh 0; background: transparent; border: 0; border-top: 1px solid ' + (on ? 'rgba(244,243,239,.6)' : '#2C2C2E') + '; color: #F4F3EF; font-family: inherit; text-align: left; cursor: pointer; opacity: ' + (on ? 1 : 0.45) + '; transition: opacity .3s, border-color .3s;';
      svv['abD' + i] = 'font-size: 16px; line-height: 1.45; color: rgba(244,243,239,.7); max-height: ' + (on ? '60px' : '0') + '; overflow: hidden; transition: max-height .45s cubic-bezier(.2,.7,0,1);';
    });
    svv.abCap = UN[abSel] || '';
    var rp = this.state.rp || 0;
    svv.abTrack = 'display: flex; align-items: stretch; gap: 2vw; height: 72vh; padding-left: 4vw; transform: translateX(' + r(-ease(rp) * 130) + 'vw); will-change: transform;';
    svv.svTabs = sv === 'Вкладки'; svv.svAcc = sv === 'Аккордеон'; svv.svCols = sv === 'Три колонки'; svv.svRows = sv === 'Строки (исходный)';
    var ab = this.props.about || 'Мозаика';
    var hp = this.state.hp, m = ease(clamp(hp / 0.22));
    // Время видео (8 с) → температура: иней до 4,5 с (−196…0), чистый металл до 5,7 с (0…+525), свечение до конца (+525…+1700)
    var vt = clamp((hp - 0.2) / 0.72) * 8;
    var T = vt < 4.5 ? -196 + 196 * (1 - Math.pow(1 - vt / 4.5, 2)) : (vt < 5.7 ? 525 * (vt - 4.5) / 1.2 : 525 + 1175 * clamp((vt - 5.7) / 2.3));
    T = Math.round(T);
    var tempTxt = (T > 0 ? '+' : (T < 0 ? '−' : '')) + Math.abs(T);
    var zoneTxt = T < -100 ? 'Криогенные температуры: жидкий азот, криостаты' : (T < 150 ? 'Нормальные и технологические условия' : (T < 525 ? 'Нагрев: металл ещё не светится' : 'Высокие температуры: печи, металлургия, энергетика'));
    function X(t) { return t <= 0 ? 40 + (t + 200) / 200 * 0.22 * 920 : 40 + 0.22 * 920 + t / 2500 * 0.78 * 920; }
    var scW = r(Math.max(0, X(T) - X(-196)));
    var scMk = 'transform: translateX(' + r(X(T)) + 'px);';
    var vWrap = 'position: absolute; left: 0; right: 0; top: 50%; transform: translate(' + r((1 - m) * 17) + 'vw, calc(-50% + ' + r(m * 4) + 'vh)) scale(' + r(0.58 + 0.42 * m) + '); transform-origin: center; -webkit-mask-image: radial-gradient(ellipse 72% 72% at 50% 50%, #000 62%, transparent 100%); mask-image: radial-gradient(ellipse 72% 72% at 50% 50%, #000 62%, transparent 100%);';
    var out = clamp(hp / 0.14);
    var heroTxt = 'position: absolute; left: 4vw; top: 4vh; width: 46vw; display: flex; flex-direction: column; gap: 2.2vh; z-index: 2; opacity: ' + r(1 - out) + '; transform: translateY(' + r(-out * 50) + 'px); pointer-events: ' + (hp < 0.1 ? 'auto' : 'none') + ';';
    var show = clamp((hp - 0.14) / 0.08);
    var rdStyle = 'position: absolute; left: 4vw; top: 4vh; display: flex; flex-direction: column; gap: 10px; z-index: 2; opacity: ' + r(show) + '; transform: translateY(' + r((1 - show) * 30) + 'px); pointer-events: none;';
    var scStyle = 'position: absolute; left: 4vw; right: 4vw; bottom: 3vh; z-index: 2; opacity: ' + r(show) + ';';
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
      resetForm: function () { selfF.setState({ sent: false, agree: false, ferr: {}, dir: null }); }
    };

    // Кейсы РТ-Техпоставки (демо)
    var MK = typeof window !== 'undefined' && window.innerWidth < 768;
    var CS = [
      { name: 'Машиностроительный завод', ind: 'Машиностроение', tag: 'Металлопрокат', title: 'Закрыли дефицит нержавеющего проката под серийный заказ',
        task: 'Для запуска серии нужен нержавеющий прокат редкого сортамента по ГОСТ — у привычных поставщиков позиции нет в наличии.',
        sol: 'Нашли производителя с нужным сортаментом, проверили сертификаты и соответствие ГОСТ, согласовали поэтапную отгрузку.',
        res: 'Металл поступил на площадку до старта серии, производство запустили по графику.',
        m1: 'ГОСТ', m1t: 'соответствие подтверждено', m2: 'в срок', m2t: 'старт серии без сдвига' },
      { name: 'Приборостроительное предприятие', ind: 'Электроника', tag: 'ЭКБ', title: 'Подобрали замену снятым с производства микросхемам',
        task: 'Часть электронной компонентной базы для изделия сняли с производства, а запасов хватало на несколько месяцев.',
        sol: 'Подобрали функциональные аналоги, согласовали их с КБ заказчика и организовали поставку, в том числе через параллельный импорт.',
        res: 'Выпуск изделия продолжился без остановки, номенклатура закрыта на весь год вперёд.',
        m1: 'аналоги', m1t: 'согласованы с КБ заказчика', m2: 'без простоя', m2t: 'выпуск продолжился' },
      { name: 'Металлургический комбинат', ind: 'Металлургия', tag: 'Ферросплавы', title: 'Наладили регулярные поставки ферросплавов',
        task: 'Комбинату нужны стабильные поставки ферросилиция и ферромарганца с подтверждённым химическим составом.',
        sol: 'Сформировали график отгрузок, организовали входной контроль каждой партии и сопровождение документов.',
        res: 'Сырьё поступает по графику, каждая партия сопровождается полным пакетом документов.',
        m1: 'по графику', m1t: 'регулярные отгрузки', m2: '100%', m2t: 'партий с документами' }
    ];
    var cs = this.state.cs || 0, selfK = this;
    CS.forEach(function (c, i) {
      var on = cs === i;
      svv['csName' + i] = c.name; svv['csInd' + i] = c.ind; svv['csSel' + i] = on ? 'true' : 'false';
      svv['csPick' + i] = function () { if ((selfK.state.cs || 0) !== i) selfK.setState({ cs: i }); };
      svv['csC' + i] = 'position: relative; min-height: ' + (MK ? '108px' : 'clamp(120px, 15vh, 170px)') + '; display: flex; flex-direction: column; justify-content: flex-end; align-items: flex-start; gap: 8px; padding: ' + (MK ? '40px 10px 14px 12px' : '22px 70px 22px 24px') + '; border: 0; border-right: 1px solid #2C2C2E; border-bottom: 1px solid #2C2C2E; background: ' + (on ? 'rgba(244,243,239,.06)' : 'transparent') + '; color: #F4F3EF; font-family: inherit; cursor: pointer; opacity: ' + (on ? 1 : .6) + '; transition: background .3s, opacity .3s;';
      svv['csQ' + i] = 'position: absolute; right: 14px; top: 14px; width: 26px; height: 26px; border-radius: 3px; display: flex; align-items: center; justify-content: center; transition: background .3s, color .3s; ' + (on ? 'background: #F4F3EF; color: #0D0D0E;' : 'border: 1px solid rgba(244,243,239,.45); color: #F4F3EF;');
      svv['csL' + i] = 'position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; background: #F4F3EF; transform-origin: left; transform: scaleX(' + (on ? 1 : 0) + '); transition: transform .4s cubic-bezier(.2,.7,0,1);';
      svv['csI' + i] = 'opacity: ' + (on ? 1 : 0) + '; transform: scale(' + (on ? 1 : 1.04) + '); transition: opacity .6s ease, transform 1.2s cubic-bezier(.2,.7,0,1);';
    });
    var cc = CS[cs];
    svv.csTag = cc.tag; svv.csIndT = cc.ind; svv.csTitle = cc.title; svv.csTask = cc.task; svv.csSol = cc.sol; svv.csRes = cc.res;
    svv.csM1 = cc.m1; svv.csM1t = cc.m1t; svv.csM2 = cc.m2; svv.csM2t = cc.m2t;
    svv.csBody = 'display: flex; flex-direction: column; gap: 2.6vh;';
    svv.xsBento = false; svv.xsPhoto = true; svv.xsList = false;
    if (MK) for (var xm2 = 0; xm2 < 5; xm2++) if (svv['xsC' + xm2]) svv['xsC' + xm2] = svv['xsC' + xm2].replace(/grid-column:[^;]*; grid-row:[^;]*;/, '');

    // Модальная форма по клику на карточки направлений
    var MDN = ['Метрологическая экспертиза технической документации', 'Аттестация испытательного оборудования', 'Мониторинг состояния системы обеспечения единства измерений'];
    var selfM = this, md = this.state.md, mdErr = this.state.mdErr || {};
    MDN.forEach(function (n, i) {
      svv['mdOpen' + i] = function () { selfM.setState({ md: i, mdSent: false, mdErr: {} }); };
      svv['mdKey' + i] = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selfM.setState({ md: i, mdSent: false, mdErr: {} }); } };
    });
    if (!this.mdEsc && typeof window !== 'undefined') { this.mdEsc = function (e) { if (e.key === 'Escape' && selfM.state.md != null) selfM.setState({ md: null }); }; window.addEventListener('keydown', this.mdEsc); }
    svv.mdShow = md != null; svv.mdDir = md != null ? MDN[md] : '';
    svv.mdForm = md != null && !this.state.mdSent; svv.mdDone = md != null && !!this.state.mdSent;
    svv.mdClose = function () { selfM.setState({ md: null }); };
    svv.mdErrN = mdErr.n || ''; svv.mdErrP = mdErr.p || ''; svv.mdErrM = mdErr.m || '';
    svv.mdInpN = 'inp' + (mdErr.n ? ' bad' : ''); svv.mdInpP = 'inp' + (mdErr.p ? ' bad' : ''); svv.mdInpM = 'inp' + (mdErr.m ? ' bad' : '');
    svv.mdSubmit = function (e) {
      e.preventDefault(); var f = e.target, er = {};
      if (!(f.mdname.value || '').trim()) er.n = 'Укажите имя';
      if ((f.mdphone.value || '').replace(/\D/g, '').length < 10) er.p = 'Укажите телефон — 10–11 цифр';
      var ml = (f.mdmail.value || '').trim();
      if (ml && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ml)) er.m = 'Проверьте адрес почты';
      if (er.n || er.p || er.m) selfM.setState({ mdErr: er }); else selfM.setState({ mdErr: {}, mdSent: true });
    };

    var exA = this.state.ex || 0, selfE = this;
    for (var ek = 0; ek < 6; ek++) (function (k) {
      svv['exC' + k] = 'exC' + (exA === k ? ' on' : '');
      svv['exHov' + k] = function () { if ((selfE.state.ex || 0) !== k) selfE.setState({ ex: k }); };
    })(ek);
    var selfD = this, dsel = this.state.dir;
    for (var di = 0; di < 5; di++) (function (k) { var on = dsel === k; svv['dirCls' + k] = 'chip' + (on ? ' on' : ''); svv['dirAria' + k] = on ? 'true' : 'false'; svv['dirPick' + k] = function () { selfD.setState({ dir: selfD.state.dir === k ? null : k }); }; })(di);
    var mOpen = !!this.state.M && !!this.state.menu, selfM = this;
    svv.menuOpen = mOpen; svv.menuExp = mOpen ? 'true' : 'false';
    svv.burgPath = mOpen ? 'M5 5l10 10M15 5L5 15' : 'M3 7h14M3 13h14';
    svv.toggleMenu = function () { selfM.setState({ menu: !selfM.state.menu }); };
    svv.closeMenu = function () { selfM.setState({ menu: false }); };
    return Object.assign(formVals, svv, this.svVals(), { ctaA: true, ctaB: false, ctaC: false, abSplit: ab === 'Фото + список', abReel: ab === 'Лента', abBento: ab === 'Мозаика', abChain: ab === 'Цепочка производства', abPhoto: ab === 'Фото-плитки', abList: ab === 'Крупный список', abTiles: ab === 'Плитки (исходный)', vWrap: vWrap, heroTxt: heroTxt, rdStyle: rdStyle, scStyle: scStyle, tempTxt: tempTxt, zoneTxt: zoneTxt, scW: scW, scMk: scMk });
  }
}

export default Component;
