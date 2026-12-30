
class Component extends PageLogic {
  constructor(props) {
    super(props);
    this.state = { agree: false, ferr: {}, sent: false, videoTime: 0, svc: 0, abSel: 0, rp: 0 };
    this.onScroll = this.onScroll.bind(this);
  }
  componentDidMount() {
    this.scene = this.setupScene();
    this.services = document.getElementById('svcStack');
    this.services?.addEventListener('focusin', this.showFocusedService);
    this.faqPanels = document.querySelectorAll('#faq [role="region"]');
    this.selectQuestion(0);
    window.addEventListener('scroll', this.onScroll, { passive: true });
    window.addEventListener('resize', this.onScroll);
    this.onScroll();
  }
  componentWillUnmount() {
    this.scene?.destroy();
    this.services?.removeEventListener('focusin', this.showFocusedService);
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('resize', this.onScroll);
    if (this.raf) cancelAnimationFrame(this.raf);
  }
  showFocusedService({ target, currentTarget: stack }) {
    if (!target.matches('a.glass:focus-visible')) return;
    const pin = stack.firstElementChild;
    const style = getComputedStyle(pin);
    if (style.position !== 'sticky') return;
    const rect = target.getBoundingClientRect();
    const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    if (target.contains(hit) && getComputedStyle(target.closest('article').lastElementChild).opacity === '1') return;
    // При переходе Tab / Shift+Tab показываем полностью раскрытую карточку.
    const index = Array.from(pin.children).indexOf(target.closest('article'));
    const progress = [0.15, 0.61, 0.96][index];
    if (progress == null) return;
    const offset = parseFloat(style.top);
    const travel = stack.offsetHeight - window.innerHeight + offset;
    window.scrollBy({ top: stack.getBoundingClientRect().top - offset + progress * travel, behavior: 'instant' });
  }
  selectQuestion(index) {
    this.faqPanels.forEach((panel, i) => { panel.inert = i !== index; });
    this.setState({ fq: index });
  }
  setupScene() {
    const hero = document.getElementById('hero');
    const video = document.getElementById('etVideo');
    const about = document.getElementById('abSceneSec');
    const copy = hero.querySelector('.et-copy');
    const header = document.querySelector('header');
    const still = matchMedia('(prefers-reduced-motion: reduce), (max-width:767px) and (max-height:550px)');
    const events = new AbortController();
    const { signal } = events;
    let phase = 'idle', frame, timer, lastWheel = -Infinity, touch, run = 0;
    const active = () => phase !== 'idle';
    const ready = () => !still.matches && scrollY <= 1 && !header.querySelector('[aria-expanded="true"]');
    const seek = top => window.scrollTo({top, behavior: 'instant'});

    // В конце закрепления нижняя граница секции совпадает с нижней границей экрана.
    // На телефоне карточки уже раскрыты и идут столбцом под фотографией.
    function destination() {
      const stage = about.firstElementChild;
      const rect = about.getBoundingClientRect();
      return Math.max(0, scrollY + (getComputedStyle(stage).position === 'sticky'
        ? rect.bottom - innerHeight
        : rect.top - header.offsetHeight));
    }
    function stop() {
      run++;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      video.pause();
    }
    const reset = () => {
      stop();
      phase = 'idle';
      copy.inert = false;
      hero.classList.remove('playing', 'exiting');
      if (video.currentTime) video.currentTime = 0;
      this.setState({videoTime: 0});
    };
    function skip() {
      seek(destination());
      reset();
    }
    function back() {
      reset();
      seek(0);
    }
    function finish() {
      if (phase !== 'playing') return;
      stop();
      phase = 'exiting';
      hero.classList.add('exiting');
      const start = performance.now(), from = scrollY, to = destination();
      const duration = to > innerHeight ? 1280 : 620;
      function move(now) {
        const p = Math.max(0, Math.min(1, (now - start) / duration));
        seek(from + (to - from) * p * p * (3 - 2 * p));
        if (p < 1) frame = requestAnimationFrame(move);
        else reset();
      }
      frame = requestAnimationFrame(move);
    }
    const draw = () => {
      const t = video.currentTime;
      // У второй сцены самая длинная подпись.
      const speed = t >= 2.7 && t < 5.1 ? 2.2 : 3.5;
      if (Math.abs(video.playbackRate - speed) > .01) video.playbackRate = speed;
      if (t !== this.state.videoTime) this.setState({videoTime: t});
      frame = requestAnimationFrame(draw);
    };
    function start() {
      if (active()) return;
      if (still.matches) return skip();
      const id = ++run;
      phase = 'playing';
      hero.classList.add('playing');
      copy.inert = true;
      video.muted = true;
      draw();
      timer = setTimeout(finish, 7000);
      video.play().catch(() => { if (id === run) finish(); });
    }
    video.addEventListener('ended', finish, {signal});
    video.addEventListener('error', finish, {signal});
    // Инерция трекпада после первого жеста не должна пропускать видео.
    window.addEventListener('wheel', e => {
      if (e.defaultPrevented || !e.cancelable || e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (!active() && (e.deltaY < 0 || !hero.contains(e.target) || !ready())) return;
      e.preventDefault();
      const now = performance.now(), fresh = now - lastWheel > 175;
      lastWheel = now;
      if (e.deltaY < 0) back();
      else if (!active()) start();
      else if (fresh) skip();
    }, {passive: false, signal});
    window.addEventListener('touchstart', e => {
      touch = e.touches.length === 1 && (active() || (hero.contains(e.target) && ready()))
        ? {x: e.touches[0].clientX, y: e.touches[0].clientY, used: false} : null;
    }, {passive: true, signal});
    window.addEventListener('touchmove', e => {
      if (!touch || e.touches.length !== 1 || !e.cancelable) return;
      const dy = touch.y - e.touches[0].clientY, dx = touch.x - e.touches[0].clientX;
      if (!touch.used && (Math.abs(dx) > Math.abs(dy) || (!active() && dy < 0))) return;
      e.preventDefault();
      if (touch.used || Math.abs(dy) < 6) return;
      touch.used = true;
      if (dy < 0) back();
      else if (active()) skip();
      else start();
    }, {passive: false, signal});
    window.addEventListener('keydown', e => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.target.closest('input,textarea,select,button,[contenteditable]')) return;
      if (active() && ['Escape','Home','ArrowUp','PageUp'].includes(e.key)) {
        e.preventDefault();
        back();
      } else if (['ArrowDown','PageDown',' '].includes(e.key) && !e.shiftKey && (active() || ready())) {
        e.preventDefault();
        if (!e.repeat) active() ? skip() : start();
      } else if (active()) reset();
    }, {signal});
    window.addEventListener('scroll', () => {
      if (phase === 'playing' && scrollY > 2) reset();
    }, {passive: true, signal});
    window.addEventListener('resize', () => { if (phase === 'exiting') skip(); }, {signal});
    document.addEventListener('visibilitychange', () => { if (document.hidden && active()) reset(); }, {signal});
    document.addEventListener('click', e => { if (active() && !hero.contains(e.target)) reset(); }, {signal});
    still.addEventListener('change', reset, {signal});
    return {start, skip, reset, get active() { return active(); },
      destroy() { events.abort(); reset(); }};
  }
  onScroll() {
    if (this.raf) return;
    var self = this;
    this.raf = requestAnimationFrame(function () {
      self.raf = 0;
      var el = document.getElementById('hero'), h = window.innerHeight || 900;
      var MM = window.innerWidth < 768, HH = MM ? 64 : 84;
      if (MM !== !!self.state.M) { self.setState({ M: MM, menu: MM ? self.state.menu : false }); self.onScroll(); return; }
      if (!el) return;
      var st = document.getElementById('svcStack'), sp = 0;
      if (st) { var rs = st.getBoundingClientRect(); sp = Math.max(0, Math.min(1, (HH - rs.top) / Math.max(1, rs.height - h + HH))); }
      var rl = document.getElementById('abReelSec'), rp = 0;
      if (rl) { var rr = rl.getBoundingClientRect(); rp = Math.max(0, Math.min(1, (HH - rr.top) / Math.max(1, rr.height - h + HH))); }
      if (Math.abs(rp - (self.state.rp || 0)) > 0.001) self.setState({ rp: rp });
      function pin(id) { var e = document.getElementById(id); if (!e) return 0; var q = e.getBoundingClientRect(); return Math.max(0, Math.min(1, (HH - q.top) / Math.max(1, q.height - h + HH))); }
      var wl = pin('whyPin'), wk = pin('whyKinPin'), wr = [], wb = 0;
      document.querySelectorAll('.whyRow').forEach(function (e) { var q = e.getBoundingClientRect(); wr.push(Math.round(Math.max(0, Math.min(1, (h * 0.9 - q.top) / (h * 0.3))) * 1000) / 1000); });
      var bg = document.getElementById('whyBentoGrid'); if (bg) { var qb = bg.getBoundingClientRect(); wb = Math.max(0, Math.min(1, (h * 0.95 - qb.top) / (h * 0.7))); }
      var wrs = wr.join(',');
      if (Math.abs(wl - (self.state.wl || 0)) > 0.001 || Math.abs(wk - (self.state.wk || 0)) > 0.001 || Math.abs(wb - (self.state.wb || 0)) > 0.002 || wrs !== (self.state.wrs || '')) self.setState({ wl: wl, wk: wk, wb: wb, wrs: wrs });
      var asS = document.getElementById('abSceneSec'), asp = 0;
      if (asS) { var qa = asS.getBoundingClientRect(); asp = Math.max(0, Math.min(1, (HH - qa.top) / Math.max(1, qa.height - h + HH))); }
      if (Math.abs(asp - (self.state.asp || 0)) > 0.001) self.setState({ asp: asp });
      var ipp = 0, ipE = document.getElementById('impPin'); if (ipE) { var qi = ipE.getBoundingClientRect(); ipp = Math.max(0, Math.min(1, (HH - qi.top) / Math.max(1, qi.height - h + HH))); }
      var itr = []; document.querySelectorAll('.impRow').forEach(function (e) { var q = e.getBoundingClientRect(); itr.push(Math.round(Math.max(0, Math.min(1, (h * 0.92 - q.top) / (h * 0.3))) * 1000) / 1000); });
      var icp = 0, icE = document.getElementById('impCards'); if (icE) { var qc = icE.getBoundingClientRect(); icp = Math.max(0, Math.min(1, (h * 0.95 - qc.top) / (h * 0.6))); }
      var itrs = itr.join(',');
      if (Math.abs(ipp - (self.state.ipp || 0)) > 0.001 || itrs !== (self.state.itrs || '') || Math.abs(icp - (self.state.icp || 0)) > 0.002) self.setState({ ipp: ipp, itrs: itrs, icp: icp });
      var mi = document.getElementById('mission'), mp = 0;
      if (mi) { var rm = mi.getBoundingClientRect(); mp = Math.max(0, Math.min(1, (h * 0.92 - rm.top) / (h * 0.62))); }
      if (Math.abs(sp - (self.state.sp || 0)) > 0.0005 || Math.abs(mp - (self.state.mp || 0)) > 0.002) self.setState({ sp: sp, mp: mp });
    });
  }
  renderVals() {
    function clamp(x) { return Math.max(0, Math.min(1, x)); }
    function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function r(n) { return Math.round(n * 1000) / 1000; }

    // «Три направления работы»: вкладки / аккордеон
    var sv = this.props.services || 'Карточка на экран', svc = this.state.svc, selfS = this, svv = {};
    // Телефон (< 768px): отдельные стили сцен, меню-бургер
    var M = typeof window !== 'undefined' && window.innerWidth < 768;
    svv.isM = M; svv.isD = !M;
    var mOpen = M && !!this.state.menu;
    svv.menuOpen = mOpen; svv.menuExp = mOpen ? 'true' : 'false';
    svv.burgPath = mOpen ? 'M5 5l10 10M15 5L5 15' : 'M3 7h14M3 13h14';
    svv.toggleMenu = function () { selfS.setState({ menu: !selfS.state.menu }); };
    svv.closeMenu = function () { selfS.setState({ menu: false }); };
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

    svv.svStack = sv === 'Карточка на экран'; svv.svHead = !svv.svStack;
    svv.svSecStyle = svv.svStack ? 'padding: 10vh 0 0;' : 'padding: 14vh 4vw 0;';
    var sp = this.state.sp || 0, starts = [-1, 0.3, 0.64];
    [0, 1, 2].forEach(function (i) {
      var e = i === 0 ? 1 : ease(clamp((sp - starts[i]) / 0.24));
      var nx = i < 2 ? ease(clamp((sp - starts[i + 1]) / 0.24)) : 0;
      var late = i === 0 ? 1 : ease(clamp((sp - starts[i] - 0.1) / 0.2));
      svv['stL' + i] = 'position: absolute; left: 4vw; right: 4vw; top: 2vh; bottom: 3vh; border-radius: 16px; overflow: hidden; background: #141415; z-index: ' + (i + 1) + '; clip-path: inset(' + r((1 - e) * 100) + '% 0 0 0 round 16px); filter: brightness(' + r(1 - nx * 0.55) + ');';
      svv['stM' + i] = 'transform: scale(' + r(1.14 - 0.14 * e) + ');';
      svv['stT' + i] = 'margin: 0; font-size: clamp(52px, 6.4vw, 124px); line-height: .92; font-weight: 500; letter-spacing: -.05em; white-space: nowrap; transform: translateY(' + r((1 - late) * 40) + 'px); opacity: ' + r(late) + ';';
      svv['stB' + i] = 'position: absolute; left: 2.8vw; right: 2.8vw; bottom: 3.6vh; display: flex; flex-direction: column; gap: 2.6vh; opacity: ' + r(late) + '; transform: translateY(' + r((1 - late) * 16) + 'px);';
    });
    if (M) [0, 1, 2].forEach(function (i) {
      svv['stL' + i] = svv['stL' + i].replace('left: 4vw; right: 4vw; top: 2vh; bottom: 3vh;', 'left: 12px; right: 12px; top: 10px; bottom: 14px;');
      svv['stB' + i] = svv['stB' + i].replace('left: 2.8vw; right: 2.8vw; bottom: 3.6vh;', 'left: 18px; right: 18px; bottom: 20px;').replace('gap: 2.6vh;', 'gap: 16px;');
      svv['stT' + i] = svv['stT' + i].replace('clamp(52px, 6.4vw, 124px)', '46px');
    });
    // Миссия: слова проявляются по прокрутке, как интро на главной
    var mp = this.state.mp || 0, MWN = 8;
    for (var wi = 0; wi < MWN; wi++) svv['mw' + wi] = 'opacity: ' + r(0.16 + 0.84 * clamp(mp * MWN * 1.15 - wi)) + ';';
    svv.mEy = 'opacity: ' + r(clamp(mp * 3)) + ';';
    var mb = clamp((mp - 0.85) / 0.15);
    svv.mBtn = 'opacity: ' + r(mb) + '; transform: translateY(' + r((1 - mb) * 16) + 'px);';
    // FAQ: аккордеон, первый вопрос открыт
    var fq = this.state.fq ?? 0, selfQ = this;
    for (var qi = 0; qi < 5; qi++) (function (i) {
      var on = fq === i;
      svv['fqSel' + i] = on ? 'true' : 'false';
      svv['fqPick' + i] = function () { selfQ.selectQuestion(selfQ.state.fq === i ? -1 : i); };
      svv['fqIco' + i] = 'width: 44px; height: 44px; border-radius: 4px; border: 1px solid ' + (on ? '#F4F3EF' : 'rgba(244,243,239,.4)') + '; display: flex; align-items: center; justify-content: center; justify-self: end; transition: border-color .25s;';
      svv['fqIcoS' + i] = 'display: block; transform: rotate(' + (on ? 45 : 0) + 'deg); transition: transform .35s cubic-bezier(.2,.7,0,1);';
      svv['fqWrap' + i] = 'display: grid; grid-template-rows: ' + (on ? '1fr' : '0fr') + '; opacity: ' + (on ? 1 : 0) + '; transition: grid-template-rows .5s cubic-bezier(.2,.7,0,1), opacity .35s;';
    })(qi);
    // «О предприятии» — сцена: фото на весь экран сжимается влево, справа выезжают карточки
    var asp = this.state.asp || 0, ae = ease(clamp(asp / 0.32));
    var akA = (this.state.asks || '').split(',').map(Number);
    svv.asPanel = 'position: absolute; left: 0; top: 2.4vh; bottom: 3vh; width: calc(' + r(50 + 50 * (1 - ae)) + '% - ' + r(8 * ae) + 'px); border-radius: ' + r(6 + 10 * ae) + 'px; overflow: hidden; background: #141415; pointer-events: auto;';
    svv.asPhoto = 'transform: scale(' + r(1.08 - 0.08 * ae) + '); transform-origin: 50% 50%;';
    svv.asH = 'margin: 0; font-size: ' + r(6.6 - 3.1 * ae) + 'vw; line-height: .96; font-weight: 500; letter-spacing: -.045em; max-width: ' + r(17 + 1 * ae) + 'ch;';
    svv.asLead = 'margin: 0; font-size: clamp(16px, 1.25vw, 20px); line-height: 1.5; color: rgba(244,243,239,.78); max-width: 44ch; opacity: ' + r(clamp((ae - 0.6) / 0.4)) + '; transform: translateY(' + r((1 - clamp((ae - 0.6) / 0.4)) * 16) + 'px);';
    for (var ak = 0; ak < 3; ak++) { var kq = ease(clamp((asp - 0.36 - ak * 0.16) / 0.16)); svv['asK' + ak] = 'opacity: ' + r(kq) + '; transform: translateY(' + r((1 - kq) * 40) + 'px);'; }
    if (M) {
      svv.asPanel = 'position: relative; height: 64svh; min-height: 420px; border-radius: 14px; overflow: hidden; background: #141415;';
      svv.asPhoto = '';
      svv.asH = 'margin: 0; font-size: 32px; line-height: 1; font-weight: 500; letter-spacing: -.04em;';
      for (var am = 0; am < 3; am++) svv['asK' + am] = '';
    }
    svv.abScene = (this.props.about || '') === 'Сцена: фото → карточки';
    // Импортозамещение: табло / таблица / карточки
    var imp = this.props.imp || 'Табло на скролле';
    svv.impA = imp === 'Табло на скролле'; svv.impB = imp === 'Таблица замен'; svv.impC = imp === 'Карточки «было → стало»';
    var IN = 3, ipp = this.state.ipp || 0, iAct = Math.min(IN - 1, Math.floor(ipp * IN * 0.999));
    var iLoc = clamp(ipp * IN - iAct);
    svv.ipNum = '0' + (iAct + 1);
    svv.ipRL = 'height: 100%; transform: translateY(' + (-iAct * 100) + '%); transition: transform .7s cubic-bezier(.7,0,.2,1);';
    svv.ipRR = 'height: 100%; transform: translateY(' + (-iAct * 100) + '%); transition: transform .7s cubic-bezier(.7,0,.2,1) .18s;';
    svv.ipArr = 'color: #F19E65; display: flex; transform: translateX(' + r(ease(clamp(iLoc / 0.3)) * 10 - 5) + 'px);';
    svv.impD = imp === 'Табло-перевёртыш'; svv.impE = imp === 'Сканер замены';
    var RP = [['WIKA', 'TC84', 'ТПП 2101', 'Преобразователь термоэлектрический платинородий-платиновый'], ['JUMO', '901110/20-1046', 'ТПР 2.821.005', 'Преобразователь термоэлектрический'], ['JUMO', '902004/10', 'ТСП 9307', 'Термопреобразователь сопротивления платиновый']];
    var FCS = 'ABCDEFGHKMNPRSTVWXYZ0123456789АБВГДЖКЛМПРСТФХ/-';
    function flip(from, to, t, n) {
      var out = [], L = Math.max(from.length, to.length, n);
      for (var j = 0; j < L; j++) {
        var f = from[j] || ' ', g = to[j] || ' ', st = 0.12 + (j / L) * 0.5, en = st + 0.16, ch, ph = 0;
        if (t < st) ch = f; else if (t > en) { ch = g; ph = 2; } else { ph = 1; ch = (f === ' ' && g === ' ') ? ' ' : FCS[Math.floor((t * 97 + j * 13) * 3.7) % FCS.length]; }
        out.push({ ch: ch, ph: ph });
      }
      return out;
    }
    var rpI = RP[iAct];
    var tFlip = clamp((iLoc - 0.25) / 0.55);
    var brandTo = 'ЭТАЛОН', modelTo = rpI[2];
    var bArr = flip(rpI[0], brandTo, tFlip, 9), mArr = flip(rpI[1], modelTo, tFlip, 12);
    var fTile = function (c, big) {
      var col = c.ph === 2 ? (big ? '#F19E65' : '#F4F3EF') : (c.ph === 1 ? '#FFD190' : 'rgba(244,243,239,.45)');
      return { ch: c.ch === ' ' ? ' ' : c.ch, st: 'display: inline-flex; align-items: center; justify-content: center; width: ' + (big ? 'clamp(40px, 5.6vw, 100px)' : 'clamp(28px, 3.4vw, 60px)') + '; height: ' + (big ? 'clamp(58px, 8vw, 144px)' : 'clamp(40px, 4.8vw, 86px)') + '; border-radius: 6px; background: linear-gradient(180deg, #1B1B1D 0%, #1B1B1D 49.4%, #0A0A0B 49.5%, #0A0A0B 50.5%, #161618 50.6%, #161618 100%); box-shadow: inset 0 0 0 1px #2A2A2D; font-size: ' + (big ? 'clamp(36px, 5vw, 92px)' : 'clamp(22px, 2.7vw, 48px)') + '; font-weight: 500; color: ' + col + '; font-variant-numeric: tabular-nums; transform: scaleY(' + (c.ph === 1 ? 0.82 : 1) + '); transition: color .2s;' };
    };
    svv.flB = bArr.map(function (c) { return fTile(c, false); });
    svv.flM = mArr.map(function (c) { return fTile(c, true); });
    var fDone = tFlip >= 0.999;
    svv.flTagT = fDone ? 'Стало · НПП «Эталон»' : 'Было · импортная модель';
    svv.flTag = 'font-size: 15px; color: ' + (fDone ? '#F19E65' : 'rgba(244,243,239,.6)') + '; white-space: nowrap;';
    svv.flType = rpI[3];
    // сканер: своя схема и характеристики для каждой замены
    var swI = clamp((iLoc - 0.15) / 0.55);
    var SPEC = [
      [['Диапазон, °C', '0…+1400', '0…+1450', 1], ['Защита от пыли и воды', 'IP66', 'IP66', 0], ['Взрывозащита', '1Ex e IIC T5 Gb X', '0Ex ia IIC T5 Ga X', 1]],
      [['Диапазон, °C', '+600…+1600', '+600…+1600', 0], ['Термоэлектроды', 'Pt30Rh-Pt6Rh', 'ПР-30 / ПР-6, Ø 0,5', 0], ['Защитная арматура', 'керамика C 799 (KER 710)', 'газонепроницаемая высокоплотная керамика', 0]],
      [['Диапазон, °C', '−50…+300', '−196…+500', 1], ['Класс допуска', 'B (A — опция)', 'A, B', 0], ['НСХ', 'Pt100', '100П', 0], ['Защитная арматура', 'сталь 1.4301', 'сталь 12Х18Н10Т', 0]]
    ];
    svv.scRows = SPEC[iAct].map(function (q, j) {
      var rv = clamp((swI - 0.1 - j * 0.16) / 0.14), better = q[3] === 1;
      return { p: q[0], a: q[1], b: q[2], badge: better ? '↑' : '', bs: 'font-weight: 500; color: ' + (better ? '#FFD190' : '#F4F3EF') + ';',
        st: 'display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr) minmax(0, 1fr) 20px; gap: 16px; align-items: center; padding: ' + (M ? '9px 0' : '1.6vh 0') + '; border-top: 1px solid #2C2C2E; font-size: ' + (M ? '13px' : 'clamp(14px, 1.05vw, 17px)') + '; opacity: ' + r(0.25 + 0.75 * rv) + ';',
        bst: 'font-size: 18px; font-weight: 500; color: #F19E65; justify-self: end; opacity: ' + r(rv) + '; transform: translateY(' + r((1 - rv) * 6) + 'px);' };
    });
    for (var di = 0; di < 3; di++) svv['scD' + di] = di === iAct ? '' : 'display: none;';
    svv.scBrand = rpI[0] === 'WIKA' ? 'WIKA · модель' : 'JUMO · модель';
    svv.scFrom = rpI[1]; svv.scTo = rpI[2]; svv.scType = 'НПП «Эталон»'; svv.scDesc = rpI[3];
    svv.scWp = r(swI * 960);
    svv.scLine = 'transform: translateX(' + r(swI * 960) + 'px); opacity: ' + r(swI > 0.001 && swI < 0.999 ? 1 : 0) + ';';
    svv.scStrike = 'position: absolute; left: -2%; right: -2%; top: 54%; height: 3px; background: #F4F3EF; opacity: .7; transform-origin: left; transform: scaleX(' + r(clamp(swI / 0.5)) + ');';
    var twI = clamp((swI - 0.5) / 0.35);
    if (M) svv.scType = 'НПП «Эталон»';
    svv.scToW = 'display: flex; flex-direction: column; gap: ' + (M ? '4px; align-items: flex-start; text-align: left;' : '6px; align-items: flex-end; text-align: right;') + ' opacity: ' + r(twI) + '; transform: translateY(' + r((1 - twI) * 16) + 'px);';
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
    // Кейсы: переключение по ячейкам предприятий
    var CS = [
      { name: 'Химическое предприятие', ind: 'Нефтехимия', tag: 'Импортозамещение', title: 'Заменили импортные датчики в реакторе',
        task: 'Измерять температуру в реакторе, где из метана получают метанол.',
        sol: 'Разработали и испытали термоэлектрический преобразователь. Получили сертификаты на вид взрывозащиты.',
        res: 'Запустили в производство ТПП 2101 с диапазоном 0…⁠+1450 °C.',
        m1: 'ТПП 2101', m1t: 'внесён в Госреестр СИ', m2: '+1450 °C', m2t: 'рабочая температура' },
      { name: 'Судостроительный завод', ind: 'Судостроение', tag: 'Импортозамещение', title: 'Разработали датчики для морских судов',
        task: 'Изготовить аналоги импортных датчиков по ТЗ завода.',
        sol: 'Вода и воздух (включая воздух газотурбины) — −50…⁠+180 °C\nМасло на выходе из турбины — −60…⁠+200 °C\nВыхлопные газы — −40…⁠+800 °C',
        res: 'Показания стабильны во всём диапазоне. Начали серийные поставки.',
        m1: '3 типа', m1t: 'датчиков в линейке', m2: '+800 °C', m2t: 'рабочая температура' },
      { name: 'Хлебопекарное производство', ind: 'Пищевая отрасль', tag: 'Индивидуальная разработка', title: 'Разработали датчик для лабораторной тестомесильной машины',
        task: 'Контролировать температуру теста в диапазоне +4…⁠+90 °C.',
        sol: 'Спроектировали датчик в форме скобы с чувствительным элементом в центре. Испытали его у заказчика.',
        res: 'При замесе датчик даёт стабильные показания во всём диапазоне.',
        m1: 'с нуля', m1t: 'конструкция по ТЗ заказчика', m2: '+90 °C', m2t: 'рабочая температура' }
    ];
    var cs = this.state.cs || 0, selfK = this;
    CS.forEach(function (c, i) {
      var on = cs === i;
      svv['csName' + i] = c.name; svv['csInd' + i] = c.ind; svv['csSel' + i] = on ? 'true' : 'false';
      svv['csPick' + i] = function () { if ((selfK.state.cs || 0) !== i) selfK.setState({ cs: i }); };
      svv['csHidden' + i] = String(!on);
    });
    var cc = CS[cs];
    svv.csTag = cc.tag; svv.csIndT = cc.ind; svv.csTitle = cc.title; svv.csTask = cc.task; svv.csSol = cc.sol; svv.csRes = cc.res;
    svv.csM1 = cc.m1; svv.csM1t = cc.m1t; svv.csM2 = cc.m2; svv.csM2t = cc.m2t;
    // «Почему выбирают»: варианты
    var why = this.props.why || 'Список на скролле';
    svv.whyList = why === 'Список на скролле'; svv.whyKin = why === 'Крупно по одному'; svv.whyPain = why === 'Задача → решение'; svv.whyBento = why === 'Бенто со счётчиками'; svv.whyOrig = why === 'Колонки (исходный)';
    var wl = this.state.wl || 0, wAct = Math.min(3, Math.floor(wl * 4 * 0.999 + 0.0001));
    var wk = this.state.wk || 0, kAct = Math.min(2, Math.floor(wk * 3 * 0.999));
    var wrA = (this.state.wrs || '').split(',').map(Number), wb = this.state.wb || 0;
    [0, 1, 2, 3].forEach(function (i) {
      var on = wAct === i;
      svv['wyF' + i] = 'position: absolute; left: 0; bottom: 0; opacity: ' + (on ? 1 : 0) + '; transform: translateY(' + (on ? 0 : (i < wAct ? -24 : 24)) + 'px); transition: opacity .45s ease, transform .6s cubic-bezier(.2,.7,0,1);';
      svv['wyR' + i] = 'display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: 12px; padding: 3.2vh 0; border-top: 1px solid ' + (on ? 'rgba(244,243,239,.7)' : '#2C2C2E') + '; opacity: ' + (on ? 1 : (i < wAct ? 0.35 : 0.22)) + '; transition: opacity .4s, border-color .4s;';
      svv['wyD' + i] = 'display: block; font-size: 17px; line-height: 1.5; color: rgba(244,243,239,.72); max-width: 50ch; max-height: ' + (on ? '90px' : '0') + '; margin-top: ' + (on ? '14px' : '0') + '; overflow: hidden; transition: max-height .5s cubic-bezier(.2,.7,0,1), margin-top .5s;';
      // крупно по одному: локальный прогресс сегмента
      var lp = wk * 3 - i, inn = ease(clamp(lp / 0.28)), outp = i === 2 ? 0 : ease(clamp((lp - 0.78) / 0.22));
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
    // Таймкоды исходного ролика синхронизируют шкалу и подписи при любой скорости.
    var vt = this.state.videoTime;
    var KP = [[0, -196], [2.4, -196], [3.0, -40], [4.8, -40], [5.4, 90], [7.2, 90], [7.8, 500], [9.6, 500], [10.2, 1500], [12.0, 1500], [12.6, 1700], [15.6, 1700]];
    var T = -196;
    for (var ki = 1; ki < KP.length; ki++) { if (vt <= KP[ki][0]) { var k0 = KP[ki - 1], k1 = KP[ki], kf = (vt - k0[0]) / Math.max(0.001, k1[0] - k0[0]); T = k0[1] + (k1[1] - k0[1]) * ease(clamp(kf)); break; } T = KP[ki][1]; }
    T = Math.round(T);
    var tempTxt = (T > 0 ? '+' : (T < 0 ? '−' : '')) + Math.abs(T);
    var ZN = ['Криогеника: ёмкости с жидким азотом', 'Северные газовые промыслы, задвижки на морозе', 'Тепловые пункты и теплосети', 'НПЗ и ТЭС', 'Металлургия: разливка стали', 'Поверка на излучателе АЧТ'];
    var zi = vt < 2.7 ? 0 : vt < 5.1 ? 1 : vt < 7.5 ? 2 : vt < 9.9 ? 3 : vt < 12.3 ? 4 : 5;
    var zoneTxt = ZN[zi];
    svv.rangeW = T >= 1700 ? 'до' : 'от';
    var acht = clamp((vt - 12.4) / 0.5);
    svv.achtOn = 'opacity: ' + r(acht) + ';';
    function X(t) { return t <= 0 ? 40 + (t + 200) / 200 * 0.22 * 920 : 40 + 0.22 * 920 + t / 2500 * 0.78 * 920; }
    var scW = r(Math.max(0, X(T) - X(-196)));
    var scMk = 'transform: translateX(' + r(X(T)) + 'px);';
    var vWrap = 'position: absolute; inset: 0;';
    var heroTxt = 'display: flex; flex-direction: column; gap: var(--hero-copy-gap); z-index: 2;';
    svv.mGrad = 'position: absolute; inset: 0; z-index: 1; pointer-events: none; background: linear-gradient(180deg, rgba(0,0,0,.35) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,.25) 45%, rgba(0,0,0,.86) 78%, #000 100%);';
    var rdStyle = 'position: absolute; left: ' + (M ? '16px; top: 20px;' : '4vw; top: 4vh;') + ' display: flex; flex-direction: column; gap: 10px; z-index: 2; pointer-events: none;';
    var scStyle = 'position: absolute; left: ' + (M ? '16px; right: 16px; bottom: 22px;' : '4vw; right: 4vw; bottom: 3vh;') + ' z-index: 2;';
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
    return Object.assign(formVals, svv, { ctaA: true, ctaB: false, ctaC: false, abSplit: ab === 'Фото + список', abReel: ab === 'Лента', abBento: ab === 'Мозаика', abChain: ab === 'Цепочка производства', abPhoto: ab === 'Фото-плитки', abList: ab === 'Крупный список', abTiles: ab === 'Плитки (исходный)', vWrap: vWrap, heroTxt: heroTxt, rdStyle: rdStyle, scStyle: scStyle, tempTxt: tempTxt, zoneTxt: zoneTxt, scW: scW, scMk: scMk });
  }
}

export default Component;
