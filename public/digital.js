
class Component extends PageLogic {
  constructor(props) {
    super(props);
    this.state = { agree: false, ferr: {}, sent: false, hp: 0, svc: 0, abSel: 0, rp: 0 };
    this.onScroll = this.onScroll.bind(this);
  }
  componentDidMount() {
    window.addEventListener('scroll', this.onScroll, { passive: true });
    this.initDialogs();
    const preview = new URLSearchParams(location.search).get('benefits');
    const benefits = preview === 'orbit' || preview === 'bento' ? preview : 'arc';
    this.frScatter = 0;
    this.frUpdate = () => {};
    import('/digital-benefits.js').then(({mountBenefits}) => {
      this.stopBenefits = mountBenefits(this, benefits);
      this.onScroll();
    }).catch(error => { console.warn(error); this.frInit(); });
    this.fxInit();
    this.bnInit();
    this.stopContactLines = this.initContactLines();
    this.stopDirectionVideos = this.initDirectionVideos();
    this.stopDirectionEntrance = this.initDirectionEntrance();
    this.stopFooterEntrance = this.initFooterEntrance();
    import('/digital-rollout.js').then(({mountRollout}) => {
      this.stopRollout = mountRollout(document.querySelector('#imp'), this);
      this.onScroll();
    }).catch(() => this.impInit());
    this.hxInit();
    this.hxDragInit();
    import('/terminal-products.js').then(({ mountProducts }) => {
      this.stopProducts = mountProducts(this);
    });
    window.addEventListener('resize', this.onScroll);
    this.rmInit();
    this.autoInit();
    this.onScroll();
  }
  // Первый проход вниз: один жест доводит переход до следующего экрана.
  autoInit() {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const events = new AbortController(), { signal } = events;
    const passive = { signal, passive: true };
    const ids = ['hero','advantages','services','imp','company','cases','faq','contact','xsell'];
    const blocks = ids.map(id => document.getElementById(id));
    const footer = document.querySelector('footer');
    if (!footer || blocks.some(el => !el)) return;
    const products = document.getElementById('services'), scene = document.getElementById('abSceneSec');
    const nodes = [...blocks,footer];
    const durations = [0,2150,1570,1850,1650,1920,2040,1860,1540];
    const ease = t => (1-Math.cos(Math.PI*t))/2;
    const go = top => window.scrollTo({top,behavior:'instant'});
    let first = 0, frame = 0, touch, lastWheel = -Infinity, inertia = false;
    const cancel = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      inertia = false;
    };
    this.onAutoStop = cancel;
    function unavailable(e) {
      return reduced.matches || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey ||
        e.target.closest?.('textarea,select,[contenteditable=true],dialog') ||
        document.querySelector('dialog[open],#site-menu:not([hidden])');
    }

    // Начало четвёртого экрана во время полёта частиц сдвинуто через CSS.
    // Нижний край каталога при этом остаётся на месте.
    function stops() {
      const y = scrollY, h = innerHeight;
      return nodes.map((el,i) => {
        if (!i) return 0;
        if (el === footer) return Math.min(document.documentElement.scrollHeight-h,
          Math.round(y+footer.getBoundingClientRect().top-(innerWidth<768?64:84)));
        if (ids[i]==='imp') return Math.ceil(y+products.getBoundingClientRect().bottom);
        const margin = parseFloat(getComputedStyle(el).scrollMarginTop)||0;
        return Math.ceil(y+el.getBoundingClientRect().top-margin);
      });
    }
    function current(positions) {
      return positions.findLastIndex(top => top<=scrollY+5);
    }
    // Длинные списки и раскрытые ответы прокручиваются свободно до последней части.
    function canLeave(i,h) {
      const block = blocks[i];
      const content = {
        imp:'.roll-steps',company:'.coCard',cases:'.bnGrid',
        faq:':scope > div',contact:'form',xsell:':scope > div:last-child'
      }[ids[i]];
      if (!content) return true;
      const bottom = (block.querySelector(content)||block).getBoundingClientRect().bottom;
      return bottom <= h*(innerWidth<1101 ? 1.06 : 1.27);
    }
    const run = () => {
      if (first>=blocks.length) return false;
      const positions = stops(), i = current(positions);
      first = Math.max(first,i);
      if (i<first || i<0 || i>=blocks.length) return false;
      const h = innerHeight, y = scrollY, end = positions[i+1];
      if (i===0 && (this.heroCompact || y>40)) return false;
      if (i>0 && h<=590) return false; // При такой высоте каталог показан статичной сеткой.
      if (end-y<8 || !canLeave(i,h)) return false;
      const start = performance.now();
      let from = y;
      // Пропускаем неподвижную часть закреплённого полукруга.
      if (ids[i]==='advantages' && getComputedStyle(scene.querySelector('.frPin')).position==='sticky') {
        from = Math.max(y,y+scene.getBoundingClientRect().bottom-h);
      }
      // До конца ряда листаем только продукты. На последней группе следующий
      // жест запускает сборку линии внедрения, в том числе после бокового свайпа.
      const lastRow = ids[i]==='services' ? Math.round(y+products.getBoundingClientRect().bottom-h) : y;
      const paging = lastRow-y>2;
      const target = paging ? lastRow : end;
      const duration = paging
        ? Math.max(480,Math.min(1660,(target-y)/h*370))
        : durations[i] || Math.max(1750,Math.min(2300,(end-y)*.72));
      if (!paging) first = i+1;
      const step = now => {
        const p = Math.min(1,Math.max(0,(now-start)/duration));
        go(from+(target-from)*ease(p));
        frame = p<1 ? requestAnimationFrame(step) : 0;
      };
      frame = requestAnimationFrame(step);
      return true;
    };
    const wheel = e => {
      if (unavailable(e) || !e.cancelable) return;
      if (Math.abs(e.deltaX)>Math.abs(e.deltaY) || e.shiftKey) { cancel(); return; }
      if (e.deltaY<0) { cancel(); return; }
      if (!e.deltaY) return;
      const now = performance.now();
      // Остаточная инерция трекпада не должна запустить следующий переход.
      const tail = inertia && now-lastWheel<145;
      lastWheel = now;
      inertia = !!frame || tail || run();
      if (inertia) e.preventDefault();
    };
    window.addEventListener('wheel',wheel,{signal,passive:false});
    window.addEventListener('touchstart',e=>{
      const point = e.touches[0];
      touch = e.touches.length===1 && !unavailable(e)
        ? {x:point.clientX,y:point.clientY,handled:false} : null;
      if (!touch) cancel();
    },passive);
    window.addEventListener('touchmove',e=>{
      if (!touch || !e.cancelable || e.touches.length!==1) return;
      if (touch.handled) { e.preventDefault(); return; }
      const dx = touch.x-e.touches[0].clientX, dy = touch.y-e.touches[0].clientY;
      if (Math.max(Math.abs(dx),Math.abs(dy))<8) return;
      if (dy<Math.abs(dx)) { touch=null; cancel(); return; }
      if (frame || run()) { touch.handled=true; e.preventDefault(); }
      else touch=null;
    },{signal,passive:false});
    window.addEventListener('keydown',e=>{
      if (['Escape','ArrowUp','PageUp','Home','End','Tab'].includes(e.key) || e.shiftKey) {
        cancel(); return;
      }
      if (![' ','PageDown','ArrowDown'].includes(e.key) || unavailable(e) ||
          e.target.closest?.('input,button,a,[role=button]')) return;
      if (frame || (!e.repeat && run())) e.preventDefault();
    },{signal});
    window.addEventListener('scrollend',()=>{
      if (!frame && !reduced.matches && first<blocks.length) first=Math.max(first,current(stops()));
    },passive);
    for (const type of ['mousedown','hashchange','pagehide']) window.addEventListener(type,cancel,passive);
    let width = innerWidth;
    window.addEventListener('resize',()=>{
      // На телефоне скрытие адресной строки тоже вызывает resize.
      if (innerWidth!==width || !matchMedia('(pointer:coarse)').matches) cancel();
      width=innerWidth;
    },passive);
    reduced.addEventListener('change',cancel,{signal});
    this.stopAuto = () => { cancel(); events.abort(); };
  }
  componentWillUnmount() {
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('resize', this.onScroll);
    if (this.raf) cancelAnimationFrame(this.raf);
    this.stopAuto?.();
    if (this.fxRaf) cancelAnimationFrame(this.fxRaf);
    if (this.bnRaf) cancelAnimationFrame(this.bnRaf);
    if (this.impRaf) cancelAnimationFrame(this.impRaf);
    this.stopRollout?.();
    this.stopBenefits?.();
    this.stopFooterEntrance?.();
    this.stopDirectionEntrance?.();
    this.stopDirectionVideos?.();
    this.stopContactLines?.();
    this.stopGlass?.();
    if (this.frRestore) this.frRestore();
    this.frObserver?.disconnect();
    this.dialogEvents?.abort();
    if (this.stopProducts) this.stopProducts();
    if (this.hxRaf) cancelAnimationFrame(this.hxRaf);
    this.stopHxDrag?.();
    if (this.fxMove) { window.removeEventListener('pointermove', this.fxMove); window.removeEventListener('pointerleave', this.fxLeave); }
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
      var hp = self.heroCompact || matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : Math.max(0, Math.min(1, -rc.top / Math.max(1, rc.height - h)));
      self.svDraw(hp);
      if (!self.state.rtOn) { var ie = document.getElementById('imp'); if (ie && ie.getBoundingClientRect().top < h * 0.55) self.setState({ rtOn: true }); }
      var rw = document.getElementById('rmWrap'); if (rw) { var qr = rw.getBoundingClientRect(); var rm = Math.max(0, Math.min(1, (h * 0.6 - qr.top) / Math.max(1, qr.height * 0.8))); rm = Math.round(rm * 400) / 400; if (rm !== self.state.rm) self.setState({ rm: rm }); }
      var v = document.getElementById('etVideo');
      if (v && v.duration && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        var t = Math.max(0, Math.min(1, (hp - 0.04) / 0.8)) * (v.duration - 0.05);
        if (Math.abs(v.currentTime - t) > 0.01) v.currentTime = t;
      }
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
  // ===== «Ядро»: из сферы через центр экрана в дугу преимуществ =====
  fxInit() {
    var cv = document.getElementById('fxCv'); if (!cv) return;
    const heading = document.querySelector('#hero .svHeading');
    const crumbs = heading?.querySelector('.crumb');
    const destination = document.getElementById('advantages');
    var gl = null;
    try { gl = cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' }); } catch (e) { gl = null; }
    if (!gl) { this.setState({ fxFail: true }); return; }
    var self = this, MOB = window.innerWidth < 768;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var VS = [
      'attribute vec3 aA; attribute vec3 aD; attribute vec4 aR;',
      'attribute vec4 aProduct; uniform float uTransfer;',
      'uniform float uT, uFly, uIntro, uCamZ, uScale, uTan, uAsp, uH, uDpr, uMouseOn, uStarA, uRotY, uRotX;',
      'uniform vec2 uOff, uM0, uM1, uM2;',
      'uniform float uRelease, uTravel, uPass;',
      'uniform float uScatter;',
      'uniform vec4 uOrbit; uniform vec2 uActive;',
      'varying vec3 vC; varying float vA;',
      'vec3 rY(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c*p.x + s*p.z, p.y, -s*p.x + c*p.z); }',
      'vec3 rX(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(p.x, c*p.y - s*p.z, s*p.y + c*p.z); }',
      'void main(){',
      '  float rnd = aR.x, ph = rnd * 6.2831; bool core = aR.w < 0.5;',
      '  bool scatter = uRelease > 0.0 && (aR.w < -0.5 || (uPass > 0.0 && core));',
      '  vec3 p = vec3(0.0); float height = 0.0; float shade = 1.0; float a = 1.0;',
      '  if (core && (!scatter || uRelease < 1.0)) {',
      '    float t = uT * 0.72;',
      '    vec3 n = normalize(aA);',
      '    float crest = sin(3.1*n.y + 1.8*n.z + t + 1.4*sin(2.7*n.x - t));',
      '    float fold = sin(4.3*n.x - 2.6*n.z - t*1.25 + 1.6*crest);',
      '    float ripple = sin(6.5*n.z + 3.2*n.y + fold * 1.7 + t*1.5);',
      '    float drift = sin(2.5*n.x + 2.0*n.y - t*0.8);',
      '    float radius = 0.98 + 0.113*crest + 0.096*fold + 0.046*ripple;',
      '    p = aA * radius;',
      '    p.y += 0.14 * sin(3.4*n.x + 1.7*n.z + t) + 0.07 * fold;',
      '    p.x += 0.105 * sin(3.0*n.z - t + crest);',
      '    p = rY(p, 0.64*p.y + 0.27*drift);',
      '    p += aD * (0.008 + 0.034 * smoothstep(0.45,1.0,ripple)) * sin(ph+t*2.0);',
      '    float ki = clamp(uIntro * 1.5 - rnd * 0.5, 0.0, 1.0); float ie = 1.0 - ki;',
      '    p += aD * ie * ie * ie * (3.0 + rnd * 4.0);',
      '    p += aD * uFly * uFly * (1.5 + rnd * 7.0);',
      '    p = rX(rY(p, uRotY), uRotX);',
      '    height = p.y + 0.055 * (rnd - 0.5);',
      '    shade = (0.32 + 0.68*smoothstep(-0.85,0.9,p.z)) * (0.68 + 0.32*drift);',
      '    a = (0.17 + 0.83*smoothstep(0.03,0.88,abs(height))) * (1.0 + 0.55*smoothstep(0.0,0.6,height));',
      '    p = p * uScale + vec3(uOff, 0.0);',
      '  } else {',
      '    p = aA; a = uStarA * (0.85 + 0.35 * sin(uT * 2.0 + ph * 7.0));',
      '  }',
      '  vec3 v = vec3(p.x, p.y, p.z - uCamZ); float z = -v.z;',
      // Точки оболочки сохраняют глубину и расходятся по дуге из общего потока.
      '  if (scatter) {',
      '    float depth = (aR.y-.9)/1.15;',
      '    float gate = smoothstep(0.0,.86,uRelease-.14*depth);',
      '    vec2 origin = p.xy / (max(z,1.25)*uTan*vec2(uAsp,1.0));',
      '    vec2 cloud = aD.xy*(.42 + uTravel*(.66+.82*depth));',
      '    cloud += mix(.045,.012+.014*depth,uScatter)*vec2(sin(ph+uT*.9),cos(ph*3.0+uT*.75));',
      '    cloud *= 1.0 + uScatter*(.12 + .14*depth);',
      '    gl_Position = vec4(mix(origin,cloud,gate),0.0,1.0);',
      '    gl_PointSize = uDpr*mix(aR.y*uH*.0066/max(z,1.25),1.9+depth*2.75,gate);',
      '    float warm = smoothstep(-.29,.29,aA.y+.4*aD.z);',
      '    vC = mix(vec3(.81,.88,1.0),vec3(1.,.53,.23),warm);',
      '    float light = (.28+.60*depth*depth)*(.86+.14*sin(ph*16.+uT*2.));',
      '    vA = mix(a*shade,light,gate)*(1.0-.18*uScatter);',
      '    float theta=atan(aD.y,aD.x)+.038*uT+.018*sin(ph+uT*.52);',
      '    if(uPass>0. && uPass<1.){',
      '      float t=uPass+.08*(.5-depth);',
      '      float pull=smoothstep(.09,.48,t);',
      // Продольная координата потока связана с углом на будущей дуге.
      '      float along=.66*asin(.997*sin(theta));',
      '      float edge=smoothstep(.55,1.,abs(along));',
      '      float x=.68*along+1.36*(.5-uPass)+.127*edge*aA.z;',
      '      float twist=4.8*x+uT*.54+2.3*t;',
      '      float width=(.048+.18*abs(x))*(1.-.48*uOrbit.w)*(1.-.65*edge);',
      '      float y=.145*sin(4.6*x)+width*(cos(twist)*aA.y+sin(twist)*aA.z);',
      '      y+=.021*aD.z*depth+.022*sin(twist*2.+aA.y*3.);',
      '      vec2 stream=vec2(x,y*min(1.,uAsp*1.45));',
      '      gl_Position.xy=mix(origin,stream,pull);',
      '      float warmth=smoothstep(-.06,.06,height);',
      '      vec3 start=mix(vec3(.93,.95,1.),vec3(1.,.62,.396),warmth);',
      '      vec3 silk=mix(vec3(.66,.77,.95),vec3(1.,.52,.23),smoothstep(-.4,.4,aA.y));',
      '      float gleam=exp(-18.*x*x);',
      '      vC=mix(start*shade,mix(silk,vec3(1.,.88,.69),.42*gleam),pull);',
      '      gl_PointSize=uDpr*mix(aR.y*uH*.0066/max(z,1.25),1.9+2.1*depth*depth,pull);',
      '      vA=mix(a*(.55+.45*shade),(.25+.43*depth*depth)*(1.+.26*gleam),pull);',
      '      vA*=1.-.87*edge;',
      '      if(aR.w>-.5) vA*=1.-smoothstep(.12,.48,t);',
      '    }',
      '    if(uOrbit.w>0.0){',
      '      float ribbon=aR.z*6.283185;',
      '      float wave=theta*3.-uT*.34;',
      '      float strand=.065*sin(wave+ribbon)+.027*cos(5.*theta+ribbon*2.+uT*.26);',
      '      float spread=uOrbit.x < -1. ? .25 : 1.;',
      '      float radial=1.+spread*(strand*(1.+.36*sin(2.*theta+uT*.44))+.12*pow(depth,6.)*aD.z);',
      '      vec2 dir=vec2(cos(theta),sin(theta));',
      '      vec2 ring=uOrbit.xy+dir*radial*uOrbit.z/vec2(uAsp,1.);',
      // The selected point deflects the existing stream in screen space, like the hero cursor.
      '      vec2 target=vec2(cos(uActive.x),sin(uActive.x));',
      '      float focus=pow(max(dot(dir,target),0.),16.);',
      '      vec2 offset=(dir*radial-target)*uOrbit.z;',
      '      float dist=length(offset)/uActive.y;',
      '      float lens=exp(-.83*dist*dist);',
      '      if(dist<3.){',
      '        vec2 normal=normalize(offset+vec2(.000001));',
      '        vec2 tangent=vec2(-normal.y,normal.x);',
      '        float twist=lens*(1.5+1.25*sin(ph+uT*.82)+.62*sin(ribbon+uT*.61));',
      '        float rim=max(1.,dist)+lens*(.04+.28*rnd+.10*depth);',
      '        vec2 bent=(cos(twist)*normal+sin(twist)*tangent)*rim*uActive.y;',
      '        ring+=(bent-offset)/vec2(uAsp,1.);',
      '      }',
      '      float shine=.5+.5*cos(wave+ribbon);',
      '      float copper=smoothstep(-.68,.58,dir.y+.24*sin(ribbon)+.26*sin(theta*3.-uT*.38));',
      '      vec3 tint=mix(vec3(.64,.75,.92),vec3(1.,.48,.21),copper);',
      '      tint=mix(tint,vec3(1.,.85,.65),.48*focus+.17*shine);',
      '      tint=mix(tint,vec3(1.,.69,.40),.68*lens);',
      '      float k=smoothstep(.04*depth,.94+.06*depth,uOrbit.w);',
      '      float bright=(.34+.67*shine*shine+.31*focus)*(.61+.39*rnd);',
      '      bright+=lens*(.26+.31*shine);',
      '      if(aR.z<.065){',
      '        ring=cloud;',
      '        bright=.14*depth;',
      '      }',
      '      gl_Position.xy=mix(gl_Position.xy,ring,k);',
      '      float roll=uPass>0.?k*(1.-k):0.;',
      '      gl_Position.x+=roll*dir.x*(uAsp<.8?1.72:.42);',
      '      bright+=roll*.92;',
      '      gl_PointSize=mix(gl_PointSize,uDpr*(1.94+1.78*depth*depth+.42*focus),k);',
      '      vA=mix(vA,bright,k);',
      '      vC=mix(vC,tint,k);',
      // Unroll the arc into travelling ribbons, then land on the terminal character grid.
      '      if(uTransfer>0.){',
      '        float q=uTransfer;',
      '        float unfold=smoothstep(.059,.352,q);',
      // Stagger the landing, then hold all glyphs in place before the glass fades in at .82.
      '        float gather=smoothstep(.375+.028*depth,.635+.09*depth,q);',
      '        float lane=abs(aProduct.w)>.1 ? 1.+sign(aProduct.w) : floor(aR.z*3.);',
      // Keep neighbouring points together until the three ribbons have unfurled.
      '        float x=atan(dir.y,dir.x)*.365+.023*aD.z;',
      '        float crest=sin(3.35*x-uT*1.48+lane*1.62);',
      '        float curl=sin(5.8*x-uT*1.14+ribbon);',
      '        float width=.012+.048*pow(depth,3.);',
      '        float y=.147*crest+.043*curl+width*(rnd-.5)+.009*aD.z;',
      '        float split=1.-pow(1.-gather,3.);',
      '        vec2 stream=vec2(mix(x,aProduct.w,split),y+.023);',
      '        float fan=sin(gather*3.14159);',
      '        vec2 landing=aProduct.xy+vec2(.028*aD.x,.09*curl+.055*aD.y)*fan;',
      '        vec2 flow=mix(stream,landing,gather);',
      '        float bend=sin(unfold*3.14159);',
      '        gl_Position.xy=mix(gl_Position.xy,flow,vec2(unfold)+vec2(.11,-.17)*bend);',
      '        vec3 silk=mix(vec3(.6,.78,1.),vec3(1.,.49,.18),lane*.5);',
      '        float glint=pow(.5+.5*cos(7.*x-3.*uT+lane),4.);',
      '        silk=mix(silk,vec3(1.,.94,.84),.49*glint);',
      '        vC=mix(vC,mix(silk,vec3(1.,.93,.81),gather),unfold);',
      '        float sheen=(.34+.68*depth*depth)*(.81+.55*glint)*(1.-.46*fan);',
      '        vA=mix(vA,mix(sheen,aProduct.z,gather),unfold);',
      '        gl_PointSize=mix(gl_PointSize,uDpr*(2.25+1.72*depth),unfold);',
      '      }',
      '    }',
      '    return;',
      '  }',
      '  if (z < 0.06) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; vA = 0.0; vC = vec3(0.0); return; }',
      '  vec2 ndc = vec2(v.x / (z * uTan * uAsp), v.y / (z * uTan));',
      '  vec2 asp = vec2(uAsp, 1.0);',
      '  vec2 d0 = (ndc - uM0) * asp; float l0 = length(d0); float f0 = exp(-l0*l0/0.009);',
      '  vec2 d1 = (ndc - uM1) * asp; float l1 = length(d1); float f1 = exp(-l1*l1/0.018) * 0.6;',
      '  vec2 d2 = (ndc - uM2) * asp; float l2 = length(d2); float f2 = exp(-l2*l2/0.03) * 0.35;',
      '  vec2 push = d0/(l0+0.0001)*f0 + d1/(l1+0.0001)*f1 + d2/(l2+0.0001)*f2;',
      '  float mk = uMouseOn * (core ? 1.0 : 0.3);',
      '  float f = (f0 + f1 + f2) * mk;',
      '  vec2 perp = vec2(-push.y, push.x);',
      '  ndc += (push * 0.17 + perp * 0.08 * sin(ph)) * (0.45 + rnd) * mk / asp;',
      '  gl_Position = vec4(ndc, clamp(z / 40.0, 0.0, 1.0) * 2.0 - 1.0, 1.0);',
      '  float s = aR.y * uDpr * uH * 0.0066 / z * (1.0 + f * 1.3);',
      '  gl_PointSize = clamp(s, 0.0, 48.0 * uDpr);',
      '  vec3 copper = vec3(241.0,158.0,101.0) / 255.0;',
      '  vec3 silver = vec3(0.93,0.95,1.0);',
      '  vec3 col = mix(silver, copper, smoothstep(-0.05,0.05,height));',
      '  if (!core) col = mix(silver, copper, smoothstep(-1.0,1.0,p.y));',
      '  col = mix(col, vec3(1.0,0.96,0.91), 0.56*clamp(f,0.0,1.0));',
      '  vC = col * shade;',
      '  vA = a * smoothstep(0.06, 0.9, z) * (0.55 + 0.45 * shade) * clamp(10.0 * uDpr / max(gl_PointSize, 1.0), 0.12, 1.0);',
      '}'
    ].join('\n');
    var FS = [
      'precision mediump float; varying vec3 vC; varying float vA;',
      'void main(){ vec2 q = gl_PointCoord - 0.5; float d = length(q); float a = 1.0 - smoothstep(0.0, 0.5, d); a = a * a * 0.6 + a * 0.4; gl_FragColor = vec4(vC * a * vA * 1.5, a * vA); }'
    ].join('\n');
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; } return s; }
    var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) { this.setState({ fxFail: true }); return; }
    var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { this.setState({ fxFail: true }); return; }
    gl.useProgram(pr);

    // Тонкая оболочка с рассеянными частицами вдоль складок.
    var NC = MOB ? 49000 : 138000, NS = MOB ? 2500 : 6500, N = NC + NS;
    var carriers = MOB ? 5200 : 14500;
    var A = new Float32Array(N * 3), D = new Float32Array(N * 3), R = new Float32Array(N * 4);
    var seed = 7; function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    function gauss() { return Math.sqrt(-2 * Math.log(rand() + 1e-9)) * Math.cos(6.2831 * rand()); }
    function unit() { var z = rand() * 2 - 1, th = rand() * 6.2831, r = Math.sqrt(1 - z * z); return [r * Math.cos(th), r * Math.sin(th), z]; }
    for (var i = 0; i < N; i++) {
      var a, d, sz, kind = i < carriers ? -1 : 0;
      if (i < NC) {
        var normal = unit();
        var radius = 1 + gauss() * (rand() < 0.85 ? 0.012 : 0.045);
        a = [normal[0] * radius, normal[1] * radius, normal[2] * radius];
        sz = 0.9 + rand() * 1.15;
        d = unit();
      } else {
        kind = 1; var sa = rand() * 6.2831, sr = 0.35 + Math.pow(rand(), 0.7) * 3.6; a = [Math.cos(sa) * sr * 1.5, Math.sin(sa) * sr, -40 + rand() * 43]; sz = 2.2 + rand() * 2.0; d = [0, 0, 0];
      }
      A.set(a, i * 3); D.set(d, i * 3); R.set([rand(), sz, rand(), kind], i * 4);
    }
    function attr(name, arr, n) { var loc = gl.getAttribLocation(pr, name); var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0); return buf; }
    attr('aA', A, 3); attr('aD', D, 3); attr('aR', R, 4);
    var destinations = attr('aProduct',new Float32Array(N*4),4);
    self.frCount = carriers;
    self.frUpload = function(points) {
      gl.bindBuffer(gl.ARRAY_BUFFER,destinations);
      gl.bufferSubData(gl.ARRAY_BUFFER,0,points);
    };
    var U = {}; ['uTransfer', 'uT', 'uFly', 'uIntro', 'uCamZ', 'uScale', 'uTan', 'uAsp', 'uH', 'uDpr', 'uMouseOn', 'uStarA', 'uRotY', 'uRotX', 'uOff', 'uM0', 'uM1', 'uM2', 'uRelease', 'uTravel', 'uPass', 'uScatter', 'uOrbit', 'uActive'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(0, 0, 0, 0);

    // --- курсор: три точки с разной скоростью дают «хвост» ---
    var TAN = Math.tan(19 * Math.PI / 180);
    var m = { x: 9, y: 9, on: 0, last: -1e9, m0: [9, 9], m1: [9, 9], m2: [9, 9] };
    this.fxMove = function (e) { var r = (self.heroMirror || cv).getBoundingClientRect(); if (e.clientY < r.top || e.clientY > r.bottom) return; m.x = (e.clientX - r.left) / r.width * 2 - 1; m.y = -((e.clientY - r.top) / r.height * 2 - 1); m.last = performance.now(); if (m.m0[0] > 5) { m.m0 = [m.x, m.y]; m.m1 = [m.x, m.y]; m.m2 = [m.x, m.y]; } };
    this.fxLeave = function () { m.last = -1e9; };
    window.addEventListener('pointermove', this.fxMove, { passive: true });
    window.addEventListener('pointerleave', this.fxLeave);

    var st = { mouseOn: 0, rx: 0, ry: 0, ang: 0, prev: 0 }, t0 = performance.now();
    function cl(x) { return Math.max(0, Math.min(1, x)); }
    function sm(a, b, x) { var q = cl((x - a) / (b - a)); return q * q * (3 - 2 * q); }
    function frame(now) {
      self.fxRaf = reduced ? 0 : requestAnimationFrame(frame);
      var sec = document.getElementById('hero'); if (!sec) return;
      var rc = sec.getBoundingClientRect(), vh = window.innerHeight || 900;

      var hp = reduced ? 0 : cl(-rc.top / Math.max(1, rc.height - vh));
      hp = self.frUpdate(now,hp) ?? hp;
      if (cv.style.display === 'none') return;
      // The returning hero and arc can share the viewport. Use the same GPU scene for both.
      var mirror = self.heroMirror;
      if (mirror) {
        paint(now,0);
        if (mirror.width!==cv.width || mirror.height!==cv.height) {
          mirror.width=cv.width; mirror.height=cv.height;
        }
        var copy=mirror.getContext('2d');
        copy.globalCompositeOperation='copy';
        copy.drawImage(cv,0,0);
      }
      // На мобильном полукруг добирается до верха уже после конца закреплённой сцены.
      let pass = 0;
      if (hp>0 && self.frOrbit && destination?.parentElement.hasAttribute('data-arc')) {
        const remaining = self.heroCompact || cv.style.display==='none' ? 0 : destination.getBoundingClientRect().top;
        pass = remaining<=.5 ? 1 : cl(scrollY/(scrollY+remaining));
      }
      paint(now,hp,pass);
    }
    function paint(now,hp,pass=0) {
      var mob = window.innerWidth < 768, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      var W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      gl.viewport(0, 0, cv.width, cv.height);
      var t = (now - t0) / 1000, asp = W / H, dt = Math.min(0.05, Math.max(0, t - st.prev)); st.prev = t;
      var intro = reduced ? 1 : 1 - Math.pow(1 - cl(t / 2.8), 3);
      // Движение к центру идёт в плоскости экрана, без наезда камеры.
      var cen = pass ? sm(.06,.54,pass) : sm(.08,.32,hp), fly = pass ? 0 : cl((hp - 0.28) / 0.62), flyE = fly * fly * (3 - 2 * fly);
      var ox = mob ? 0 : Math.min(1.3, asp * 0.69) * (1 - cen), oy = -0.13 * (1 - cen);
      var scale = mob ? Math.min(0.59, asp * 1.04) : Math.min(0.86, asp * 0.57);
      if (mob && heading && crumbs && cen < 1) {
        // До пролёта центрируем ядро в просвете между крошками и заголовком.
        const top = crumbs.offsetTop + crumbs.offsetHeight + 12;
        const bottom = heading.offsetTop;
        const room = Math.max(0, bottom - top) / H;
        oy = 4.6 * TAN * (1 - (top + bottom) / H) * (1 - cen);
        scale += (Math.min(scale, room) - scale) * (1 - cen);
      }
      scale *= pass ? 1 - .34 * cen : 1 + .15 * cen;
      var camZ = 4.6 - flyE * 13.5;
      // курсор
      var active = (now - m.last) < 2500 && !mob && hp < 0.3;
      st.mouseOn += ((active ? 1 : 0) - st.mouseOn) * 0.06;
      m.m0[0] += (m.x - m.m0[0]) * 0.35; m.m0[1] += (m.y - m.m0[1]) * 0.35;
      m.m1[0] += (m.x - m.m1[0]) * 0.12; m.m1[1] += (m.y - m.m1[1]) * 0.12;
      m.m2[0] += (m.x - m.m2[0]) * 0.05; m.m2[1] += (m.y - m.m2[1]) * 0.05;
      st.ry += ((active ? m.m1[0] : 0) * 0.35 - st.ry) * 0.04; st.rx += ((active ? m.m1[1] : 0) * 0.2 - st.rx) * 0.04;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(U.uT, t); gl.uniform1f(U.uFly, pass ? 0 : sm(0.42, 0.95, hp)); gl.uniform1f(U.uIntro, intro);
      gl.uniform1f(U.uCamZ, camZ); gl.uniform1f(U.uScale, scale); gl.uniform1f(U.uTan, TAN); gl.uniform1f(U.uAsp, asp);
      gl.uniform1f(U.uH, H); gl.uniform1f(U.uDpr, dpr); gl.uniform1f(U.uMouseOn, st.mouseOn); gl.uniform1f(U.uStarA, pass ? .025*(1-cen) : (0.025 + 0.975 * sm(0.25, 0.6, hp))*(1-sm(.60,.86,hp)));
      gl.uniform1f(U.uPass, pass);
      gl.uniform1f(U.uRelease, pass ? sm(.05,.54,pass) : sm(.36,.57,hp));
      gl.uniform1f(U.uTravel, sm(.43,1,hp));
      gl.uniform1f(U.uScatter, self.frScatter);
      if (self.frOrbit) {
        const orbit = self.frOrbit;
        gl.uniform4f(U.uOrbit,orbit[0],orbit[1],orbit[2],pass ? cl((pass-.46)/.51) : orbit[3]);
        gl.uniform2f(U.uActive, self.frActive, self.frHole);
        gl.uniform1f(U.uTransfer,self.frTransfer || 0);
      }
      st.ang += dt * (0.23 + 0.49 * flyE); var ang = st.ang % 6.2831853; if (ang > 3.14159) ang -= 6.2831853; gl.uniform1f(U.uRotY, ang + st.ry); gl.uniform1f(U.uRotX, -0.22 + 0.12 * Math.sin(t * 0.2) - st.rx);
      gl.uniform2f(U.uOff, ox, oy); gl.uniform2f(U.uM0, m.m0[0], m.m0[1]); gl.uniform2f(U.uM1, m.m1[0], m.m1[1]); gl.uniform2f(U.uM2, m.m2[0], m.m2[1]);
      gl.drawArrays(gl.POINTS, 0, (pass ? pass>=.54 : hp>=.86) ? carriers : N);
    }
    this.fxRaf = requestAnimationFrame(frame);
  }

  initDialogs() {
    this.dialogEvents = new AbortController();
    const options = {signal:this.dialogEvents.signal};
    for (const [selector,key] of [['.mdBox','md'],['.bnModal','bnOpen']]) {
      const box = document.querySelector(selector);
      box.addEventListener('close', () => {
        if (box.open) return;
        this.setState({[key]:null});
        if (box.launcher?.isConnected) box.launcher.focus({preventScroll:true});
        box.launcher = null;
      },options);
      box.addEventListener('click', e => {
        if (e.target!==box) return;
        const r = box.getBoundingClientRect();
        if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) box.close();
      },options);
      box.addEventListener('keydown', e => {
        if (e.key!=='Tab') return;
        const items = [...box.querySelectorAll('button,a[href],input,textarea,select,[tabindex]')]
          .filter(el => el.tabIndex>=0 && !el.disabled && el.getClientRects().length);
        const first=items[0], last=items[items.length-1];
        if (e.shiftKey ? document.activeElement===first : document.activeElement===last) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        }
      },options);
    }
  }
  openDialog(selector,patch,event) {
    const box = document.querySelector(selector);
    box.launcher = event?.currentTarget || document.activeElement;
    this.setState(patch);
    requestAnimationFrame(() => {
      if (!box.isConnected || box.open) return;
      box.showModal();
      box.scrollTop=0;
      box.querySelector('button').focus({preventScroll:true});
    });
  }
  hxColumns() {
    return window.innerWidth >= 1050 ? 3 : window.innerWidth >= 720 ? 2 : 1;
  }
  hxVals() {
    var p = this.state.hxp || 0, out = {};
    var columns = this.hxColumns();
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce), (max-height: 590px)').matches;
    var act = Math.round(p * 5);
    var start = p * (6 - columns);
    if (Math.abs(start - Math.round(start)) < .002) start = Math.round(start);
    for (let k = 0; k < 6; k++) {
      var offset = k - start;
      var visible = reduced || (offset > -1 && offset < columns);
      out['hxTab' + k] = reduced || (offset >= -0.01 && offset <= columns - 0.99) ? '0' : '-1';
      out['hxActive' + k] = !reduced && k === act ? 'true' : 'false';
      out['hxC' + k] = 'transform:translateX(' + (offset * 100) + '%);visibility:' + (visible ? 'inherit' : 'hidden');
    }
    out.hxNo = '0' + (act + 1);
    out.hxPinCls = 'hxPin' + (this.state.hxDrag ? ' drag' : '') + (this.state.hxOn || reduced ? '' : ' hxOff');
    return out;
  }
  // Жесты по обеим осям меняют одну позицию в ряду.
  hxDragInit() {
    const section = document.getElementById('services');
    const pin = section.querySelector('.hxPin');
    const card = pin.querySelector('.hxCard');
    const staticGrid = matchMedia('(prefers-reduced-motion: reduce), (max-height: 590px)');
    let drag, gesture, timer, moved = false;
    const stop = () => {
      clearTimeout(timer);
      gesture = null;
    };
    const move = dx => {
      if (!gesture) {
        const rect = section.getBoundingClientRect();
        const steps = 6 - this.hxColumns();
        const stride = (rect.height-innerHeight)/steps;
        const start = Math.max(0, Math.min(steps, -rect.top/stride));
        gesture = {top:scrollY+rect.top, stride, steps, start, pos:start, width:card.offsetWidth};
      }
      const g = gesture;
      g.pos = Math.max(0,Math.min(g.steps,g.pos+dx/g.width));
      window.scrollTo({top:g.top+g.stride*g.pos,behavior:'instant'});
    };
    const settle = () => {
      const g = gesture;
      stop();
      if (!g || staticGrid.matches) return;
      let target = Math.round(g.pos);
      const distance = g.pos-g.start;
      // Короткого уверенного свайпа достаточно для перехода на соседнюю карточку.
      if (Math.abs(distance)*g.width >= 48 && target === Math.round(g.start)) {
        target = distance>0 ? Math.ceil(g.pos) : Math.floor(g.pos);
      }
      window.scrollTo({top:g.top+g.stride*target,behavior:'smooth'});
    };
    const wheel = e => {
      if (e.ctrlKey || staticGrid.matches || drag) return;
      if (!e.deltaX || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) { stop(); return; }
      e.preventDefault();
      const scale = e.deltaMode===1 ? 16 : e.deltaMode===2 ? card.offsetWidth : 1;
      move(e.deltaX*scale);
      clearTimeout(timer);
      timer = setTimeout(settle,150);
    };
    const down = e => {
      if (!e.isPrimary || e.button!==0 || staticGrid.matches) return;
      stop();
      moved = false;
      drag = {id:e.pointerId,x:e.clientX,y:e.clientY};
    };
    const slide = e => {
      if (!drag || drag.id!==e.pointerId) return;
      const dx = drag.x-e.clientX;
      if (!moved) {
        if (Math.abs(dx)<6 || Math.abs(dx)<Math.abs(e.clientY-drag.y)) return;
        moved = true;
        this.setState({hxDrag:true});
        pin.setPointerCapture(drag.id);
      }
      drag.x = e.clientX;
      move(dx);
    };
    const up = e => {
      if (!drag || drag.id!==e.pointerId) return;
      drag = null;
      if (!moved) return;
      this.setState({hxDrag:false});
      if (e.type==='pointercancel') stop(); else settle();
      setTimeout(()=>{moved=false;},0);
    };
    const click = e => { if (moved) { e.preventDefault(); e.stopPropagation(); } };
    const listeners = new AbortController();
    const opts = {signal:listeners.signal};
    pin.addEventListener('wheel',wheel,{...opts,passive:false});
    pin.addEventListener('pointerdown',down,opts);
    pin.addEventListener('click',click,{...opts,capture:true});
    window.addEventListener('pointermove',slide,{...opts,passive:true});
    window.addEventListener('pointerup',up,opts);
    window.addEventListener('pointercancel',up,opts);
    window.addEventListener('resize',stop,opts);
    this.stopHxDrag = () => {stop(); listeners.abort();};
  }

  // ===== Продукты: двойная спираль из медных частиц, вращается от скролла =====
  hxInit() {
    var cv = document.getElementById('hxCv'); if (!cv) return;
    var self = this, reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function cl(x) { return Math.max(0, Math.min(1, x)); }
    // прогресс сцены → состояние карточек (нужен и без WebGL)
    function prog() {
      var sec = document.getElementById('services'); if (!sec) return null;
      var rc = sec.getBoundingClientRect(), vh = window.innerHeight || 900;
      var raw = cl(-rc.top / Math.max(1, rc.height - vh));
      var p = Math.round(raw * 10000) / 10000;
      var on = rc.top < vh;
      self.rollExit?.(rc, vh);
      if (p !== (self.state.hxp || 0) || on !== !!self.state.hxOn) self.setState({ hxp: p, hxOn: on });
      return { rc: rc, vh: vh, p: p, raw: raw };
    }
    if (reduced) return;
    var gl = null; try { gl = cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true }); } catch (e) { gl = null; }
    if (!gl) { var lp = function () { self.hxRaf = requestAnimationFrame(lp); prog(); }; this.hxRaf = requestAnimationFrame(lp); return; }
    var VS = [
      'attribute vec4 aP; attribute vec4 aR;',
      'uniform float uT, uRot, uShift, uTan, uAsp, uH, uDpr, uCamZ, uX;',
      'varying vec3 vC; varying float vA;',
      'void main(){',
      '  float rnd = aR.x, ph = rnd * 6.2831; vec3 p;',
      '  if (aR.w < 1.5) {',
      '    float yy = aP.x; float ang = aP.y + yy * 1.15 + uRot; float rr = aP.z;',
      '    p = vec3(cos(ang) * rr, yy - uShift, sin(ang) * rr);',
      '    p += aP.w * vec3(sin(ph * 3.1 + uT * 0.7), cos(ph * 2.3 + uT * 0.6), sin(ph * 1.7 + uT * 0.8));',
      '    p.y = mod(p.y + 7.0, 14.0) - 7.0;',
      '  } else { p = vec3(aP.x, aP.y, aP.z); }',
      '  p.x += uX;',
      '  vec3 v = vec3(p.x, p.y, p.z - uCamZ); float z = -v.z;',
      '  gl_Position = vec4(v.x / (z * uTan * uAsp), v.y / (z * uTan), 0.0, 1.0);',
      '  float shade = aR.w < 1.5 ? 0.35 + 0.65 * smoothstep(-1.2, 1.2, p.z) : 1.0;',
      '  gl_PointSize = clamp(aR.y * uDpr * uH * 0.0092 / z, 0.0, 30.0 * uDpr);',
      '  float c = aR.z; vec3 col = vec3(0.69, 0.353, 0.2);',
      '  if (c < 0.85) col = vec3(0.945, 0.62, 0.396);',
      '  if (c < 0.42) col = vec3(1.0, 0.82, 0.565);',
      '  if (c < 0.14) col = vec3(1.0, 0.945, 0.886);',
      '  float edge = 1.0 - smoothstep(4.2, 6.8, abs(p.y));',
      '  vC = col * shade; vA = (aR.w < 0.5 ? 1.0 : (aR.w < 1.5 ? 0.75 : 0.3 + 0.2 * sin(uT * 2.0 + ph * 9.0))) * (aR.w < 1.5 ? edge : 1.0) * (0.5 + 0.5 * shade);',
      '}'
    ].join('\n');
    var FS = 'precision mediump float; varying vec3 vC; varying float vA; void main(){ vec2 q = gl_PointCoord - 0.5; float a = smoothstep(0.5, 0.0, length(q)); a = a * a * 0.6 + a * 0.4; gl_FragColor = vec4(vC * a * vA * 2.1, a * vA); }';
    function sh(type, s) { var o = gl.createShader(type); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(o)); return null; } return o; }
    var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS); if (!vs || !fs) return;
    var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr); gl.useProgram(pr);
    var MOB = window.innerWidth < 768, NH = MOB ? 8000 : 22000, NR = MOB ? 1400 : 3600, ND = MOB ? 900 : 2200, N = NH + NR + ND;
    var Pa = new Float32Array(N * 4), Ra = new Float32Array(N * 4);
    var seed = 3; function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    function gauss() { return Math.sqrt(-2 * Math.log(rand() + 1e-9)) * Math.cos(6.2831 * rand()); }
    for (var i = 0; i < N; i++) {
      var y, a0, r0, j, kind, sz;
      if (i < NH) { y = rand() * 14 - 7; a0 = rand() < 0.5 ? 0 : Math.PI; r0 = 1.05 + gauss() * 0.15; j = Math.abs(gauss()) * 0.1; kind = 0; sz = 1.4 + rand() * 1.6; Pa.set([y, a0 + gauss() * 0.08, r0, j], i * 4); }
      else if (i < NH + NR) { y = Math.round((rand() * 14 - 7) / 0.32) * 0.32; var u = rand() * 2 - 1; kind = 1; sz = 1.1 + rand() * 0.9; Pa.set([y, u < 0 ? Math.PI : 0, Math.abs(u) * 1.05, 0.012], i * 4); }
      else { kind = 2; sz = 1.0 + rand() * 1.6; Pa.set([(rand() - 0.5) * 18, (rand() - 0.5) * 11, -9 + rand() * 7, 0], i * 4); }
      Ra.set([rand(), sz, rand(), kind], i * 4);
    }
    function attr(name, arr) { var loc = gl.getAttribLocation(pr, name), b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0); }
    attr('aP', Pa); attr('aR', Ra);
    var U = {}; ['uT', 'uRot', 'uShift', 'uTan', 'uAsp', 'uH', 'uDpr', 'uCamZ', 'uX'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(0, 0, 0, 0);
    var TAN = Math.tan(19 * Math.PI / 180), t0 = performance.now(), sp = 0;
    function frame(now) {
      self.hxRaf = requestAnimationFrame(frame);
      var s = prog(); if (!s) return;
      if (s.rc.top > s.vh || s.rc.bottom < 0) return;
      var W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT);
      var t = now / 1000; sp += (s.raw - sp) * 0.12;
      var mob = W < 768;
      gl.uniform1f(U.uT, t); gl.uniform1f(U.uRot, t * 0.18 + sp * 9.5); gl.uniform1f(U.uShift, -sp * 6.0);
      gl.uniform1f(U.uTan, TAN); gl.uniform1f(U.uAsp, W / H); gl.uniform1f(U.uH, H); gl.uniform1f(U.uDpr, dpr);
      gl.uniform1f(U.uCamZ, mob ? 9.5 : 7.2); gl.uniform1f(U.uX, mob ? 0 : 0.55);
      gl.drawArrays(gl.POINTS, 0, N);
    }
    this.hxRaf = requestAnimationFrame(frame);
  }

  frInit() {
    const scene = document.getElementById('abSceneSec');
    const pin = scene.querySelector('.frPin'), title = pin.querySelector('.frT');
    const list = pin.querySelector('.frList'), cards = Array.from(list.children);
    const compact = matchMedia('(max-width:1100px),(max-height:670px),(prefers-reduced-motion:reduce)');
    const reduced = matchMedia('(prefers-reduced-motion:reduce)');
    const cv = document.getElementById('fxCv'), home = cv.parentNode, next = cv.nextSibling;
    const clamp = v => Math.max(0, Math.min(1,v));
    const smooth = v => { const u = clamp(v); return u*u*(3-2*u); };
    const starts = [];
    let started, finished = false;
    // Оставляем место под заголовок, даже если текст переносится на лишнюю строку.
    const layout = () => {
      const h = cards[0].offsetHeight;
      const spare = pin.clientHeight - 84 - title.offsetHeight - h - innerHeight*.12;
      list.style.setProperty('--drop', (compact.matches ? 0 : Math.max(0,Math.min(h+14,spare)))+'px');
    };
    this.frObserver = new ResizeObserver(layout);
    [pin,title,...cards].forEach(el => this.frObserver.observe(el));
    layout();
    this.frRestore = () => {
      cv.style.opacity = '';
      cv.style.display = '';
      if (cv.parentNode !== home) home.insertBefore(cv,next);
    };
    this.frScatter = 0;
    this.frUpdate = (now,hp) => {
      if (reduced.matches) return;
      if (hp < .999) {
        if (started !== undefined) {
          this.frRestore();
          started = undefined;
          starts.length = 0;
          this.frScatter = 0;
          finished = false;
        }
        return;
      }
      if (started === undefined) {
        pin.prepend(cv);
        started = now;
      }
      const flow = compact.matches, vh = innerHeight;
      const rect = scene.getBoundingClientRect();
      const p = flow ? 0 : clamp(-rect.top / Math.max(1,rect.height-vh));
      // Точки остаются за обоими блоками и гаснут уже внутри каталога.
      const field = smooth((rect.bottom+vh*.38)/(vh*1.18));
      cv.style.opacity = field;
      cv.style.display = field>.001 ? '' : 'none';
      if (finished && this.frScatter>=1) return;
      const elapsed = now-started;
      this.frScatter = 1-Math.pow(1-clamp(elapsed/1250),3);
      const enter = clamp(elapsed/760);
      title.style.opacity = smooth(enter/.78);
      title.style.transform = enter<1 ? 'translateY('+(-52*Math.pow(1-enter,3)).toFixed(2)+'px)' : '';

      // В узкой раскладке отслеживаем исходное положение карточек без сдвига.
      const top = flow && !finished ? list.getBoundingClientRect().top : 0;
      const offsets = flow && !finished ? cards.map(card => card.offsetTop-list.offsetTop) : null;
      const clock = Math.max(elapsed,(p-.325)*2600);
      let complete = true;
      for (let i=0;i<cards.length;i++) {
        const card = cards[i];
        let phase = 1;
        if (!finished) {
          if (flow) {
            if (top+offsets[i]<vh*.98 && starts[i]===undefined) starts[i]=now;
            phase = starts[i]===undefined ? 0 : clamp((now-starts[i]-i*45)/780);
          } else {
            phase = clamp((clock-90-i*135)/990);
          }
        }
        if (phase<1) complete = false;
        const remaining = Math.pow(1-clamp(phase/.82),2.5);
        const dy = (i%2 ? 1 : -1) * (flow ? 34 : Math.min(210,vh*.21)) * remaining;
        const alpha = smooth(phase/.5);
        card.style.transform = remaining ? 'translateY('+dy.toFixed(2)+'px)' : '';
        card.style.opacity = alpha;
        card.style.visibility = alpha>0 ? '' : 'hidden';
        card.style.setProperty('--fr-content',smooth((phase-.55)/.45));
      }
      finished = complete;
    };
  }

  // ===== «Как внедряем»: звёздная пыль и медный поток частиц по линии шагов =====
  impInit() {
    var cv = document.getElementById('impCv'); if (!cv || !cv.getContext) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var ctx = cv.getContext('2d'); if (!ctx) return;
    var self = this, seed = 9;
    function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    var STARS = []; for (var i = 0; i < 260; i++) STARS.push({ x: rand(), y: rand(), s: 0.5 + rand() * 1.3, a: 0.15 + rand() * 0.45, ph: rand() * 6.28, v: 0.002 + rand() * 0.006 });
    var FLOW = []; for (var j = 0; j < 320; j++) FLOW.push({ u: rand(), off: (rand() + rand() + rand() - 1.5) * 9, s: 0.7 + rand() * 1.6, v: 0.04 + rand() * 0.1, c: rand() });
    var spr = document.createElement('canvas'); spr.width = spr.height = 64;
    var sg = spr.getContext('2d'), gr = sg.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,241,226,1)'); gr.addColorStop(0.2, 'rgba(255,209,144,.8)'); gr.addColorStop(0.5, 'rgba(241,158,101,.25)'); gr.addColorStop(1, 'rgba(241,158,101,0)');
    sg.fillStyle = gr; sg.fillRect(0, 0, 64, 64);
    var COL = ['#FFF1E2', '#FFD190', '#F19E65', '#F19E65', '#B05A33'];
    var prev = performance.now();
    function frame(now) {
      self.impRaf = requestAnimationFrame(frame);
      var sec = document.getElementById('imp'); if (!sec) return;
      var rs = sec.getBoundingClientRect(), vh = window.innerHeight || 900;
      var dt = Math.min(0.05, (now - prev) / 1000); prev = now;
      if (rs.top > vh || rs.bottom < 0) return;
      var W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      var cr = cv.getBoundingClientRect(), t = now / 1000;
      // звёздная пыль
      STARS.forEach(function (s) {
        s.y -= s.v * dt; if (s.y < 0) s.y += 1;
        ctx.globalAlpha = s.a * (0.7 + 0.3 * Math.sin(t * 1.6 + s.ph));
        ctx.fillStyle = s.ph > 4.5 ? '#FFD190' : '#F4F3EF';
        ctx.fillRect(s.x * W, s.y * H, s.s, s.s);
      });
      // поток вдоль линии шагов: ярко в пройденной части, тускло — в остальной
      var ln = document.querySelector('#imp .vLine'), fill = document.querySelector('#imp .vLine i');
      if (ln) {
        var lr = ln.getBoundingClientRect(), fr = fill ? fill.getBoundingClientRect() : null;
        var x = lr.left + lr.width / 2 - cr.left, y0 = lr.top - cr.top, y1 = lr.bottom - cr.top;
        var yf = fr && fr.height > 0 ? fr.bottom - cr.top : y0;
        ctx.globalCompositeOperation = 'lighter';
        FLOW.forEach(function (f) {
          f.u += f.v * dt; if (f.u > 1) f.u -= 1;
          var y = y0 + (y1 - y0) * f.u; if (y < -10 || y > H + 10) return;
          var lit = y <= yf, ox = f.off * (lit ? 1 : 0.6) + Math.sin(t * 1.2 + f.c * 9) * 1.5;
          ctx.globalAlpha = lit ? 0.85 : 0.16;
          ctx.fillStyle = COL[Math.floor(f.c * COL.length)];
          var s = f.s * (lit ? 1.15 : 0.9);
          ctx.beginPath(); ctx.arc(x + ox, y, s, 0, 6.2832); ctx.fill();
        });
        // светящаяся «голова» потока
        if (yf > y0 + 2 && yf > -40 && yf < H + 40) {
          var g = 90 + 14 * Math.sin(t * 3);
          ctx.globalAlpha = 0.85; ctx.drawImage(spr, x - g / 2, yf - g / 2, g, g);
        }
        ctx.globalCompositeOperation = 'source-over';
      }
      ctx.globalAlpha = 1;
    }
    this.impRaf = requestAnimationFrame(frame);
  }

  printingCase() {
    return {
      name: 'Щербинская типография', tag: 'ИИ-платформа',
      ind: 'Щербинская типография · Полиграфия · группа РТ-Техприёмка',
      title: 'Тестируем ИИ-помощника для технолога',
      lead: 'ИИ сверяет заказ с планом производства до запуска тиража.',
      task: 'Проверить, достаточно ли данных в заказе и все ли требования учтены в плане производства.',
      sol: 'В Щербинской типографии тестируют корпоративную ИИ-платформу. ИИ-агент анализирует заказ и сопоставляет требования клиента с запланированными операциями.',
      res: 'Технолог может заметить расхождения и уточнить детали у заказчика до запуска тиража.',
      link: 'https://rttec.ru/media/news/896/', linkText: 'Читать новость о проекте'
    };
  }

  bonusCase() {
    return {
      name: 'Система премирования', tag: 'Корпоративная цифровая система',
      ind: 'АО «РТ-Техприёмка» · Система премирования', title: 'Автоматизировали расчёт премий',
      lead: 'Система учитывает выполнение КПЭ за квартал и год.',
      task: 'Связать цели компании с показателями каждого сотрудника и рассчитывать премии по единым правилам.',
      sol: 'Сотрудники и руководители согласуют ключевые показатели эффективности (КПЭ) в системе. Она автоматически собирает данные о выполнении плана и показывает их на персональной панели.',
      res: 'Сотрудники видят свои результаты в реальном времени. Подготовка документов для премирования занимает меньше времени.',
      link: 'https://rttec.ru/media/news/877/', linkText: 'Читать новость о внедрении'
    };
  }

  qualityCase() {
    return {
      name: 'TexxAI', tag: 'Управление качеством',
      ind: 'АО «РТ-Техприёмка» · Управление качеством',
      title: 'Проверяем отчёты с помощью TexxAI',
      lead: 'ИИ сверяет отчёт с документами и отмечает, где не хватает подтверждений.',
      task: 'Проверить, какие работы по проекту выполнены, и оценить, устраняют ли предложенные меры причины нарушений.',
      sol: 'В TexxAI загрузили внутренние стандарты и методики проверки проектов. Платформа сопоставляет отчёты с документами и помогает эксперту оценить риск повторных нарушений.',
      res: 'Эксперт видит, по каким пунктам не хватает данных, и получает список вопросов для рабочего совещания.',
      link: 'https://rttec.ru/media/news/885/', linkText: 'Читать новость о TexxAI'
    };
  }

  bnVals() {
    var self = this, k = this.state.bnOpen, out = {};
    var D = [
      this.printingCase(),
      this.bonusCase(),
      this.qualityCase(),
      { ind: 'АО «РТ-Техприёмка» · Совместная работа', title: 'Разработали онлайн-доску MyBoards',
        lead: 'Команды собирают идеи, рисуют схемы и ведут задачи на одной доске.',
        task: 'Дать участникам проекта общий холст, на котором можно вместе разбирать идеи и планировать работу.',
        sol: 'В MyBoards участники одновременно редактируют доску, добавляют стикеры, рисуют блок-схемы и строят интеллект-карты. Автор выбирает, кто может вносить изменения.',
        res: 'После обсуждения команда может на том же холсте разложить задачи по колонкам канбан-доски и следить за ходом работы.',
        link: 'https://myboards.ru/', linkText: 'Открыть MyBoards' }
    ];
    D.forEach((item,i) => {
      if (!item.link) return;
      out['bnLabel'+i] = item.ind;
      out['bnTitle'+i] = item.title;
      out['bnLead'+i] = item.lead;
    });
    for (let i=0;i<D.length;i++) out['bnOpen'+i] = e => {
      const currentTarget = e.currentTarget;
      const open = () => self.openDialog('.bnModal',{bnOpen:i},{currentTarget});
      const wave = self.glassWaves?.get(currentTarget);
      if (wave && e.detail && !e.target.closest('.bnBody')) wave(e,open);
      else open();
    };
    out.bnClose = e => {
      const box = document.querySelector('.bnModal');
      if (e.currentTarget.matches('a[href="#contact"]')) {
        box.launcher = null;
        box.close();
        document.querySelector('#contact input[name=fname]').focus({preventScroll:true});
      } else box.close();
    };
    var c = (k == null) ? null : D[k];
    out.bnPublished = !!c?.link;
    out.bnLink = c?.link || '';
    out.bnLinkText = c?.linkText || '';
    out.bnMInd = c ? c.ind : ''; out.bnMTitle = c ? c.title : ''; out.bnMTask = c ? c.task : ''; out.bnMSol = c ? c.sol : ''; out.bnMRes = c ? c.res : '';
    return out;
  }
  // ===== Кейсы: анимации плиток, наклон за курсором, появление на скролле =====
  initCaseGlass(card) {
    const photo = card.querySelector('.bnPhoto img'), glass = card.querySelector('.bnFlutes');
    const ctx = glass.getContext('2d');
    if (!ctx) return () => {};
    // Сохраняем преломлённое изображение. При движении мыши меняется только маска.
    const paint = () => {
      const w = glass.clientWidth, h = glass.clientHeight;
      if (!photo.naturalWidth || !w || !h) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      glass.width = Math.round(w*dpr);
      glass.height = Math.round(h*dpr);
      ctx.scale(dpr,dpr);
      const style = getComputedStyle(photo);
      const fit = style.objectFit === 'contain' ? Math.min : Math.max;
      const scale = fit(w/photo.naturalWidth,h/photo.naturalHeight);
      const iw = photo.naturalWidth*scale, ih = photo.naturalHeight*scale;
      const rib = w/Math.round(w/Math.max(15, Math.min(32,w/21)));
      const soft = document.createElement('canvas');
      soft.width = Math.ceil(w/3); soft.height = Math.ceil(h/4);
      const blur = soft.getContext('2d');
      blur.scale(soft.width/w,soft.height/h);
      blur.imageSmoothingQuality = 'high';
      const [px,py] = style.objectPosition.split(' ').map(parseFloat);
      blur.drawImage(photo,(w-iw)*px/100,(h-ih)*py/100,iw,ih);
      // Каждое ребро сжимает середину кадра и сильнее преломляет края.
      for (let x=0; x<w; x++) {
        const u = ((x+.5)/rib%1)*2-1;
        const shift = (u*.21+u*u*u*.34)*rib;
        const sx = Math.max(0,Math.min(soft.width-1,(x+shift)*soft.width/w));
        ctx.drawImage(soft,sx,0,1,soft.height,x,0,1.1,h);
      }
      const facet = ctx.createLinearGradient(0,0,rib,0);
      for (const [at,color] of [[0,'#000007cc'],[.055,'#00000785'],[.12,'#fff8ed4d'],[.18,'#ffffff0d'],[.34,'#00000614'],[.72,'#08080b40'],[.94,'#00000298'],[1,'#080808aa']]) facet.addColorStop(at,color);
      ctx.fillStyle = '#08090d40';
      ctx.fillRect(0,0,w,h);
      ctx.fillStyle = facet;
      for(let x=0;x<w;x+=rib){ctx.fillRect(0,0,rib+.2,h);ctx.translate(rib,0)}
    };
    const observer = new ResizeObserver(paint);
    observer.observe(glass);
    photo.addEventListener('load',paint);
    let timer;
    const reveal = (event,open) => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches || !photo.naturalWidth) return open();
      if (timer) return;
      const r = card.getBoundingClientRect(), x = event.clientX-r.left, y = event.clientY-r.top;
      card.style.setProperty('--mx',x+'px');
      card.style.setProperty('--my',y+'px');
      const reach = Math.hypot(Math.max(x,r.width-x), Math.max(y,r.height-y));
      card.style.setProperty('--bn-wave', Math.ceil(reach*2)+'px');
      card.classList.add('bnWave');
      timer = setTimeout(() => {
        timer = null;
        card.classList.remove('bnWave');
        if (card.isConnected && !document.querySelector('dialog[open]')) open();
      },330);
    };
    this.glassWaves.set(card,reveal);
    const tap = e => { if (e.target === card) reveal(e, () => {}); };
    if (card.classList.contains('bnCta')) card.addEventListener('click',tap);
    return () => {
      card.removeEventListener('click',tap);
      observer.disconnect();
      photo.removeEventListener('load',paint);
      clearTimeout(timer);
    };
  }

  // Один проход от показателей к стеклу кейсов, без дополнительной высоты прокрутки.
  initCaseEntrance(cards) {
    const company=document.getElementById('company'),cases=document.getElementById('cases');
    const stats=company.querySelector('.coStats'),panel=company.querySelector('.coCard');
    const numbers=[...stats.querySelectorAll('b')],header=cases.querySelector('.bnHead');
    const pair=cards.slice(0,2),photos=pair.map(card=>card.querySelector('.bnPhoto'));
    const bodies=pair.map(card=>card.querySelector('.bnBody'));
    const layer=document.createElement('canvas'),ctx=layer.getContext('2d');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    if(!ctx||reduced.matches)return null;
    const ramp=(a,b,x)=>{
      const t=Math.max(0,Math.min(1,(x-a)/(b-a)));
      return t*t*(3-2*t);
    };
    layer.className='bnRefraction';
    layer.setAttribute('aria-hidden','true');
    let geometry,progress=0,peak=0,done=false;

    function measure(base,h){
      const section=cases.getBoundingClientRect(),cols=pair.map(card=>card.getBoundingClientRect());
      const w=section.width,source=110,top=cols[0].top-base+source;
      const height=top+cols[0].height,dpr=Math.min(1.5,devicePixelRatio||1);
      layer.style.top=(base-source-section.top)+'px';
      layer.style.height=height+'px';
      layer.width=Math.ceil(w*dpr);
      layer.height=Math.ceil(height*dpr);
      ctx.scale(dpr,dpr);
      const ribs=[];
      // Match the pitch of initCaseGlass, including the single-column layout.
      for(const [i,col] of cols.entries()){
        if(Math.abs(col.top-cols[0].top)>2)continue;
        const width=photos[i].clientWidth;
        const count=Math.max(1,Math.round(width/Math.max(15,Math.min(32,width/21))));
        const rib=width/count;
        for(let j=0;j<count;j++){
          const x=col.left-section.left+pair[i].clientLeft+rib*j,u=(x+rib/2)/w;
          const phase=Math.min(1,Math.abs(Math.sin((u-.10)*Math.PI*3))*.62+u*.38);
          ribs.push({x,rib,u,phase});
        }
      }
      geometry={w,h,source,top,height,ribs};
    }

    function glow(x,y,w,h,opacity){
      ctx.save();ctx.translate(x,y);ctx.scale(w,h);
      const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#ffc887');g.addColorStop(.3,'#f58b46aa');g.addColorStop(1,'#da551500');
      ctx.globalAlpha=opacity;ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
    }
    function paint(p){
      const {w,h,source,top,height,ribs}=geometry;
      ctx.clearRect(0,0,w,height);
      numbers.forEach((number,i)=>number.style.backgroundPosition=100*Math.sin(Math.PI*ramp(i*.04,.36+i*.04,p))+'% 50%');
      const title=ramp(.3,.64,p);
      header.style.opacity=title;header.style.translate='0 '+(1-title)*12+'px';
      for(const [i,card] of pair.entries()){
        const t=ramp(.41+i*.055,.88+i*.055,p);
        card.style.opacity=t;
        card.style.clipPath=t<1?'inset(0 0 '+100*(1-t)+'% 0 round 20px)':'';
        bodies[i].style.opacity=ramp(.63,.92,p);
        const photo=photos[i];
        photo.style.scale=1+.075*(1-t);
        photo.style.opacity=.78+.22*t;
      }
      if(p<=0||p>=1)return;
      const fall=top-source;
      for(const {x,rib,u,phase} of ribs){
        const q=ramp(.03+.19*phase,.73+.21*phase,p);
        if(q<=0||q>=1)continue;
        const peak=source+(fall+Math.min(210,h*.28))*q;
        const energy=Math.sin(Math.PI*q)**.75;
        const damp=1-.85*(1-ramp(.12,.3,u))*ramp(.36,.55,p);
        const bright=energy*damp*(.74+.26*Math.cos(u*42-p*9));
        const span=fall*.60+rib*2;
        if(peak<top+10)glow(x+rib*.42,peak,rib*2.8,span*.8,.056*bright);
        ctx.save();ctx.beginPath();ctx.rect(x,source-5,rib,Math.max(1,height-source));ctx.clip();
        const shaft=ctx.createLinearGradient(0,peak-span,0,peak+span*.8);
        shaft.addColorStop(0,'#ce551100');shaft.addColorStop(.36,'#f6802929');shaft.addColorStop(.55,'#ffae54b5');shaft.addColorStop(.67,'#ffdca273');shaft.addColorStop(1,'#ff7d2700');
        ctx.globalAlpha=.37*bright;ctx.fillStyle=shaft;ctx.fillRect(x,source-4,rib*.96,height);
        ctx.globalAlpha=bright;ctx.fillRect(x+rib*.12,source-4,1.2,height);
        ctx.globalAlpha=bright*.27;ctx.fillRect(x+rib*.12,source-4,rib*.13,height);
        ctx.globalAlpha=bright*.44;ctx.fillRect(x+rib*.91,source-4,.65,height);
        ctx.fillStyle='#fff4ce';ctx.globalAlpha=bright*.88;
        ctx.fillRect(x+rib*.12,peak-13,1.05,19);
        ctx.restore();
        if(q<.25)glow(x+rib*.4,source,rib*1.7,9,.33*Math.sin(q*Math.PI*4));
      }
      ctx.globalAlpha=1;
    }

    function finish(){
      if(done)return;
      done=true;
      window.removeEventListener('scroll',update);
      window.removeEventListener('resize',refresh);
      reduced.removeEventListener('change',finish);
      cases.removeEventListener('focusin',finish);
      observer.disconnect();
      layer.remove();
      header.style.removeProperty('opacity');
      header.style.removeProperty('translate');
      stats.classList.remove('coShine');
      numbers.forEach(n=>n.style.removeProperty('background-position'));
      pair.forEach((card,i)=>{
        card.classList.add('in');
        card.style.removeProperty('clip-path');
        card.style.removeProperty('opacity');
        photos[i].style.removeProperty('scale');
        photos[i].style.removeProperty('opacity');
        bodies[i].style.removeProperty('opacity');
      });
      cases.classList.remove('bnEntering');
    }
    function update(){
      if(done)return;
      const h=innerHeight,base=panel.getBoundingClientRect().bottom;
      if(progress>0 && peak-scrollY>4){finish();return}
      if(!geometry && base>h*.78)return;
      const sectionTop=company.getBoundingClientRect().top;
      // Leave the previous number assembly fully visible before starting the shine.
      const start=Math.min(h*.78,base-sectionTop);
      if(base>=start && !progress)return;
      if(!geometry){
        measure(base,h);
        cases.append(layer);
        stats.classList.add('coShine');
      }
      const range=geometry.top-geometry.source+start-h*.36;
      const p=Math.max(progress,(start-base)/Math.max(1,range));
      if(p>=1){finish();return}
      peak=Math.max(peak,scrollY);
      progress=p;
      paint(p);
    }
    function refresh(){geometry=null;update()}
    const observer=new ResizeObserver(refresh);
    observer.observe(panel);
    observer.observe(cases);
    cases.classList.add('bnEntering');
    cases.addEventListener('focusin',finish);
    window.addEventListener('scroll',update,{passive:true});
    window.addEventListener('resize',refresh);
    reduced.addEventListener('change',finish);
    update();
    return finish;
  }

  // От трёх точек на стекле к первому вопросу, один раз за просмотр.
  initFaqEntrance() {
    const cases = document.getElementById('cases'),
      faq = document.getElementById('faq');
    const card = cases.querySelector('#case-contact[data-bn="dialog"]'),
      button = faq?.querySelector('#fq0-q');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    if (!card || !button || reduced.matches || button.getAttribute('aria-expanded') !== 'true') return;
    const art = card.querySelector('.bnLight'),
      first = button.parentElement,
      text = button.firstElementChild;
    const questions = first.parentElement,
      title = questions.previousElementSibling,
      rows = [...questions.children];
    const layer = document.createElement('canvas'),
      ctx = layer.getContext('2d'),
      bubble = document.createElement('div');
    if (!ctx) return;
    layer.className = 'bnDots';
    bubble.className = 'bnTyping';
    for (const el of [layer, bubble]) el.setAttribute('aria-hidden', 'true');
    const clamp = (x) => Math.max(0, Math.min(1, x));
    function ramp(a, b, x) {
      const t = clamp((x - a) / (b - a));
      return t * t * (3 - 2 * t);
    }
    let geo,
      minTop = Infinity,
      minBottom = Infinity,
      progress = 0,
      done = false;
    function measure() {
      const w = cases.clientWidth,
        base = cases.getBoundingClientRect();
      const src = art.getBoundingClientRect(),
        c = card.getBoundingClientRect();
      // Координаты реплики в digital-dialog.svg с учётом object-fit: contain.
      const scale = Math.min(src.width / 1000, src.height / 560),
        sy = src.top + src.height * 0.5 + 44 * scale;
      const sx = src.left + src.width * 0.5 + 129 * scale;
      const b = button.getBoundingClientRect(),
        endX = b.right - 22;
      const origin = sy - base.top - 54,
        foot = c.bottom - base.top - origin,
        ey = b.top - base.top - origin + b.height * 0.5;
      const mobile = w <= 767;
      const destX = endX - 38,
        curveX = c.right - (mobile ? 18 : 23);
      const dockX = mobile ? c.left + c.width * 0.66 : c.left + c.width * 0.2;
      const midY = foot + (faq.getBoundingClientRect().top - c.bottom) * 0.48;
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      let d =
        'M ' +
        sx +
        ' 54 C ' +
        (sx + 85 * scale) +
        ' 70 ' +
        curveX +
        ' 38 ' +
        curveX +
        ' ' +
        foot * 0.51 +
        ' S ' +
        curveX +
        ' ' +
        (foot + 15) +
        ' ' +
        dockX +
        ' ' +
        midY;
      if (mobile)
        d +=
          ' C ' +
          (dockX - 90) +
          ' ' +
          (midY + 24) +
          ' ' +
          endX +
          ' ' +
          (midY - 58) +
          ' ' +
          endX +
          ' ' +
          (midY + 44) +
          ' S ' +
          endX +
          ' ' +
          (ey - 45) +
          ' ' +
          destX +
          ' ' +
          ey;
      else d += ' C ' + (dockX - 155) + ' ' + (midY + 55) + ' ' + (destX - 130) + ' ' + ey + ' ' + destX + ' ' + ey;
      path.setAttribute('d', d);
      const count = 420,
        total = path.getTotalLength(),
        pts = Array.from({ length: count + 1 }, (_, i) => path.getPointAtLength((i * total) / count));
      const dpr = Math.min(1.5, devicePixelRatio || 1),
        height = ey + 115;
      layer.style.top = origin + 'px';
      layer.style.height = height + 'px';
      layer.width = w * dpr;
      layer.height = height * dpr;
      ctx.scale(dpr, dpr);

      geo = { pts, count, w, height, ey, endX, scale, box: b, origin };
    }
    function halo(x, y, r, opacity) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, '#fff1c9');
      g.addColorStop(0.1, '#ffb777cb');
      g.addColorStop(0.38, '#ff8f424a');
      g.addColorStop(1, '#ff7c1800');
      ctx.globalAlpha = opacity;
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    function paint(p) {
      if (!geo) return;
      const { pts, count, w, height, origin, ey, endX, scale, box } = geo;
      ctx.clearRect(0, 0, w, height);
      const expand = ramp(0.575, 0.78, p),
        resolve = ramp(0.65, 0.815, p);
      const showTitle = ramp(0.24, 0.55, p),
        appear = ramp(0.68, 0.808, p);
      title.style.opacity = showTitle;
      title.style.translate = '0 ' + (1 - showTitle) * 14 + 'px';
      first.style.borderTopColor = 'rgba(255,236,203,' + (0.35 * expand * (1 - resolve) + 0.13 * resolve) + ')';
      text.style.opacity = appear;
      text.style.translate = (1 - appear) * 22 + 'px 0';

      first.style.setProperty('--fq-icon', resolve);
      first.style.setProperty('--fq-tint', 'rgba(255,181,107,' + 0.38 * Math.sin(Math.PI * resolve) + ')');
      first.style.setProperty('--fq-turn', 45 * ramp(0.76, 0.91, p) + 'deg');
      const reveal = ramp(0.765, 0.97, p);
      first.style.setProperty('--fq-open', reveal + 'fr');
      first.style.setProperty('--fq-answer', ramp(0.79, 0.95, p));
      for (let i = 1; i < rows.length; i++) {
        const a = ramp(0.71 + i * 0.023, 0.87 + i * 0.023, p);
        rows[i].style.opacity = a;
        rows[i].style.translate = '0 ' + (1 - a) * 12 + 'px';
      }
      questions.style.borderBottomColor = 'rgba(255,255,255,' + 0.13 * reveal + ')';
      const bw = 118 + expand * (box.width - 118),
        bh = 54 + (box.height - 54) * expand;
      Object.assign(bubble.style, {
        top: origin + ey - bh / 2 + 'px',
        left: box.right - bw + 'px',
        width: bw + 'px',
        height: bh + 'px',
        borderRadius: 25 * (1 - expand) + 4 + 'px',
        opacity: ramp(0.425, 0.51, p) * (1 - ramp(0.64, 0.83, p)),
      });
      bubble.style.setProperty('--sheen', 100 * (1 - expand) + '%');
      if (p <= 0.001 || p > 0.93) return;
      function at(u, i) {
        const t = clamp(u),
          n = Math.round(t * count),
          a = pts[n],
          b = pts[Math.min(count, n + 2)],
          c = pts[Math.max(0, n - 2)];
        const tail = Math.atan2(b.y - c.y, b.x - c.x),
          g = ramp(0, 0.16, t) * (1 - ramp(0.83, 1, t)),
          off = i * (4 + 5 * Math.cos(t * 9 + p * 7));
        return [
          a.x + off * Math.sin(tail) * g + i * 90 * scale * (1 - ramp(0, 0.19, t)) + i * 22 * ramp(0.84, 1, t),
          a.y - off * Math.cos(tail) * g + i * 9 * scale * (1 - ramp(0, 0.19, t)),
        ];
      }
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = -1; i <= 1; i++) {
        const u = ramp(0.04 + (1 - i) * 0.026, 0.44 + (1 - i) * 0.029, p),
          amp = ramp(0, 0.07, p) * (1 - ramp(0.57, 0.675, p));
        const tail = 0.33 * ramp(0, 0.14, p) * (1 - ramp(0.42, 0.565, p));
        if (tail > 0.001) {
          for (let n = 0; n < 68; n++) {
            const z = n / 68,
              t = u - z * tail;
            if (t < 0) break;
            const [x, y] = at(t, i),
              [a, b] = at(Math.max(0, t - tail / 68), i);
            ctx.strokeStyle = i === 1 ? '#fff1d6' : i === 0 ? '#ffb262' : '#ec863f';
            ctx.globalAlpha = 0.85 * amp * (1 - z) ** 1.7;
            ctx.lineWidth = 1.45 - z * 0.92;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(a, b);
            ctx.stroke();
            if (n % 3 === 0) halo(x, y, 15, 0.105 * amp * (1 - z));
            if (n % 2 === 0) {
              ctx.globalAlpha = 0.7 * (1 - z) * amp;
              ctx.fillStyle = '#ffc893';
              ctx.beginPath();
              ctx.arc(
                x + Math.sin(n * 678 + i) * z * 18,
                y + Math.cos(n * 103 + i) * z * 23,
                1.1 * (1 - z * 0.6),
                0,
                Math.PI * 2,
              );
              ctx.fill();
            }
          }
        }
        const [x0, y0] = at(u, i),
          x = x0 + (endX - x0) * expand,
          y = y0 - Math.sin(Math.PI * ramp(0.448 + 0.03 * (i + 1), 0.562 + 0.03 * (i + 1), p)) * 6;
        halo(x, y, 30, amp * 0.9);
        ctx.fillStyle = '#ffe1bb';
        ctx.globalAlpha = amp;
        ctx.beginPath();
        ctx.arc(x, y, 3 + 2 * ramp(0.39, 0.49, p), 0, Math.PI * 2);
        ctx.fill();
      }
      halo(endX, ey, 65, 0.72 * Math.sin(Math.PI * resolve));
      ctx.restore();
    }

    function finish() {
      if (done) return;
      done = true;
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', refresh);
      reduced.removeEventListener('change', finish);
      faq.removeEventListener('focusin', finish);
      faq.removeEventListener('click', finish, true);
      observer.disconnect();
      layer.remove();
      bubble.remove();
      if (!faq.classList.contains('fqEntering')) return;
      faq.classList.remove('fqEntering');
      for (const el of [title, text, ...rows.slice(1)]) {
        el.style.removeProperty('opacity');
        el.style.removeProperty('translate');
      }
      for (const prop of ['--fq-icon', '--fq-tint', '--fq-turn', '--fq-open', '--fq-answer', 'border-top-color'])
        first.style.removeProperty(prop);
      questions.style.removeProperty('border-bottom-color');
    }
    function update() {
      if (done) return;
      // Сворачивание предыдущих сцен меняет scrollY даже при неподвижном FAQ.
      const faqTop = faq.getBoundingClientRect().top;
      const bottom = card.getBoundingClientRect().bottom,
        h = innerHeight;
      // При выравнивании якоря карточка остаётся на месте, а FAQ смещается.
      // Возврат вверх двигает оба блока вниз одновременно.
      if (faqTop > minTop + 4 && bottom > minBottom + 4) return finish();
      if (!progress && bottom >= h * 0.79) return;
      const top = button.getBoundingClientRect().top;
      if (location.hash === '#faq' || top <= h * 0.26) return finish();
      if (!geo) {
        measure();
        cases.append(layer, bubble);
        faq.classList.add('fqEntering');
      }
      // Небольшое замедление на индикаторе набора без дополнительной прокрутки.
      const t = clamp((h * 0.79 - bottom) / Math.max(1, h * 0.53 + top - bottom));
      const p = t + 0.066 * (ramp(0.015, 0.4, t) - 2 * ramp(0.4, 0.67, t) + ramp(0.67, 1, t));
      minTop = Math.min(minTop, faqTop);
      minBottom = Math.min(minBottom, bottom);
      progress = Math.max(progress, p);
      paint(progress);
    }
    function refresh() {
      geo = null;
      minTop = minBottom = Infinity;
      update();
    }
    const observer = new ResizeObserver(refresh);
    for (const el of [art, button, cases]) observer.observe(el);
    faq.addEventListener('focusin', finish);
    faq.addEventListener('click', finish, true);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', refresh);
    reduced.addEventListener('change', finish);
    update();
    return finish;
  }

  // Четыре линии от последнего вопроса до подчёркиваний полей.
  initContactLines() {
    const faq = document.getElementById('faq'),
      contact = document.getElementById('contact');
    const list = faq?.querySelector('#fq0-q')?.parentElement.parentElement;
    const form = contact?.querySelector('form'),
      link = faq?.querySelector('a[href="#contact"]');
    const reduced = matchMedia('(prefers-reduced-motion:reduce)');
    if (
      !list ||
      !form ||
      !link ||
      reduced.matches ||
      location.hash === '#contact' ||
      contact.contains(document.activeElement)
    )
      return;
    const intro = contact.firstElementChild.firstElementChild;
    const fields = [...form.querySelectorAll('.fld')],
      inputs = [...form.querySelectorAll('input.inp')];
    const grid = fields[0]?.parentElement;
    const upper = [...intro.children],
      rest = [...form.children].filter((el) => el !== grid);
    const canvas = document.createElement('canvas'),
      c = canvas.getContext('2d');
    if (!c || inputs.length !== 4) return;
    canvas.className = 'contactLines';
    canvas.setAttribute('aria-hidden', 'true');
    const events = new AbortController(),
      { signal } = events;
    let scene,
      progress = 0,
      frame = 0,
      previousY = scrollY;
    const clamp = (x) => Math.max(0, Math.min(x, 1)),
      ease = (x) => x * x * (3 - 2 * x),
      ramp = (a, b, s) => ease(clamp((s - a) / (b - a))),
      mix = (x, y, t) => x + (y - x) * t;

    function measure(bottom) {
      const w = document.documentElement.clientWidth,
        h = innerHeight,
        dpr = Math.min(devicePixelRatio, 2),
        mobile = w <= 767;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      const r = list.getBoundingClientRect();
      const rects = inputs.map((el) => {
        const b = el.getBoundingClientRect();
        return { x: b.left, end: b.right, y: b.bottom - bottom - 1 };
      });
      const ty = rects[0].y,
        seam = contact.getBoundingClientRect().top - bottom;
      const curves = rects.map((b, i) => {
        const route = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const offset = i - 1.5,
          sx = r.left + r.width * (mobile ? 0.56 : 0.32);
        let d = `M ${r.right} 0 H ${sx}`;
        if (mobile) {
          // На телефоне ведём линии за текстом по правому краю, затем к полям справа налево.
          const bend = seam + offset * 13, edge = w - 12 - offset * 4.8;
          d += ` C ${w*.035} 0 ${w*.06} ${bend} ${w*.47} ${bend+26}
                 S ${edge} ${ty*.39} ${edge} ${ty*.57}
                 C ${edge} ${ty*.77} ${edge} ${b.y} ${b.end-34} ${b.y} H ${b.x}`;
        } else {
          const crest = seam*1.27 + offset*17, right = w*.71 + offset*24;
          const turn = b.x - Math.min(w*.055, 73);
          d += ` C ${w*.26-offset*16} 0 ${w*.185-offset*20} ${crest+seam*.28} ${w*.42} ${crest}
                 S ${right} ${seam*.53+offset*10} ${right} ${ty*.46+offset*15}
                 C ${right} ${ty*.64+offset*16} ${turn} ${b.y-69} ${turn} ${b.y-38}
                 Q ${turn} ${b.y} ${b.x} ${b.y} H ${b.end}`;
        }
        route.setAttribute('d', d);
        const length = route.getTotalLength(),
          n = Math.ceil(length / 3);
        const points = Array.from({ length: n + 1 }, (_, j) => route.getPointAtLength((j * length) / n));
        return { points, n, length, runIn: r.right - sx, runOut: b.end - b.x - (mobile ? 34 : 0) };
      });

      // К моменту остановки у заголовка формы должны быть видны все поля.
      const margin = parseFloat(getComputedStyle(contact).scrollMarginTop)||0;
      const landing = Math.min(ty - h * (mobile ? 0.36 : 0.29), seam - margin - 2);
      scene = { w, h, mobile, curves, distance: Math.max(200, h * 0.72 + landing) };
    }
    const inks = ['#fff1e2', '#ffd190', '#f19e65', '#ffc096'];
    function stroke(curve, i, v) {
      const { points, n, length, runIn, runOut } = curve;
      const delay = i * 0.014,
        t = clamp((v - delay) / 0.95);
      const landing = 0.685 + i * 0.024,
        bend = length - runOut;
      // Последний отрезок каждой линии замедляется над полем.
      const at =
        t < 0.2
          ? (runIn * t) / 0.2
          : t < landing
            ? mix(runIn, bend, (t - 0.2) / (landing - 0.2))
            : bend + runOut * (1 - (1 - clamp((t - landing) / 0.188)) ** 1.65);
      const settled = ramp(landing, landing + 0.19, t);
      const fade = ramp(0, 0.06, t) * (1 - ramp(landing + 0.09, landing + 0.22, t));
      inputs[i].style.borderBottomColor = 'rgba(244,243,239,' + 0.3 * settled + ')';
      if (fade <= 0) return;
      const size = (scene.mobile ? 325 : 660) * (1 - 0.24 * settled);
      const head = (at * n) / length,
        span = (size * n) / length;
      const strength = fade * (0.26 + 0.74 * ramp(0.13, 0.32, t));
      // Непрерывные штрихи смягчают свечение на поворотах.
      c.strokeStyle = inks[i];
      const point = (t) => {
        const j = Math.min(n - 1, Math.floor(t));
        return [mix(points[j].x, points[j + 1].x, t - j), mix(points[j].y, points[j + 1].y, t - j)];
      };
      for (const [width, alpha, steps] of [
        [18, 0.033, 3],
        [7, 0.11, 5],
        [i === 1 ? 1.8 : 1.35, 0.98, 22],
      ]) {
        c.lineWidth = width;
        c.globalAlpha = (strength * alpha) / steps;
        for (let j = 0; j < steps; j++) {
          const f = (j + 0.5) / steps;
          const from = Math.max(0, head - span * (1 - 0.78 * mix(ease(f), f, 0.65)));
          const to = Math.min(n, head - span * 0.047 * f);
          if (to <= from) continue;
          c.beginPath();
          c.moveTo(...point(from));
          for (let k = Math.floor(from) + 1; k < to; k++) c.lineTo(points[k].x, points[k].y);
          c.lineTo(...point(to));
          c.stroke();
        }
      }
    }
    function show(el, t) {
      el.style.opacity = t;
      el.style.translate = '0 ' + (1 - t) * 10 + 'px';
    }
    function draw(v, bottom) {
      const { w, h, mobile, curves } = scene;
      c.clearRect(0, 0, w, h);
      c.save();
      c.translate(0, bottom);
      c.globalCompositeOperation = 'lighter';
      c.lineCap = 'round';
      c.lineJoin = 'round';
      curves.forEach((curve, i) => stroke(curve, i, v));
      c.restore();
      upper.forEach((el, i) =>
        show(el, ramp((mobile ? 0.46 : 0.545) + 0.045 * i, (mobile ? 0.665 : 0.805) + 0.045 * i, v)),
      );
      fields.forEach((el, i) => (el.style.opacity = ramp(0.715 + i * 0.03, 0.835 + i * 0.03, v)));
      rest.forEach((el) => (el.style.opacity = ramp(0.88, 1, v)));
    }

    function finish() {
      if (signal.aborted) return;
      events.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      if (!canvas.isConnected) return;
      canvas.remove();
      contact.classList.remove('linesEntering');
      for (const el of [...upper, ...fields, ...rest]) el.style.removeProperty('opacity');
      for (const el of upper) el.style.removeProperty('translate');
      for (const el of inputs) el.style.removeProperty('border-bottom-color');
    }
    function update() {
      if (signal.aborted) return;
      const y = scrollY;
      if (progress > 0 && previousY - y > 4) return finish();
      previousY = progress ? Math.max(y, previousY) : y;
      const bottom = list.getBoundingClientRect().bottom - 1;
      const travel = innerHeight * 0.72 - bottom;
      if (travel <= 0 && !scene) return;
      if (contact.getBoundingClientRect().bottom <= 0) return finish();
      if (!scene) measure(bottom);
      const next = travel / scene.distance;
      if (next >= 1) return finish();
      if (!canvas.isConnected) {
        document.body.append(canvas);
        contact.classList.add('linesEntering');
      }
      progress = Math.max(progress, next);
      draw(progress, bottom);
    }
    function resize() {
      scene = null;
      previousY = scrollY;
      update();
    }
    // Только кнопка под заголовком FAQ запускает плавную прокрутку к форме.
    function follow(e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) return;
      if (frame) {
        finish();
        return;
      }
      const from = scrollY,
        bottom = list.getBoundingClientRect().bottom - 1;
      if (!scene) measure(bottom);
      const distance = bottom - innerHeight * 0.72 + scene.distance;
      if (distance < 1) {
        finish();
        return;
      }
      e.preventDefault();
      history.pushState(null, '', '#contact');
      const start = performance.now();
      const duration = 2700 * (1 - progress);
      function step(now) {
        const t = clamp((now - start) / duration);
        window.scrollTo({ top: from + distance * ease(t), behavior: 'instant' });
        if (t < 1) frame = requestAnimationFrame(step);
        else {
          finish();
          if (e.detail === 0) inputs[0].focus({ preventScroll: true });
        }
      }
      frame = requestAnimationFrame(step);
    }
    const observer = new ResizeObserver(resize);
    for (const el of [contact, grid, inputs[0]]) observer.observe(el);
    const passive = { passive: true, signal };
    window.addEventListener('scroll', update, passive);
    window.addEventListener('resize', resize, passive);
    for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      window.addEventListener(
        type,
        () => {
          if (frame) finish();
        },
        passive,
      );
    }
    window.addEventListener(
      'hashchange',
      () => {
        if (frame || location.hash === '#contact') finish();
      },
      { signal },
    );
    reduced.addEventListener('change', finish, { signal });
    link.addEventListener('click', follow, { signal });
    form.addEventListener('focusin', finish, { signal });
    form.addEventListener('pointerdown', finish, passive);
    form.addEventListener('submit', finish, { signal });
    update();
    return finish;
  }

  // Из разделителя под формой свет переходит в пять фотографий.
  initDirectionEntrance() {
    const section = document.getElementById('xsell'),
      grid = document.getElementById('xsGrid');
    const reduce = matchMedia('(prefers-reduced-motion:reduce)');
    if (!grid || !section || reduce.matches || location.hash === '#xsell' || section.contains(document.activeElement))
      return;
    const head = section.querySelector('.mCol'),
      footer = grid.nextElementSibling,
      cards = [...grid.children];
    if (!head || !footer || !cards.length) return;
    const canvas = document.createElement('canvas'),
      ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.className = 'xsBeams';
    canvas.setAttribute('aria-hidden', 'true');
    const events = new AbortController(),
      { signal } = events;
    const clamp = (x) => Math.min(1, Math.max(0, x)),
      ease = (x) => x * x * (3 - 2 * x),
      ramp = (a, b, x) => ease(clamp((x - a) / (b - a)));
    const mix = (a, b, u) => a + (b - a) * u;
    let scene,
      peak = 0,
      position = 0;
    // Все координаты отсчитываются от разделителя, в том числе после изменения высоты формы.
    function measure(top) {
      const w = document.documentElement.clientWidth,
        h = innerHeight,
        px = Math.min(2, devicePixelRatio || 1),
        mobile = w <= 767;
      const rects = cards.map((card) => {
        const b = card.getBoundingClientRect();
        return { x: b.left, y: b.top - top, w: b.width, h: b.height, cx: b.left + b.width / 2 };
      });
      const last = rects.at(-1),
        two = !mobile && last.y > rects[0].y + 10;
      const margin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
      const from = -h * 0.86,
        end = mobile ? last.y + last.h - h * 0.74 : -margin;
      scene = { w, h, from, end, rects, mobile, two };
      canvas.width = Math.round(w * px);
      canvas.height = Math.round(h * px);
      ctx.setTransform(px, 0, 0, px, 0, 0);
    }
    function glow(x, y, rx, ry, a, col = '#ffae60') {
      if (a <= 0 || rx <= 0 || ry <= 0) return;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(rx, ry);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, '#fff2d5');
      g.addColorStop(0.15, col + 'b0');
      g.addColorStop(0.5, col + '33');
      g.addColorStop(1, col + '00');
      ctx.fillStyle = g;
      ctx.globalAlpha = clamp(a);
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }
    function ray(x, y, X, Y, strength, stops, width = 1) {
      if (strength <= 0.001 || Math.hypot(X - x, Y - y) < 0.25) return;
      const color = ctx.createLinearGradient(x, y, X, Y);
      stops.forEach(([p, c]) => color.addColorStop(p, c));
      ctx.globalAlpha = clamp(strength);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(X, Y);
      ctx.stroke();
    }
    const silk = [
      [0, '#ff9c4900'],
      [0.38, '#ffb25963'],
      [0.83, '#ffb972'],
      [1, '#fff5da'],
    ];
    const glass = [
      [0, '#ff9b4800'],
      [0.14, '#ffb46b'],
      [0.46, '#fff7ed'],
      [0.87, '#ffc88b'],
      [1, '#ff9e4f00'],
    ];
    function expose(card, b, q, mobile) {
      // На телефоне фотографии открываются по высоте, на широком экране — по ширине.
      const length = mobile ? b.w : b.h,
        across = mobile ? b.h : b.w;
      const rise = ramp(0.07, 0.52, q),
        open = ramp(0.41, 0.89, q),
        fade = ramp(0.04, 0.16, q) * (1 - ramp(0.57, 0.97, q));
      const slice = mix(1, across * 0.065, ramp(0.22, 0.52, q));
      const half = mix(slice / 2, across / 2, open),
        border = across / 2 - half;
      let a = (1 - rise) * length,
        z = 0;
      if (mobile) {
        a /= 2;
        z = a;
      }
      card.style.clipPath =
        q >= 0.89
          ? 'none'
          : mobile
            ? 'inset(' + border + 'px ' + z + 'px ' + border + 'px ' + a + 'px round 12px)'
            : 'inset(0 ' + border + 'px ' + a + 'px ' + border + 'px round 12px)';
      const labels = ramp(0.8, 0.988, q);
      card.style.setProperty('--details', labels);
      card.style.setProperty('--shift', 10 * (1 - labels) + 'px');
      card.style.setProperty('--shade', 0.32 + 0.68 * open);
      card.style.setProperty('--zoom', 1 + 0.115 * (1 - open));
      card.classList.toggle('xsShown', q >= 0.98);
      if (fade < 0.001) return;
      ctx.save();
      ctx.beginPath();
      ctx.rect(b.x - 8, b.y - 12, b.w + 16, b.h + 24);
      ctx.clip();
      if (mobile) {
        ctx.translate(b.x, b.y + b.h / 2);
        ctx.transform(0, 1, 1, 0, 0, 0);
      } else ctx.translate(b.cx, b.y);
      const top = mobile ? a : 0,
        bottom = mobile ? length - z : length - a;
      const beam = fade * (1 - ramp(0.3, 0.58, q));
      ray(0, top, 0, bottom, beam, glass, 1.65);
      glow(0, (top + bottom) / 2, 30, (bottom - top) * 0.85, beam * 0.54);
      const shine = fade * ramp(0.25, 0.46, q);
      for (const side of [-1, 1]) {
        const x = side * half;
        ray(x, top, x, bottom, 0.84 * shine, glass, 1.2);
        ray(x, top, x, bottom, 0.16 * shine, glass, 5);
        glow(x, mix(top, bottom, 0.28 + 0.37 * open), 18, (bottom - top) * 0.69, shine * 0.32);
      }
      if (!mobile) {
        glow(0, bottom, 56, 5, beam * 0.93);
        glow(0, bottom, 14, 14, beam * 0.76);
      } else {
        glow(0, top, 14, 10, beam * 0.7);
        glow(0, bottom, 14, 10, beam * 0.7);
      }
      ctx.restore();
    }
    function paint(p, top) {
      const { w, h, rects, from, end, mobile, two } = scene;
      const scroll = mix(from, end, p);
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.translate(0, top);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      const progress = mobile ? (scroll - from) / h : p;
      const surge = ramp(0, 0.31, progress),
        heat = ramp(0, 0.045, progress) * (1 - ramp(0.22, 0.47, progress));
      glow(w / 2, 0, w * 0.38, 64, heat * 0.38);
      for (const side of [-1, 1]) {
        const x = (w / 2) * (1 + side * surge),
          back = mix(w / 2, x, ramp(0.15, 0.47, progress));
        ray(back, 0, x, 0, heat, silk, 1.55);
        glow(x, 0, 98, 5, heat * 0.84);
        glow(x, 0, 25, 19, heat * 0.57);
      }
      const title = ramp(mobile ? 0.26 : 0.39, mobile ? 0.46 : 0.66, progress);
      head.style.opacity = title;
      head.style.translate = '0 ' + (1 - title) * 9 + 'px';
      let lastProgress = 0;
      rects.forEach((b, i) => {
        const distance = Math.abs(b.cx - w * 0.5) / (w * 0.5);
        const offset = 0.038 + distance * 0.165;
        let q;
        if (mobile) {
          const finishAt = Math.min(end - 26, b.y - 0.41 * h);
          const startAt = Math.min(finishAt - 0.29 * h, b.y - 0.84 * h);
          q = (scroll - startAt) / (finishAt - startAt);
        } else {
          const second = two && i >= 2;
          const begin = 0.18 + offset + (second ? 0.13 : 0);
          q = (p - begin) / ((two ? 0.965 : 0.935) + distance * 0.06 - begin);
          if (!second) {
            const fall = ramp(offset, begin + 0.065, p),
              tail = ramp(begin - 0.06, begin + 0.25, p);
            const strength = ramp(offset - 0.018, offset + 0.04, p) * (1 - ramp(begin + 0.015, begin + 0.21, p));
            const y1 = b.y * tail,
              y2 = b.y * fall;
            ray(b.cx, y1, b.cx, y2, 0.85 * strength, silk, 1.15);
            glow(b.cx, 0, 45, 5, strength * (1 - tail));
            glow(b.cx, y2, 11, 13, strength * 0.67);
            glow(b.cx, b.y, 60, 8, strength * fall * 0.78);
          }
        }
        lastProgress = q;
        expose(cards[i], b, clamp(q), mobile);
      });
      ctx.restore();
      const more = ramp(0.78, 1, lastProgress);
      footer.style.opacity = more;
      footer.style.translate = '0 ' + (1 - more) * 10 + 'px';
    }

    function finish() {
      if (signal.aborted) return;
      events.abort();
      observer.disconnect();
      section.classList.remove('xsOpening');
      if (!canvas.isConnected) return;
      canvas.remove();
      for (const card of cards) {
        card.classList.remove('xsShown');
        for (const key of ['clip-path', '--details', '--shift', '--shade', '--zoom']) card.style.removeProperty(key);
      }
      for (const el of [head, footer]) {
        el.style.removeProperty('opacity');
        el.style.removeProperty('translate');
      }
    }
    function update() {
      if (signal.aborted) return;
      if (location.hash === '#xsell' || (position > 0 && peak - scrollY > 5)) return finish();
      const top = section.getBoundingClientRect().top;
      if (!position && top >= innerHeight * 0.86) return;
      if (top + section.offsetHeight <= 0) return finish();
      if (!scene) {
        if (!canvas.isConnected) document.body.append(canvas);
        measure(top);
      }
      const p = (-top - scene.from) / (scene.end - scene.from);
      if (p >= 0.999) return finish();
      peak = Math.max(peak, scrollY);
      position = Math.max(position, p);
      paint(position, top);
    }
    function refresh() {
      scene = null;
      peak = scrollY;
      update();
    }
    // Скрываем карточки до первого кадра, пока разделитель входит в экран.
    section.classList.add('xsOpening');
    const observer = new ResizeObserver(refresh);
    observer.observe(grid);
    observer.observe(section);
    window.addEventListener('scroll', update, { passive: true, signal });
    window.addEventListener('resize', refresh, { signal });
    window.addEventListener('hashchange', update, { signal });
    section.addEventListener('focusin', finish, { signal });
    reduce.addEventListener('change', finish, { signal });
    update();
    return finish;
  }

  // Из разделителя между направлениями и подвалом собирается знак Ростеха.
  initFooterEntrance() {
    const section = document.getElementById('xsell');
    const footer = document.querySelector('footer');
    const logo = footer?.querySelector('img[src$="logo_white.png"]');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    if (!section || !logo || reduce.matches || footer.contains(document.activeElement)) return;

    const events = new AbortController(), { signal } = events;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.className = 'xsSignature';
    canvas.setAttribute('aria-hidden','true');
    const effects = [];
    let lastY = scrollY, peak = 0, frame = 0, armed = false;
    function finish() {
      events.abort();
      cancelAnimationFrame(frame);
      for (const effect of effects) effect.cancel();
      footer.classList.remove('xsSigning');
      canvas.remove();
    }

    function play() {
      const box = footer.getBoundingClientRect(), mark = logo.getBoundingClientRect();
      const unit = mark.width / 899, left = mark.left - box.left, top = mark.top - box.top;
      if (!unit || !logo.naturalWidth || top < 32) return finish();
      const width = box.width, inset = 32, height = inset + top + mark.height + 18;
      const dpr = Math.min(2,devicePixelRatio || 1);
      canvas.width = Math.ceil(width*dpr);
      canvas.height = Math.ceil(height*dpr);
      canvas.style.height = height+'px';
      ctx.setTransform(dpr,0,0,dpr,0,inset-1);
      footer.append(canvas);
      // Центры шести квадратов в исходном logo_white.png (899 × 200).
      const tiles = [[27,27],[94,27],[162,27],[94,94],[162,94],[162,162]];
      const smooth = (a,b,v) => {
        const x = Math.max(0,Math.min(1,(v-a)/(b-a)));
        return x*x*(3-2*x);
      };
      function light(x,y,w,h,a) {
        ctx.save();
        ctx.translate(x,y);
        ctx.scale(w,h);
        const glow = ctx.createRadialGradient(0,0,0,0,0,1);
        glow.addColorStop(0,'#ffe2ae');
        glow.addColorStop(.22,'#f19e6580');
        glow.addColorStop(1,'#f19e6500');
        ctx.globalAlpha = a;
        ctx.fillStyle = glow;
        ctx.fillRect(-1,-1,2,2);
        ctx.restore();
      }
      // Сначала виден только знак, затем открывается надпись оригинального логотипа.
      effects.push(logo.animate([
        {opacity:0,clipPath:'inset(0 77% 0 0)'},
        {opacity:1,clipPath:'inset(0 77% 0 0)',offset:.19},
        {opacity:1,clipPath:'inset(0 0 0 0)'}
      ],{delay:1080,duration:560,fill:'both',easing:'cubic-bezier(.22,.7,.24,1)'}));
      const row = logo.parentElement.parentElement;
      [logo.nextElementSibling,row.lastElementChild].forEach((el,i)=>{
        if (el) effects.push(el.animate([{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],
          {delay:440+i*110,duration:760,easing:'cubic-bezier(.2,.7,.2,1)',fill:'both'}));
      });

      const start = performance.now();
      function draw(now) {
        const ms = now-start;
        if (ms >= 1640) return finish();
        ctx.clearRect(0,1-inset,width,height);
        const fade = 1-smooth(1030,1270,ms);
        ctx.globalCompositeOperation = 'lighter';
        const front = width*(1-smooth(-120,850,ms));
        light(front,0,width*.32,3,.72*fade);
        light(front,0,width*.19,29,.22*fade);
        tiles.forEach(([cx,cy],i)=>{
          const t = (ms-i*43)/850;
          if (t<0 || t>1.4) return;
          const x = left+cx*unit, y = top+cy*unit;
          // След тянется вдоль стыка и мягко поворачивает к своей ячейке.
          const point = u => {
            const k = 1-Math.min(1,Math.max(0,u));
            const bend = smooth(.4,1,u);
            return [x+(width-x)*k*k, y*bend*bend + (i-2.5)*4*Math.sin(Math.PI*u)*Math.sin(5*u)];
          };
          const trail = fade*(1-smooth(.87,1.28,t));
          const [px,py] = point(Math.min(t,1));
          ctx.fillStyle = '#ffd190';
          for(let j=1;j<=56;j++) {
            const u = t-j*.0055;
            if (u<0 || u>1) continue;
            const [sx,sy] = point(u);
            const flicker = Math.sin(j*73+i*11);
            const size = 1.1+flicker*.66;
            ctx.globalAlpha = trail*(1-j/57)*.84;
            ctx.fillRect(sx,sy+flicker*j*.21,size,size);
          }
          light(px,py,27,14,.38*trail);
          light(px,py,7,6,.85*trail);
          const size = 2+(54*unit-2)*smooth(.74,1,t);
          ctx.globalAlpha = fade;
          ctx.fillStyle = t>.96?'#fff1e2':'#ffd190';
          ctx.fillRect(px-size/2,py-size/2,size,size);
        });
        light(left+95*unit,top+90*unit,96,60,.32*smooth(760,1050,ms)*(1-smooth(1050,1570,ms)));
        frame = requestAnimationFrame(draw);
      }
      frame = requestAnimationFrame(draw);
    }

    function update() {
      const down = scrollY > lastY;
      lastY = scrollY;
      if (armed && peak-scrollY>5) {
        if (frame) return finish();
        footer.classList.remove('xsSigning');
        armed = false;
      }
      if (!down) return;
      peak = scrollY;
      if (frame) return;
      const edge = footer.getBoundingClientRect().top;
      if (edge >= innerHeight-8) return;
      if (edge < 0) return finish();
      if (!armed) {
        armed = true;
        footer.classList.add('xsSigning');
      }
      if (logo.getBoundingClientRect().top < innerHeight-32) play();
    }
    window.addEventListener('scroll',update,{passive:true,signal});
    window.addEventListener('resize',()=>{ if (armed) finish(); },{signal});
    footer.addEventListener('focusin',finish,{signal});
    reduce.addEventListener('change',finish,{signal});
    return finish;
  }

  initDirectionVideos() {
    const events = new AbortController();
    const { signal } = events;
    const motion = matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)');
    const videos = document.querySelectorAll('#xsGrid .xpVid');
    for (const video of videos) {
      const card = video.closest('.xp');
      const stop = () => {
        video.pause();
        video.classList.remove('isPlaying');
      };
      card.addEventListener('mouseenter', () => {
        if (!motion.matches) return;
        video.muted = true;
        video.play().catch(() => {}); // При отказе браузера остаётся фотография.
      }, { signal });
      video.addEventListener('playing', () => {
        if (!video.paused) video.classList.add('isPlaying');
      }, { signal });
      card.addEventListener('mouseleave', stop, { signal });
      motion.addEventListener('change', stop, { signal });
      signal.addEventListener('abort', stop);
    }
    return () => events.abort();
  }

  bnInit() {
    if (new URLSearchParams(location.search).get('v') === 'orb5') {
      const card = document.getElementById('case-contact');
      card.dataset.bn = 'orbit';
      const art = card.querySelector('.bnLight img');
      art.width = 800;
      art.height = 800;
      art.src = '/assets/digital-orb.svg';
    }
    this.glassWaves = new WeakMap();
    const disposeGlass = Array.from(document.querySelectorAll('#cases .bnPhoto'), photo => this.initCaseGlass(photo.closest('.bnCard')));
    var cards = [].slice.call(document.querySelectorAll('#cases .bnCard')); if (!cards.length) return;
    var self = this, reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var touch = window.matchMedia && window.matchMedia('(hover: none)').matches;
    const stopEntrance = this.initCaseEntrance(cards);
    const stopFaq = this.initFaqEntrance();
    this.stopGlass = () => {
      stopFaq?.();
      stopEntrance?.();
      disposeGlass.forEach(dispose => dispose());
    };
    const remaining = stopEntrance ? cards.slice(2) : cards;
    if ('IntersectionObserver' in window && !reduced) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.boundingClientRect.top <= 0) {
            // A deep link can skip the cases. They should already be readable on the way back.
            e.target.style.transition = 'none';
            e.target.classList.add('in');
            requestAnimationFrame(() => requestAnimationFrame(() => e.target.style.removeProperty('transition')));
          } else if (e.isIntersecting) {
            setTimeout(() => e.target.classList.add('in'), (cards.indexOf(e.target) % 3) * 120);
          } else return;
          io.unobserve(e.target);
        });
      }, { rootMargin: '100000px 0px 0px', threshold: 0.2 });
      remaining.forEach(function (c) { io.observe(c); });
    } else remaining.forEach(function (c) { c.classList.add('in'); });
    var T = cards.map(function (c) { return { el: c, cv: c.querySelector('.bnCv'), kind: c.getAttribute('data-bn'), sp: 1, hov: false, ph: 0 }; });
    if (!touch && !reduced) T.forEach(function (o) {
      o.el.addEventListener('pointermove', function (e) {
        var r = o.el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        o.el.style.setProperty('--ry', ((x - 0.5) * 7).toFixed(2) + 'deg'); o.el.style.setProperty('--rx', ((0.5 - y) * 6).toFixed(2) + 'deg');
        o.el.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); o.el.style.setProperty('--my', (o.kind === 'kpi' || o.kind === 'quality' || o.kind === 'orbit' || o.kind === 'dialog') ? (e.clientY - r.top) + 'px' : (y * 100).toFixed(1) + '%'); o.hov = true;
      });
      o.el.addEventListener('pointerleave', function () { o.el.style.setProperty('--ry', '0deg'); o.el.style.setProperty('--rx', '0deg'); o.hov = false; });
    });
    var spr = document.createElement('canvas'); spr.width = spr.height = 64;
    var sg = spr.getContext('2d'), gr = sg.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,241,226,1)'); gr.addColorStop(0.2, 'rgba(255,209,144,.8)'); gr.addColorStop(0.5, 'rgba(241,158,101,.25)'); gr.addColorStop(1, 'rgba(241,158,101,0)');
    sg.fillStyle = gr; sg.fillRect(0, 0, 64, 64);
    var seed = 21; function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    var R = []; for (var i = 0; i < 400; i++) R.push([rand(), rand(), rand(), rand()]);
    function dot(ctx, x, y, s, a, col) { ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, s, 0, 6.2832); ctx.fill(); }
    function glow(ctx, x, y, g, a) { ctx.globalAlpha = a; ctx.drawImage(spr, x - g / 2, y - g / 2, g, g); }
    var DRAW = {
      // Световой импульс по трём точкам в реплике.
      dialog(ctx,W,H,t) {
        const scale = Math.min(W/1000,H/560);
        ctx.save();
        ctx.translate(W*.5+129*scale,H*.5+44*scale);
        ctx.scale(scale,scale);
        ctx.rotate(7*Math.PI/180);
        ctx.globalCompositeOperation='lighter';
        for (let i=0;i<3;i++) {
          const light=Math.max(0,Math.cos(t*3.2-i*.85))**4;
          glow(ctx,(i-1)*90,0,150,.14+.85*light);
        }
        ctx.restore();
      },
      // медленная орбита точек за призывом
      orbit: function (ctx, W, H, t) {
        const unit = Math.min(W,H), radius = unit*.2875;
        const rx = Math.min(W*.44,unit*.61), ry = radius*.44;
        ctx.save();
        ctx.translate(W*.5,H*.5);
        ctx.rotate(-.33);
        ctx.globalCompositeOperation = 'lighter';
        const point = (a,spread) => [Math.cos(a)*rx*spread, Math.sin(a)*ry*spread];
        const behind = (x,y) => y < 0 && x*x+y*y < radius*radius;
        const cut = Math.acos(Math.sqrt((radius*radius-ry*ry)/(rx*rx-ry*ry)));
        ctx.strokeStyle = 'rgba(255,225,185,.46)';
        ctx.lineWidth = .8;
        ctx.beginPath();
        ctx.ellipse(0,0,rx,ry,0,-cut,Math.PI+cut);
        ctx.stroke();
        for (let k=0;k<140;k++) {
          const r=R[k+150], a=r[0]*Math.PI*2+t*(.12+r[1]*.1);
          const [x,y]=point(a,.85+r[2]*.3);
          if (!behind(x,y)) dot(ctx,x,y,.4+r[3],.28+.4*r[2],'#ffe1ac');
        }
        const [x,y]=point(t*.46+.26,1);
        if(!behind(x,y)) {
          glow(ctx,x,y,unit*.26,.95);
          dot(ctx,x,y,unit*.014,1,'#ffffff');
        }
        ctx.restore();
      }
    };
    var prev = performance.now();
    function frame(now) {
      self.bnRaf = reduced ? 0 : requestAnimationFrame(frame);
      var dt = Math.min(0.05, (now - prev) / 1000); prev = now;
      var vh = window.innerHeight || 900, dpr = Math.min(window.devicePixelRatio || 1, 2);
      T.forEach(function (o) {
        if (!o.cv) return;
        var r = o.el.getBoundingClientRect(); if (!reduced && (r.bottom < 0 || r.top > vh)) return;
        var W = o.cv.clientWidth, H = o.cv.clientHeight; if (!W || !H) return;
        if (o.cv.width !== Math.round(W * dpr) || o.cv.height !== Math.round(H * dpr)) { o.cv.width = Math.round(W * dpr); o.cv.height = Math.round(H * dpr); }
        o.sp += ((o.hov ? 2.2 : 1) - o.sp) * 0.06; o.ph += dt * o.sp;
        var ctx = o.cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
        if (DRAW[o.kind]) DRAW[o.kind](ctx, W, H, reduced ? 2 : o.ph);
        ctx.globalAlpha = 1;
      });
    }
    this.bnRaf = requestAnimationFrame(frame);
  }

  svVals() {
    var hp = this.state.hp || 0;
    function cl(x) { return Math.max(0, Math.min(1, x)); }
    function r(n) { return Math.round(n * 1000) / 1000; }
    function op(a, b, c, d) { return cl((hp - a) / (b - a)) * (1 - cl((hp - c) / (d - c))); }
    function st(o, dir) { return 'opacity: ' + r(o) + '; transform: translateY(' + r((1 - o) * 26 * dir) + 'px); pointer-events: ' + (o > 0.5 ? 'auto' : 'none') + ';'; }
    var o1 = 1 - cl((hp - 0.1) / 0.14), o2 = op(0.3, 0.38, 0.58, 0.65), o3 = op(0.7, 0.78, 2, 3);
    var act = hp < 0.27 ? 0 : (hp < 0.66 ? 1 : 2);
    var fr = Math.round(cl(hp / 0.9) * 80) + 1;
    var selfV = this; requestAnimationFrame(function () { selfV.svDraw(selfV.state.hp || 0); });
    var rmv = {}, rmp = this.state.rm || 0, pts = this.rmPts, rfr = this.rmFr || [0.02, 0.22, 0.42, 0.62, 0.82];
    rmv.rmProg = 'stroke-dashoffset: ' + r(1000 - rmp * 1000) + ';';
    rmv.rmFill = 'height: ' + r(rmp * 100) + '%;';
    if (pts) { var pi = Math.round(rmp * 200), pt = pts[Math.max(0, Math.min(200, pi))]; rmv.rmCar = 'transform: translate(' + r(pt[0]) + 'px, ' + r(pt[1]) + 'px); opacity: ' + (rmp > 0.005 && rmp < 0.995 ? 1 : 0) + '; transition: opacity .3s;'; } else rmv.rmCar = 'opacity: 0;';
    var rcur = -1; for (var ri = 0; ri < 5; ri++) { var on = rmp >= rfr[ri] - 0.01; if (on) rcur = ri; rmv['rmN' + ri] = on ? 'rmOn' : ''; rmv['rmL' + ri] = on ? 'rmOnL' : ''; }
    if (rcur >= 0) rmv['rmL' + rcur] += ' vCur';
    return Object.assign(rmv, { rtCls: this.state.rtOn ? 'imp-on' : '', svC1: st(o1, -1), svC2: st(o2, 1), svC3: st(o3, 1), svR0: act === 0 ? 'on' : '', svR1: act === 1 ? 'on' : '', svR2: act === 2 ? 'on' : '',
      svBar: 'width: ' + r(cl(hp) * 100) + '%;', svHint: 'opacity: ' + r(1 - cl(hp / 0.06)) + ';', fxBloom: 'opacity: ' + r(Math.max(0, 1 - Math.abs(hp - 0.56) / 0.24) * 0.12) + ';', fxDark: 'opacity: ' + r(this.state.fxFail ? cl((hp - 0.86) / 0.12) : 0) + ';', fxFallback: this.state.fxFail ? '' : 'display: none;', svMetaS: 'opacity: ' + r(1 - cl((hp - 0.1) / 0.2)) + ';', svFr: String(fr).padStart(3, '0'),
      frPin: this.state.asOn ? '' : 'visibility:hidden;', fxGlowS:'opacity:' + (1-cl((hp-.25)/.3)) });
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
      svv['fqIco' + i] = 'width: 44px; height: 44px; border-radius: 4px; border: 1px solid ' + (on ? 'currentColor' : 'rgba(244,243,239,.4)') + '; display: flex; align-items: center; justify-content: center; justify-self: end; transition: border-color .25s;';
      svv['fqIcoS' + i] = 'display: block; transform: rotate(' + (on ? 45 : 0) + 'deg); transition: transform .35s cubic-bezier(.2,.7,0,1);';
      svv['fqWrap' + i] = 'display: grid; grid-template-rows: ' + (on ? '1fr' : '0fr') + '; opacity: ' + (on ? 1 : 0) + '; transition: grid-template-rows .5s cubic-bezier(.2,.7,0,1), opacity .35s;';
    })(qi);
    // «О предприятии» — сцена: фото на весь экран сжимается влево, справа выезжают карточки
    var asp = this.state.asp || 0, ae = ease(clamp(asp / 0.32));
    var akA = (this.state.asks || '').split(',').map(Number);
    var ib = 1 - ae; svv.asPanel = 'position: absolute; left: ' + r(4 * ae) + 'vw; top: calc(' + r(84 * ae) + 'px + ' + r(2.4 * ae) + 'vh); bottom: ' + r(3 * ae) + 'vh; width: calc((100% - ' + r(8 * ae) + 'vw) * ' + r(0.5 + 0.5 * ib) + ' - ' + r(8 * ae) + 'px); border-radius: ' + r(16 * ae) + 'px; overflow: hidden; background: #08080A; pointer-events: auto;';
    svv.asFade = 'opacity: ' + r(clamp((ae - 0.25) / 0.6)) + ';';
    var aOn = !!this.state.asOn; svv.asPanel += ' opacity: ' + r(this.state.M ? 1 : clamp(asp / 0.05)) + '; visibility: ' + (aOn ? 'visible' : 'hidden') + ';'; svv.asBg = aOn ? 'background: #0D0D0E;' : '';
    svv.asPhoto = 'background: #08080A url(/assets/digital_hero.webp) ' + r(60 + 20 * ae) + '% 50% / cover no-repeat; filter: brightness(.7) saturate(.85);';
    svv.asH = 'margin: 0; font-size: ' + r(6.6 - 3.1 * ae) + 'vw; line-height: .96; font-weight: 500; letter-spacing: -.045em; max-width: ' + r(17 + 1 * ae) + 'ch; opacity: ' + r(clamp((ae - 0.35) / 0.55)) + '; transform: translateY(' + r((1 - clamp((ae - 0.35) / 0.55)) * 24) + 'px);';
    svv.asLead = 'margin: 0; font-size: clamp(16px, 1.25vw, 20px); line-height: 1.5; color: rgba(244,243,239,.78); max-width: 44ch; opacity: ' + r(clamp((ae - 0.6) / 0.4)) + '; transform: translateY(' + r((1 - clamp((ae - 0.6) / 0.4)) * 16) + 'px);';
    for (var ak = 0; ak < 3; ak++) { var kq = ease(clamp((asp - 0.36 - ak * 0.16) / 0.16)); svv['asK' + ak] = 'opacity: ' + r(kq) + '; transform: translateY(' + r((1 - kq) * 40) + 'px);'; }
    if (this.state.M) {
      svv.asPanel = 'position: relative; height: 64svh; min-height: 420px; border-radius: 14px; overflow: hidden; background: #08080A;';
      svv.asFade = 'opacity: 1;';
      svv.asPhoto = 'background: #08080A url(/assets/digital_hero.webp) 72% 50% / cover no-repeat; filter: brightness(.7) saturate(.85);';
      svv.asH = 'margin: 0; font-size: 32px; line-height: 1.04; font-weight: 500; letter-spacing: -.04em;';
      for (var am = 0; am < 3; am++) svv['asK' + am] = '';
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
      { ...this.printingCase(), ind: 'Полиграфия · группа РТ-Техприёмка' },
      { ...this.bonusCase(), ind: 'АО «РТ-Техприёмка»' },
      { ...this.qualityCase(), ind: 'АО «РТ-Техприёмка»' }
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

    // Кейсы цифровизации
    var MK = typeof window !== 'undefined' && window.innerWidth < 768;
    var CS = [
      { ...this.printingCase(), ind: 'Полиграфия · группа РТ-Техприёмка' },
      { ...this.bonusCase(), ind: 'АО «РТ-Техприёмка»' },
      { ...this.qualityCase(), ind: 'АО «РТ-Техприёмка»' }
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

    // Модальная форма по клику на карточки направлений
    var MDN = ['TexxAI', 'Аудит.Тех', 'CML Tech', 'Фрейма', 'Directum RX', 'Маркет Плюс'];
    MDN.forEach((name,i) => { svv['product'+i] = name; });
    svv.product6 = 'Другое';
    var selfM = this, md = this.state.md, mdErr = this.state.mdErr || {};
    MDN.forEach(function (n, i) {
      svv['mdOpen'+i] = e => selfM.openDialog('.mdBox',{md:i,mdSent:false,mdErr:{}},e);
    });
    Object.assign(svv, this.hxVals(), this.bnVals());
    svv.mdDir = md != null ? MDN[md] : '';
    svv.mdHeading = this.state.mdSent ? 'mdSuccess' : 'mdTitle';
    svv.mdForm = md != null && !this.state.mdSent; svv.mdDone = md != null && !!this.state.mdSent;
    svv.mdClose = () => document.querySelector('.mdBox').close();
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
    svv.chosenProduct = dsel == null ? '' : svv['product'+dsel];
    for (var di = 0; di <= MDN.length; di++) (function (k) { var on = dsel === k; svv['dirCls' + k] = 'chip' + (on ? ' on' : ''); svv['dirAria' + k] = on ? 'true' : 'false'; svv['dirPick' + k] = function () { selfD.setState({ dir: selfD.state.dir === k ? null : k }); }; })(di);
    var mOpen = !!this.state.M && !!this.state.menu, selfM = this;
    svv.menuOpen = mOpen; svv.menuExp = mOpen ? 'true' : 'false';
    svv.burgPath = mOpen ? 'M5 5l10 10M15 5L5 15' : 'M3 7h14M3 13h14';
    svv.toggleMenu = function () { selfM.setState({ menu: !selfM.state.menu }); };
    svv.closeMenu = function () { selfM.setState({ menu: false }); };
    return Object.assign(formVals, svv, this.svVals(), { ctaA: true, ctaB: false, ctaC: false, abSplit: ab === 'Фото + список', abReel: ab === 'Лента', abBento: ab === 'Мозаика', abChain: ab === 'Цепочка производства', abPhoto: ab === 'Фото-плитки', abList: ab === 'Крупный список', abTiles: ab === 'Плитки (исходный)', vWrap: vWrap, heroTxt: heroTxt, rdStyle: rdStyle, scStyle: scStyle, tempTxt: tempTxt, zoneTxt: zoneTxt, scW: scW, scMk: scMk });
  }
}

export default Component;
