
class Component extends PageLogic {
  constructor(props) {
    super(props);
    this.state = { agree: false, ferr: {}, sent: false, hp: 0, svc: 0, abSel: 0, rp: 0 };
    this.onScroll = this.onScroll.bind(this);
  }
  componentDidMount() {
    window.addEventListener('scroll', this.onScroll, { passive: true });
    this.fxInit();
    this.bnInit();
    this.impInit();
    this.frInit();
    this.hxInit();
    this.hxDragInit();
    window.addEventListener('resize', this.onScroll);
    this.rmInit();
    this.autoInit();
    this.onScroll();
  }
  // Первый скролл вниз с самого верха плавно прокручивает hero-сцену до конца блока «О службе»
  autoInit() {
    var self = this;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var busy = false, ty0 = null;
    function target() {
      var ab = document.getElementById('abSceneSec'); if (!ab) return 0;
      var top = ab.getBoundingClientRect().top + window.scrollY;
      if (window.innerWidth < 768) return Math.max(0, top - 64);
      return Math.max(0, top + (ab.offsetHeight - window.innerHeight) * 0.2);
    }
    function ease(t) { return -(Math.cos(Math.PI * t) - 1) / 2; }
    function go(y) { try { window.scrollTo({ top: y, behavior: 'instant' }); } catch (e) { window.scrollTo(0, y); } }
    function run() {
      var y0 = window.scrollY, d = target() - y0;
      if (d < 40) return false;
      var dur = Math.max(2600, Math.min(6000, d * 1.15)), t0 = performance.now();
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
  componentWillUnmount() {
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('resize', this.onScroll);
    if (this.raf) cancelAnimationFrame(this.raf);
    if (this.autoRaf) cancelAnimationFrame(this.autoRaf);
    if (this.fxRaf) cancelAnimationFrame(this.fxRaf);
    if (this.bnRaf) cancelAnimationFrame(this.bnRaf);
    if (this.impRaf) cancelAnimationFrame(this.impRaf);
    if (this.frRaf) cancelAnimationFrame(this.frRaf);
    if (this.hxRaf) cancelAnimationFrame(this.hxRaf);
    if (this.hxMove) { window.removeEventListener('pointermove', this.hxMove); window.removeEventListener('pointerup', this.hxUp); window.removeEventListener('pointercancel', this.hxUp); }
    if (this.fxMove) { window.removeEventListener('pointermove', this.fxMove); window.removeEventListener('pointerleave', this.fxLeave); }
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
      self.svDraw(hp);
      var coE = document.getElementById('company'); if (coE && !self.coStart && coE.getBoundingClientRect().top < h * 0.7) { self.coStart = 1; var t0 = performance.now(); (function tick(t) { var k = Math.min(1, (t - t0) / 1600); self.setState({ coK: 1 - Math.pow(1 - k, 3) }); if (k < 1) requestAnimationFrame(tick); })(t0); }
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
  // ===== «Ядро»: облако медных частиц, при наведении собирается в X; на скролле — пролёт сквозь облако =====
  fxInit() {
    var cv = document.getElementById('fxCv'); if (!cv) return;
    var gl = null;
    try { gl = cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' }); } catch (e) { gl = null; }
    if (!gl) { this.setState({ fxFail: true }); return; }
    var self = this, MOB = window.innerWidth < 768;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var VS = [
      'attribute vec3 aA; attribute vec3 aB; attribute vec3 aD; attribute vec4 aR;',
      'uniform float uT, uMorph, uFly, uIntro, uCamZ, uScale, uTan, uAsp, uH, uDpr, uMouseOn, uStarA, uRotY, uRotX;',
      'uniform vec2 uOff, uM0, uM1, uM2;',
      'varying vec3 vC; varying float vA;',
      'vec3 rY(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c*p.x + s*p.z, p.y, -s*p.x + c*p.z); }',
      'vec3 rX(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(p.x, c*p.y - s*p.z, s*p.y + c*p.z); }',
      'void main(){',
      '  float rnd = aR.x, ph = rnd * 6.2831; bool core = aR.w < 0.5;',
      '  vec3 p; float shade = 1.0; float a = 1.0;',
      '  if (core) {',
      '    float k = clamp(uMorph * 1.35 - rnd * 0.35, 0.0, 1.0); k = k * k * (3.0 - 2.0 * k);',
      '    p = mix(aA, aB, k);',
      '    p += aD * sin(k * 3.14159) * 0.22;',
      '    p += 0.018 * vec3(sin(uT*1.1 + ph + p.y*3.0), sin(uT*1.3 + ph*1.7 + p.z*3.0), sin(uT*0.9 + ph*2.3 + p.x*3.0));',
      '    float ki = clamp(uIntro * 1.5 - rnd * 0.5, 0.0, 1.0); float ie = 1.0 - ki;',
      '    p += aD * ie * ie * ie * (3.0 + rnd * 4.0);',
      '    p += aD * uFly * uFly * (1.5 + rnd * 7.0);',
      '    float ry = mix(uRotY, sin(uT * 0.45) * 0.38, k);',
      '    p = rX(rY(p, ry), uRotX * (1.0 - 0.6 * k));',
      '    shade = 0.45 + 0.55 * smoothstep(-1.2, 1.2, p.z);',
      '    p = p * uScale + vec3(uOff, 0.0);',
      '  } else {',
      '    p = aA; a = uStarA * (0.85 + 0.35 * sin(uT * 2.0 + ph * 7.0));',
      '  }',
      '  vec3 v = vec3(p.x, p.y, p.z - uCamZ); float z = -v.z;',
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
      '  float c = aR.z; vec3 col = vec3(0.69, 0.353, 0.2);',
      '  if (c < 0.85) col = vec3(0.945, 0.62, 0.396);',
      '  if (c < 0.38) col = vec3(1.0, 0.82, 0.565);',
      '  if (c < 0.12) col = vec3(1.0, 0.945, 0.886);',
      '  col = mix(col, vec3(1.0, 0.945, 0.886), clamp(f, 0.0, 1.0) * 0.7);',
      '  vC = col * shade;',
      '  vA = a * smoothstep(0.06, 0.9, z) * (0.55 + 0.45 * shade) * clamp(10.0 * uDpr / max(gl_PointSize, 1.0), 0.12, 1.0);',
      '}'
    ].join('\n');
    var FS = [
      'precision mediump float; varying vec3 vC; varying float vA;',
      'void main(){ vec2 q = gl_PointCoord - 0.5; float d = length(q); float a = smoothstep(0.5, 0.0, d); a = a * a * 0.6 + a * 0.4; gl_FragColor = vec4(vC * a * vA * 1.5, a * vA); }'
    ].join('\n');
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; } return s; }
    var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) { this.setState({ fxFail: true }); return; }
    var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { this.setState({ fxFail: true }); return; }
    gl.useProgram(pr);

    // --- геометрия: сфера-«ядро» (оболочка, наполнение, два орбитальных кольца) → буква X; звёздное поле ---
    var NC = MOB ? 11000 : 26000, NS = MOB ? 2500 : 6500, N = NC + NS;
    var A = new Float32Array(N * 3), Bp = new Float32Array(N * 3), D = new Float32Array(N * 3), R = new Float32Array(N * 4);
    var seed = 7; function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    function gauss() { return Math.sqrt(-2 * Math.log(rand() + 1e-9)) * Math.cos(6.2831 * rand()); }
    function unit() { var z = rand() * 2 - 1, th = rand() * 6.2831, r = Math.sqrt(1 - z * z); return [r * Math.cos(th), r * Math.sin(th), z]; }
    var S2 = Math.SQRT1_2;
    function xPoint() {
      var bar = rand() < 0.5 ? 1 : -1, L = 2.5, w = 0.34;
      var tt = (rand() - 0.5) * L, u = (rand() - 0.5) * w, vv = (rand() - 0.5) * w;
      if (rand() < 0.65) { if (rand() < 0.5) u = (rand() < 0.5 ? -1 : 1) * w / 2; else vv = (rand() < 0.5 ? -1 : 1) * w / 2; }
      var dx = S2, dy = S2 * bar, nx = -S2 * bar, ny = S2;
      return [dx * tt + nx * u, dy * tt + ny * u, vv];
    }
    for (var i = 0; i < N; i++) {
      var a, b, d, k = rand(), sz, kind = 0;
      if (i < NC) {
        if (k < 0.62) { var u0 = unit(), rr = 1 + gauss() * 0.015; a = [u0[0] * rr, u0[1] * rr, u0[2] * rr]; sz = 1.6 + rand() * 1.0; }
        else if (k < 0.8) { var u1 = unit(), r1 = 0.15 + 0.75 * Math.cbrt(rand()); a = [u1[0] * r1, u1[1] * r1, u1[2] * r1]; sz = 1.2 + rand() * 0.8; }
        else {
          var ring = rand() < 0.5, th2 = rand() * 6.2831, r2 = 1.35 + rand() * 0.2 + gauss() * 0.01, px = Math.cos(th2) * r2, py = Math.sin(th2) * r2, pz = gauss() * 0.012;
          if (ring) { var c1 = Math.cos(1.22), s1 = Math.sin(1.22); a = [px, py * c1 - pz * s1, py * s1 + pz * c1]; }
          else { var c2 = Math.cos(1.05), s2 = Math.sin(1.05); a = [px * c2 - py * s2, px * s2 + py * c2, pz]; var c3 = Math.cos(0.5), s3 = Math.sin(0.5); a = [a[0], a[1] * c3 - a[2] * s3, a[1] * s3 + a[2] * c3]; }
          sz = 1.2 + rand() * 1.0;
        }
        b = xPoint(); d = unit();
      } else {
        kind = 1; var sa = rand() * 6.2831, sr = 0.35 + Math.pow(rand(), 0.7) * 3.6; a = [Math.cos(sa) * sr * 1.5, Math.sin(sa) * sr, -40 + rand() * 43]; sz = 2.2 + rand() * 2.0; b = a; d = [0, 0, 0];
      }
      A.set(a, i * 3); Bp.set(b, i * 3); D.set(d, i * 3); R.set([rand(), sz, rand(), kind], i * 4);
    }
    function attr(name, arr, n) { var loc = gl.getAttribLocation(pr, name); var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0); }
    attr('aA', A, 3); attr('aB', Bp, 3); attr('aD', D, 3); attr('aR', R, 4);
    var U = {}; ['uT', 'uMorph', 'uFly', 'uIntro', 'uCamZ', 'uScale', 'uTan', 'uAsp', 'uH', 'uDpr', 'uMouseOn', 'uStarA', 'uRotY', 'uRotX', 'uOff', 'uM0', 'uM1', 'uM2'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(0, 0, 0, 0);

    // --- курсор: три точки с разной скоростью дают «хвост» ---
    var TAN = Math.tan(19 * Math.PI / 180);
    var m = { x: 9, y: 9, on: 0, last: -1e9, m0: [9, 9], m1: [9, 9], m2: [9, 9] };
    this.fxMove = function (e) { var r = cv.getBoundingClientRect(); if (e.clientY < r.top || e.clientY > r.bottom) return; m.x = (e.clientX - r.left) / r.width * 2 - 1; m.y = -((e.clientY - r.top) / r.height * 2 - 1); m.last = performance.now(); if (m.m0[0] > 5) { m.m0 = [m.x, m.y]; m.m1 = [m.x, m.y]; m.m2 = [m.x, m.y]; } };
    this.fxLeave = function () { m.last = -1e9; };
    window.addEventListener('pointermove', this.fxMove, { passive: true });
    window.addEventListener('pointerleave', this.fxLeave);

    var st = { morph: 0, mouseOn: 0, rx: 0, ry: 0, ang: 0, prev: 0 }, t0 = performance.now();
    function cl(x) { return Math.max(0, Math.min(1, x)); }
    function sm(a, b, x) { var q = cl((x - a) / (b - a)); return q * q * (3 - 2 * q); }
    function frame(now) {
      self.fxRaf = reduced ? 0 : requestAnimationFrame(frame);
      var sec = document.getElementById('hero'); if (!sec) return;
      var rc = sec.getBoundingClientRect(), vh = window.innerHeight || 900;
      if (rc.bottom < -50 && !reduced) return;
      var hp = reduced ? 0 : cl(-rc.top / Math.max(1, rc.height - vh));
      var mob = window.innerWidth < 768, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      var W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      gl.viewport(0, 0, cv.width, cv.height);
      var t = (now - t0) / 1000, asp = W / H, dt = Math.min(0.05, Math.max(0, t - st.prev)); st.prev = t;
      var intro = reduced ? 1 : 1 - Math.pow(1 - cl(t / 2.8), 3);
      // сцена по скроллу: 0–0.32 ядро уходит в центр, 0.28–0.9 камера пролетает сквозь облако
      var cen = sm(0.08, 0.32, hp), fly = cl((hp - 0.28) / 0.62), flyE = fly * fly * (3 - 2 * fly);
      var ox = mob ? 0 : 1.3 * (1 - cen), oy = mob ? 0.62 * (1 - cen) : 0.05 * (1 - cen);
      var scale = (mob ? 0.72 : 1) * (1 + 0.15 * cen);
      var camZ = 4.6 - flyE * 13.5;
      // курсор
      var active = (now - m.last) < 2500 && !mob && hp < 0.3;
      st.mouseOn += ((active ? 1 : 0) - st.mouseOn) * 0.06;
      m.m0[0] += (m.x - m.m0[0]) * 0.35; m.m0[1] += (m.y - m.m0[1]) * 0.35;
      m.m1[0] += (m.x - m.m1[0]) * 0.12; m.m1[1] += (m.y - m.m1[1]) * 0.12;
      m.m2[0] += (m.x - m.m2[0]) * 0.05; m.m2[1] += (m.y - m.m2[1]) * 0.05;
      // наведение на ядро → X; без мыши (телефон, бездействие) — смена формы по таймеру
      var cx = ox / (camZ * TAN * asp), cy = oy / (camZ * TAN), rad = 1.15 * scale / (camZ * TAN);
      var hov = active && Math.hypot((m.x - cx) * asp, m.y - cy) < rad;
      var idle = (now - m.last) > 6000;
      var target = 0; // всегда шар: превращение в X отключено
      if (reduced) target = 0;
      st.morph += (target - st.morph) * 0.035;
      st.ry += ((active ? m.m1[0] : 0) * 0.35 - st.ry) * 0.04; st.rx += ((active ? m.m1[1] : 0) * 0.2 - st.rx) * 0.04;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(U.uT, t); gl.uniform1f(U.uMorph, st.morph); gl.uniform1f(U.uFly, sm(0.42, 0.95, hp)); gl.uniform1f(U.uIntro, intro);
      gl.uniform1f(U.uCamZ, camZ); gl.uniform1f(U.uScale, scale); gl.uniform1f(U.uTan, TAN); gl.uniform1f(U.uAsp, asp);
      gl.uniform1f(U.uH, H); gl.uniform1f(U.uDpr, dpr); gl.uniform1f(U.uMouseOn, st.mouseOn); gl.uniform1f(U.uStarA, 0.22 + 0.78 * sm(0.25, 0.6, hp));
      st.ang += dt * (0.12 + 0.6 * flyE); var ang = st.ang % 6.2831853; if (ang > 3.14159) ang -= 6.2831853; gl.uniform1f(U.uRotY, ang + st.ry); gl.uniform1f(U.uRotX, -0.22 + 0.12 * Math.sin(t * 0.2) - st.rx);
      gl.uniform2f(U.uOff, ox, oy); gl.uniform2f(U.uM0, m.m0[0], m.m0[1]); gl.uniform2f(U.uM1, m.m1[0], m.m1[1]); gl.uniform2f(U.uM2, m.m2[0], m.m2[1]);
      gl.drawArrays(gl.POINTS, 0, N);
    }
    this.fxRaf = requestAnimationFrame(frame);
  }

  hxVals() {
    var p = this.state.hxp || 0, f = p * 5, out = {}, self = this;
    var mob = typeof window !== 'undefined' && window.innerWidth < 768;
    var reduced = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var act = Math.max(0, Math.min(5, Math.round(f)));
    for (var k = 0; k < 6; k++) {
      var rel = k - f, a = Math.abs(rel);
      out['hxTab' + k] = k === act ? '0' : '-1';
      out['hxN' + k] = 'hxNb' + (k === act ? ' on' : '');
      out['hxGo' + k] = (function (kk) { return function () { self.hxGo(kk); }; })(k);
      if (reduced) { out['hxC' + k] = ''; continue; }
      if (a > 2.6) { out['hxC' + k] = 'opacity: 0; visibility: hidden; transform: translate(-50%, -50%);'; continue; }
      var x = rel * (mob ? 94 : 34), y = mob ? rel * 2 : rel * 14, z = -Math.min(a, 2) * 260;
      var rot = mob ? -rel * 10 : Math.max(-42, Math.min(42, -rel * 30));
      var s = 1 - 0.24 * Math.min(a, 1.6);
      var op = (rel < 0 ? Math.max(0, 1 - a * 1.15) : Math.max(0, 1 - a * 0.34)) * (this.state.hxEn == null ? 1 : this.state.hxEn);
      var bl = a < 0.06 ? 0 : Math.min(a, 2) * 2.6;
      out['hxC' + k] = 'transform: translate(-50%, -50%) translate3d(' + x.toFixed(2) + 'vw, ' + y.toFixed(2) + 'vh, ' + z.toFixed(0) + 'px) rotateY(' + rot.toFixed(2) + 'deg) scale(' + s.toFixed(3) + '); ' +
        'opacity: ' + op.toFixed(3) + '; filter: ' + (bl ? 'blur(' + bl.toFixed(1) + 'px)' : 'none') + '; z-index: ' + (10 - Math.round(a * 3)) + '; pointer-events: ' + (a < 0.45 ? 'auto' : 'none') + ';';
    }
    out.hxNo = '0' + (act + 1);
    out.hxPinCls = 'hxPin' + (this.state.hxDrag ? ' drag' : '') + (this.state.hxOn || reduced ? '' : ' hxOff');
    return out;
  }
  // перетаскивание карточек: мышь с зажатой кнопкой, палец, горизонтальная прокрутка тачпада.
  // Карточки привязаны к прокрутке страницы, поэтому жест сдвигает прокрутку, а после отпускания карточка доводится до центра.
  hxDragInit() {
    var pin = document.querySelector('#services .hxPin'); if (!pin) return;
    var self = this, st = { down: false, x: 0, moved: false, id: null }, snapT = null;
    function perCard() { var sec = document.getElementById('services'); return sec ? (sec.offsetHeight - window.innerHeight) * 0.88 / 5 : 0; }
    function pxPerCard() { return Math.max(240, window.innerWidth * (window.innerWidth < 768 ? 0.9 : 0.34)); }
    function snap() { var p = self.state.hxp || 0; self.hxGo(Math.max(0, Math.min(5, Math.round(p * 5)))); }
    function move(dx) { window.scrollBy(0, -dx * perCard() / pxPerCard()); }
    this.hxDown = function (e) { if (e.button !== 0) return; if (e.target.closest && e.target.closest('.hxNav')) return; st.down = true; st.x = e.clientX; st.moved = false; st.id = e.pointerId; };
    this.hxMove = function (e) {
      if (!st.down || e.pointerId !== st.id) return;
      var dx = e.clientX - st.x;
      if (!st.moved) { if (Math.abs(dx) < 6) return; st.moved = true; self.setState({ hxDrag: true }); try { pin.setPointerCapture(st.id); } catch (er) {} }
      st.x = e.clientX; move(dx);
    };
    this.hxUp = function (e) { if (!st.down) return; st.down = false; if (st.moved) { self.setState({ hxDrag: false }); snap(); setTimeout(function () { st.moved = false; }, 0); } };
    this.hxClick = function (e) { if (st.moved) { e.preventDefault(); e.stopPropagation(); } };
    this.hxWheel = function (e) {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 1) return;
      e.preventDefault(); move(-e.deltaX);
      clearTimeout(snapT); snapT = setTimeout(snap, 220);
    };
    pin.addEventListener('pointerdown', this.hxDown);
    window.addEventListener('pointermove', this.hxMove, { passive: true });
    window.addEventListener('pointerup', this.hxUp); window.addEventListener('pointercancel', this.hxUp);
    pin.addEventListener('click', this.hxClick, true);
    pin.addEventListener('wheel', this.hxWheel, { passive: false });
    pin.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }

  hxGo(k) {
    var sec = document.getElementById('services'); if (!sec) return;
    var top = sec.getBoundingClientRect().top + window.pageYOffset;
    var y = top + (sec.offsetHeight - window.innerHeight) * (k / 5 * 0.88 + 0.06);
    window.scrollTo({ top: y, behavior: 'smooth' });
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
      var p = cl((raw - 0.06) / 0.88);
      var on = rc.top <= 0.5, en = Math.round(cl(raw / 0.05) * 100) / 100;
      if (Math.abs(p - (self.state.hxp || 0)) > 0.0015 || on !== !!self.state.hxOn || en !== self.state.hxEn) self.setState({ hxp: Math.round(p * 2000) / 2000, hxOn: on, hxEn: en });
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

  // ===== Второй экран: звёзды → поток в луче → кольцо вокруг луча → спираль продуктов =====
  // Буферы спирали строятся тем же генератором (seed 3), что и в hxInit: последний кадр совпадает с первым кадром продуктов.
  frInit() {
    var cv = document.getElementById('frCv'); if (!cv) return;
    var self = this, reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function cl(x) { return Math.max(0, Math.min(1, x)); }
    function prog() {
      var sec = document.getElementById('abSceneSec'); if (!sec) return null;
      var rc = sec.getBoundingClientRect(), vh = window.innerHeight || 900;
      var p = cl(-rc.top / Math.max(1, rc.height - vh));
      var on = rc.top <= 0.5; if (Math.abs(p - (self.state.frp || 0)) > 0.0015 || on !== !!self.state.frOn) self.setState({ frp: Math.round(p * 2000) / 2000, frOn: on });
      return { rc: rc, vh: vh, p: p };
    }
    if (reduced) return;
    var gl = null; try { gl = cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true }); } catch (e) { gl = null; }
    if (!gl) { var lp = function () { self.frRaf = requestAnimationFrame(lp); prog(); }; this.frRaf = requestAnimationFrame(lp); return; }
    var VS = [
      'attribute vec4 aP; attribute vec4 aR; attribute vec4 aQ;',
      'uniform float uT, uRot, uTan, uAsp, uH, uDpr, uCamZ, uX, uFade, uCX; uniform vec3 uW;',
      'varying vec3 vC; varying float vA;',
      'void main(){',
      '  float rnd = aR.x, ph = rnd * 6.2831; vec3 p;',
      '  if (aR.w < 1.5) {',
      '    float yy = aP.x; float ang = aP.y + yy * 1.15 + uRot; float rr = aP.z;',
      '    vec3 H = vec3(cos(ang) * rr, yy, sin(ang) * rr);',
      '    H += aP.w * vec3(sin(ph * 3.1 + uT * 0.7), cos(ph * 2.3 + uT * 0.6), sin(ph * 1.7 + uT * 0.8));',
      '    H.y = mod(H.y + 7.0, 14.0) - 7.0; H.x += uX;',
      '    vec3 S = vec3(aQ.x * 9.0, aQ.y * 5.5, mod(aQ.z * 9.0 + uT * 0.8 * (0.5 + aQ.w), 9.0) - 6.0);',
      '    float fy = fract(aQ.y * 0.5 + 0.5 + uT * (0.12 + 0.18 * aQ.w));',
      '    float ca = ph + uT * 0.6, rc = (0.03 + 0.34 * aQ.w * aQ.w * aQ.w) * (1.3 - fy * 0.8);',
      '    vec3 C = vec3(uCX + cos(ca) * rc, -2.75 + fy * 5.5, sin(ca) * rc);',
      '    float ra = ph + uT * (0.25 + 0.35 * aQ.w), rg = 1.35 + aQ.x * 0.1;',
      '    vec3 R = vec3(cos(ra) * rg, -0.55 + aQ.y * 0.05 + sin(ra * 3.0 + ph) * 0.04, sin(ra) * rg);',
      '    R = vec3(R.x + uCX, R.y * 0.94 - R.z * 0.34, R.y * 0.34 + R.z * 0.94);',
      '    float st = rnd * 0.35;',
      '    float a1 = smoothstep(st, st + 0.65, uW.x), a2 = aQ.w < 0.28 ? 0.0 : smoothstep(st, st + 0.65, uW.y), a3 = smoothstep(st, st + 0.65, uW.z);',
      '    p = mix(mix(mix(S, C, a1), R, a2), H, a3);',
      '    vec3 dr = normalize(vec3(-p.z, 0.0, p.x - uCX) + 0.0001);',
      '    p += dr * (sin(a1 * 3.14159) + sin(a2 * 3.14159) + sin(a3 * 3.14159)) * 0.35 * (rnd - 0.5);',
      '  } else { p = vec3(aP.x + uX, aP.y, aP.z); }',
      '  vec3 v = vec3(p.x, p.y, p.z - uCamZ); float z = -v.z;',
      '  if (z < 0.1) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; vA = 0.0; vC = vec3(0.0); return; }',
      '  gl_Position = vec4(v.x / (z * uTan * uAsp), v.y / (z * uTan), 0.0, 1.0);',
      '  float shade = aR.w < 1.5 ? 0.35 + 0.65 * smoothstep(-1.2, 1.2, p.z) : 1.0;',
      '  gl_PointSize = clamp(aR.y * uDpr * uH * 0.0092 / z, 0.0, 30.0 * uDpr);',
      '  float c = aR.z; vec3 col = vec3(0.69, 0.353, 0.2);',
      '  if (c < 0.85) col = vec3(0.945, 0.62, 0.396);',
      '  if (c < 0.42) col = vec3(1.0, 0.82, 0.565);',
      '  if (c < 0.14) col = vec3(1.0, 0.945, 0.886);',
      '  float edge = 1.0 - smoothstep(4.2, 6.8, abs(p.y));',
      '  vC = col * shade; vA = (aR.w < 0.5 ? 1.0 : (aR.w < 1.5 ? 0.75 : 0.3 + 0.2 * sin(uT * 2.0 + ph * 9.0))) * (aR.w < 1.5 ? edge : 1.0) * (0.5 + 0.5 * shade) * uFade;',
      '}'
    ].join('\n');
    var FS = 'precision mediump float; varying vec3 vC; varying float vA; void main(){ vec2 q = gl_PointCoord - 0.5; float a = smoothstep(0.5, 0.0, length(q)); a = a * a * 0.6 + a * 0.4; gl_FragColor = vec4(vC * a * vA * 2.1, a * vA); }';
    function sh(type, s) { var o = gl.createShader(type); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(o)); return null; } return o; }
    var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS); if (!vs || !fs) return;
    var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr); gl.useProgram(pr);
    // тот же генератор, что в hxInit
    var MOB = window.innerWidth < 768, NH = MOB ? 8000 : 22000, NR = MOB ? 1400 : 3600, ND = MOB ? 900 : 2200, N = NH + NR + ND;
    var Pa = new Float32Array(N * 4), Ra = new Float32Array(N * 4), Qa = new Float32Array(N * 4);
    var seed = 3; function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    function gauss() { return Math.sqrt(-2 * Math.log(rand() + 1e-9)) * Math.cos(6.2831 * rand()); }
    var seed2 = 17; function rand2() { seed2 = (seed2 * 16807) % 2147483647; return (seed2 - 1) / 2147483646; }
    for (var i = 0; i < N; i++) {
      var y, a0, r0, j, kind, sz;
      if (i < NH) { y = rand() * 14 - 7; a0 = rand() < 0.5 ? 0 : Math.PI; r0 = 1.05 + gauss() * 0.15; j = Math.abs(gauss()) * 0.1; kind = 0; sz = 1.4 + rand() * 1.6; Pa.set([y, a0 + gauss() * 0.08, r0, j], i * 4); }
      else if (i < NH + NR) { y = Math.round((rand() * 14 - 7) / 0.32) * 0.32; var u = rand() * 2 - 1; kind = 1; sz = 1.1 + rand() * 0.9; Pa.set([y, u < 0 ? Math.PI : 0, Math.abs(u) * 1.05, 0.012], i * 4); }
      else { kind = 2; sz = 1.0 + rand() * 1.6; Pa.set([(rand() - 0.5) * 18, (rand() - 0.5) * 11, -9 + rand() * 7, 0], i * 4); }
      Ra.set([rand(), sz, rand(), kind], i * 4);
      Qa.set([rand2() * 2 - 1, rand2() * 2 - 1, rand2(), rand2()], i * 4);
    }
    function attr(name, arr) { var loc = gl.getAttribLocation(pr, name), b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0); }
    attr('aP', Pa); attr('aR', Ra); attr('aQ', Qa);
    var U = {}; ['uT', 'uRot', 'uTan', 'uAsp', 'uH', 'uDpr', 'uCamZ', 'uX', 'uW', 'uFade', 'uCX'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(0, 0, 0, 0);
    var TAN = Math.tan(19 * Math.PI / 180);
    function frame(now) {
      self.frRaf = requestAnimationFrame(frame);
      var s = prog(); if (!s) return;
      if (s.rc.top > s.vh || s.rc.bottom < 0) return;
      var W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT);
      var t = now / 1000, p = s.p, mob = W < 768;
      // центр луча и кольца — середина экрана; спираль — там же, где в продуктах
      gl.uniform1f(U.uT, t); gl.uniform1f(U.uRot, t * 0.18);
      gl.uniform1f(U.uTan, TAN); gl.uniform1f(U.uAsp, W / H); gl.uniform1f(U.uH, H); gl.uniform1f(U.uDpr, dpr);
      gl.uniform1f(U.uCamZ, mob ? 9.5 : 7.2); gl.uniform1f(U.uFade, cl(p / 0.04));
      var camZ = mob ? 9.5 : 7.2, cxw = mob ? 0 : 0.36 * camZ * TAN * (W / H);
      gl.uniform1f(U.uCX, cxw);
      gl.uniform1f(U.uX, (mob ? 0 : 0.55) * cl((p - 0.8) / 0.15));
      gl.uniform3f(U.uW, cl((p - 0.08) / 0.16), cl((p - 0.36) / 0.14), cl((p - 0.8) / 0.15));
      gl.drawArrays(gl.POINTS, 0, N);
    }
    this.frRaf = requestAnimationFrame(frame);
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

  bnVals() {
    var self = this, k = this.state.bnOpen, out = {};
    var D = [
      { ind: 'Щербинская типография · Полиграфия', title: 'Запустили ИИ-платформу в типографии',
        task: 'Данные о качестве и производстве собирались вручную в таблицах, сводка для руководства готовилась несколько дней.',
        sol: 'Подключили платформу ТехИкс: единые формы ввода с проверкой, автоматическая сводка и дашборды для руководства.',
        res: 'Отклонения видны в одном окне сразу после ввода данных. [подтвердить]', m1: '[N] дней', m1t: 'экономия на подготовке сводки', m2: '2026', m2t: 'запуск платформы' },
      { ind: 'АО «РТ-Техприёмка» · Система премирования', title: 'Перевели премирование сотрудников в цифру',
        task: 'Показатели для расчёта премий собирались из разных подразделений вручную, расчёт занимал время и вызывал вопросы.',
        sol: 'Внедрили корпоративную цифровую систему премирования на базе платформы ТехИкс.',
        res: 'Расчёт по единым показателям, прозрачный для руководителей и сотрудников. [подтвердить]', m1: '[N]', m1t: 'сотрудников в системе', m2: '2026', m2t: 'запуск системы' },
      { ind: 'АО «РТ-Техприёмка» · Управление качеством', title: 'Собственная ИИ-платформа для управления качеством',
        task: 'Нужна единая картина качества по предприятиям группы — от участка до руководства компании.',
        sol: 'Платформа собирает данные по всей структуре, считает отклонения, а ИИ-агенты готовят отчёты по запросу на естественном языке.',
        res: 'Руководство получает сводку по качеству без ручного свода. [подтвердить]', m1: '[N]', m1t: 'подразделений подключено', m2: '2026', m2t: 'представлена платформа' }
    ];
    for (var i = 0; i < 3; i++) out['bnOpen' + i] = (function (ii) { return function () { self.setState({ bnOpen: ii }); }; })(i);
    out.bnClose = function () { self.setState({ bnOpen: null }); };
    var c = (k == null) ? null : D[k];
    out.bnModalS = c ? 'display: flex;' : 'display: none;';
    out.bnMInd = c ? c.ind : ''; out.bnMTitle = c ? c.title : ''; out.bnMTask = c ? c.task : ''; out.bnMSol = c ? c.sol : ''; out.bnMRes = c ? c.res : '';
    out.bnMm1 = c ? c.m1 : ''; out.bnMm1t = c ? c.m1t : ''; out.bnMm2 = c ? c.m2 : ''; out.bnMm2t = c ? c.m2t : '';
    return out;
  }
  // ===== Кейсы: анимации плиток, наклон за курсором, появление на скролле =====
  bnInit() {
    var cards = [].slice.call(document.querySelectorAll('#cases .bnCard')); if (!cards.length) return;
    var self = this, reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var touch = window.matchMedia && window.matchMedia('(hover: none)').matches;
    if ('IntersectionObserver' in window && !reduced) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var i = cards.indexOf(e.target); setTimeout(function () { e.target.classList.add('in'); }, (i % 3) * 120); io.unobserve(e.target); } }); }, { threshold: 0.2 });
      cards.forEach(function (c) { io.observe(c); });
    } else cards.forEach(function (c) { c.classList.add('in'); });
    var T = cards.map(function (c) { return { el: c, cv: c.querySelector('.bnCv'), kind: c.getAttribute('data-bn'), sp: 1, hov: false, ph: 0 }; });
    if (!touch && !reduced) T.forEach(function (o) {
      o.el.addEventListener('pointermove', function (e) {
        var r = o.el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        o.el.style.setProperty('--ry', ((x - 0.5) * 7).toFixed(2) + 'deg'); o.el.style.setProperty('--rx', ((0.5 - y) * 6).toFixed(2) + 'deg');
        o.el.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); o.el.style.setProperty('--my', (y * 100).toFixed(1) + '%'); o.hov = true;
      });
      o.el.addEventListener('pointerleave', function () { o.el.style.setProperty('--ry', '0deg'); o.el.style.setProperty('--rx', '0deg'); o.hov = false; });
    });
    var spr = document.createElement('canvas'); spr.width = spr.height = 64;
    var sg = spr.getContext('2d'), gr = sg.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,241,226,1)'); gr.addColorStop(0.2, 'rgba(255,209,144,.8)'); gr.addColorStop(0.5, 'rgba(241,158,101,.25)'); gr.addColorStop(1, 'rgba(241,158,101,0)');
    sg.fillStyle = gr; sg.fillRect(0, 0, 64, 64);
    var seed = 21; function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    var R = []; for (var i = 0; i < 400; i++) R.push([rand(), rand(), rand(), rand()]);
    function fr(x) { return x - Math.floor(x); }
    function dot(ctx, x, y, s, a, col) { ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, s, 0, 6.2832); ctx.fill(); }
    function glow(ctx, x, y, g, a) { ctx.globalAlpha = a; ctx.drawImage(spr, x - g / 2, y - g / 2, g, g); }
    function dRect(ctx, x, y, w, h, a, col) { ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.setLineDash([2, 4]); ctx.strokeRect(x, y, w, h); ctx.setLineDash([]); }
    var DRAW = {
      // листы отчётов → частицы → общая сводка
      report: function (ctx, W, H, t) {
        var sx = W * 0.8, sy = H * 0.36, sw = Math.min(150, W * 0.2), sh = sw * 1.25;
        var pages = []; for (var i = 0; i < 4; i++) pages.push([W * (0.36 + 0.075 * i), H * (0.16 + 0.07 * i) + Math.sin(t * 0.8 + i) * 4]);
        ctx.lineWidth = 1;
        pages.forEach(function (p, i) {
          dRect(ctx, p[0], p[1], 54, 70, 0.55, '#F19E65');
          for (var l = 0; l < 5; l++) { ctx.globalAlpha = 0.35; ctx.fillStyle = '#F4F3EF'; ctx.fillRect(p[0] + 8, p[1] + 12 + l * 11, 38 - (l % 3) * 9, 2); }
        });
        ctx.globalCompositeOperation = 'lighter';
        for (var k = 0; k < 90; k++) {
          var r = R[k], pg = pages[Math.floor(r[0] * 4)], u = fr(t * 0.22 + r[1]);
          var x0 = pg[0] + 54, y0 = pg[1] + 35, x1 = sx - sw / 2, y1 = sy + 20 + r[2] * (sh - 40), cx = (x0 + x1) / 2, cy = Math.min(y0, y1) - 40 - r[3] * 50;
          var x = (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * cx + u * u * x1, y = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * cy + u * u * y1;
          dot(ctx, x, y, 1.1 + r[3] * 1.2, Math.sin(u * 3.1416) * 0.9, r[2] < 0.3 ? '#FFF1E2' : (r[2] < 0.7 ? '#FFD190' : '#F19E65'));
        }
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 0.9; ctx.strokeStyle = 'rgba(241,158,101,.8)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(sx - sw / 2, sy, sw, sh, 10); else ctx.rect(sx - sw / 2, sy, sw, sh); ctx.stroke();
        for (var b = 0; b < 6; b++) {
          var w = (sw - 28) * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 0.9 + b * 1.3)));
          ctx.globalAlpha = 0.85; ctx.fillStyle = b === 0 ? '#FFD190' : '#F19E65'; ctx.fillRect(sx - sw / 2 + 14, sy + 18 + b * (sh - 36) / 6, w, 4);
        }
        ctx.globalCompositeOperation = 'lighter'; glow(ctx, sx - sw / 2, sy + sh / 2, 120, 0.35 + 0.15 * Math.sin(t * 2)); ctx.globalCompositeOperation = 'source-over';
      },
      // столбики показателей из точек, растут и перестраиваются
      bars: function (ctx, W, H, t) {
        var n = 7, x0 = W * 0.18, x1 = W * 0.92, base = H * 0.56, step = (x1 - x0) / n, top = H * 0.12;
        var hs = []; for (var i = 0; i < n; i++) hs.push(0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 0.55 + i * 1.7)));
        var mx = Math.max.apply(null, hs);
        ctx.globalAlpha = 0.18; ctx.strokeStyle = '#F4F3EF'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0 - 10, base + 6); ctx.lineTo(x1, base + 6); ctx.stroke();
        for (var i2 = 0; i2 < n; i2++) {
          var h = hs[i2] * (base - top), cx = x0 + step * (i2 + 0.5), best = hs[i2] === mx;
          for (var yy = 0; yy < h; yy += 7) for (var c = -1; c <= 1; c++) dot(ctx, cx + c * 6, base - yy, 1.4, 0.35 + 0.6 * (yy / h), best ? '#FFD190' : '#F19E65');
          if (best) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, cx, base - h, 70, 0.8); ctx.globalCompositeOperation = 'source-over'; }
        }
      },
      // скан детали: рамка с уголками, медная линия, отметки отклонений
      scan: function (ctx, W, H, t) {
        var cx = W * 0.5, cy = H * 0.3, Rr = Math.min(W * 0.26, H * 0.2), u = fr(t * 0.25), sxl = cx - Rr * 1.35 + u * Rr * 2.7;
        var pts = [];
        for (var i = 0; i < 260; i++) { var a = i / 260 * 6.2832, rr = Rr * (1 + 0.13 * (Math.sin(a * 8) > 0 ? 1 : -1)); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
        for (var j = 0; j < 90; j++) { var a2 = j / 90 * 6.2832; pts.push([cx + Math.cos(a2) * Rr * 0.42, cy + Math.sin(a2) * Rr * 0.42]); }
        pts.forEach(function (p) { var sc = p[0] < sxl; dot(ctx, p[0], p[1], sc ? 1.4 : 1, sc ? 0.9 : 0.25, sc ? '#FFD190' : '#F4F3EF'); });
        var defects = [[0.62, 0.2], [2.4, 0.9], [4.3, 1.0]];
        defects.forEach(function (d) {
          var px = cx + Math.cos(d[0]) * Rr * d[1] * 1.08, py = cy + Math.sin(d[0]) * Rr * d[1] * 1.08;
          if (px < sxl) { ctx.globalAlpha = 0.9; ctx.strokeStyle = '#F19E65'; ctx.lineWidth = 1.2; ctx.strokeRect(px - 7, py - 7, 14, 14); ctx.globalCompositeOperation = 'lighter'; glow(ctx, px, py, 36, 0.7); ctx.globalCompositeOperation = 'source-over'; }
        });
        var fx = cx - Rr * 1.45, fy = cy - Rr * 1.45, fw = Rr * 2.9, L = 16;
        ctx.globalAlpha = 0.7; ctx.strokeStyle = '#F4F3EF'; ctx.lineWidth = 1.2; ctx.beginPath();
        [[fx, fy, 1, 1], [fx + fw, fy, -1, 1], [fx, fy + fw, 1, -1], [fx + fw, fy + fw, -1, -1]].forEach(function (q) { ctx.moveTo(q[0] + q[2] * L, q[1]); ctx.lineTo(q[0], q[1]); ctx.lineTo(q[0], q[1] + q[3] * L); });
        ctx.stroke();
        var lg = ctx.createLinearGradient(sxl - 40, 0, sxl, 0); lg.addColorStop(0, 'rgba(241,158,101,0)'); lg.addColorStop(1, 'rgba(241,158,101,.22)');
        ctx.globalAlpha = 1; ctx.fillStyle = lg; ctx.fillRect(sxl - 40, fy, 40, fw);
        ctx.globalAlpha = 0.95; ctx.fillStyle = '#FFD190'; ctx.fillRect(sxl - 1, fy, 2, fw);
      },
      // частицы поднимаются по лучу под пилюлей
      beam: function (ctx, W, H, t) {
        var cx = W / 2, y0 = H * 0.2 + 30, y1 = H * 0.62;
        ctx.globalCompositeOperation = 'lighter';
        for (var k = 0; k < 120; k++) { var r = R[k], u = fr(r[0] - t * (0.08 + r[1] * 0.1)), y = y0 + (y1 - y0) * u, spread = (r[2] - 0.5) * W * 0.3 * u; dot(ctx, cx + spread, y, 0.8 + r[3] * 1.2, (1 - u) * 0.8, r[3] < 0.4 ? '#FFF1E2' : '#FFD190'); }
        ctx.globalCompositeOperation = 'source-over';
      },
      // медленная орбита точек за призывом
      orbit: function (ctx, W, H, t) {
        var cx = W * 0.72, cy = H * 0.28, rr = Math.min(W, H) * 0.24;
        for (var k = 0; k < 140; k++) { var r = R[k + 150], a = r[0] * 6.2832 + t * (0.12 + r[1] * 0.1), rad = rr * (0.85 + r[2] * 0.3); dot(ctx, cx + Math.cos(a) * rad, cy + Math.sin(a) * rad * 0.42, 0.7 + r[3], 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(a)), '#F19E65'); }
        ctx.globalCompositeOperation = 'lighter'; glow(ctx, cx, cy, 70, 0.5); ctx.globalCompositeOperation = 'source-over';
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

  frVals() {
    var p = this.state.frp || 0, out = {};
    var mob = typeof window !== 'undefined' && window.innerWidth < 768;
    function cl(x) { return Math.max(0, Math.min(1, x)); }
    function sm(a, b, x) { var q = cl((x - a) / (b - a)); return q * q * (3 - 2 * q); }
    // карточка: сжимается из полноэкранной в рамку, в конце снова раскрывается на весь экран
    var k = sm(0, 0.07, p) * (1 - sm(0.85, 0.96, p));
    var top = (mob ? 70 : 90) * k, side = (mob ? 8 : 1.5 * window.innerWidth / 100) * k, bot = (mob ? 8 : 1.5 * window.innerHeight / 100) * k;
    out.frCard = 'inset: ' + top.toFixed(1) + 'px ' + side.toFixed(1) + 'px ' + bot.toFixed(1) + 'px; border-radius: ' + (20 * k).toFixed(1) + 'px; border-color: rgba(244,243,239,' + (0.14 * k).toFixed(3) + ');';
    var ST = [0.10, 0.38, 0.64], act = 0, gone = 1 - sm(0.82, 0.9, p);
    for (var m = 0; m < 3; m++) if (p >= ST[m]) act = m;
    for (var m2 = 0; m2 < 3; m2++) {
      var w = sm(ST[m2], ST[m2] + 0.06, p), op = w * (m2 === act ? 1 : 0.42) * gone;
      out['frM' + m2] = 'opacity: ' + op.toFixed(3) + '; --fy: ' + ((1 - w) * 18).toFixed(1) + 'px; --ph: ' + (m2 < act ? 0 : 1) + '; pointer-events: ' + (op > 0.3 ? 'auto' : 'none') + ';';
      out['frS' + m2] = 'frSt';
    }
    out['frS' + act] = 'frSt on';
    out.frNo = String(act + 1);
    var reducedF = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    out.frPin = (this.state.frOn || reducedF) ? '' : 'visibility: hidden;';
    var hp = this.state.hp || 0;
    out.fxGlowS = 'opacity: ' + (1 - cl((hp - 0.25) / 0.3)).toFixed(3) + ';';
    out.frBeam = 'opacity: ' + (sm(0.06, 0.2, p) * (1 - sm(0.8, 0.9, p)) * (0.75 + 0.25 * sm(0.6, 0.75, p))).toFixed(3) + ';';
    out.frHud = 'opacity: ' + (sm(0.05, 0.12, p) * (1 - sm(0.84, 0.9, p))).toFixed(3) + ';';
    return out;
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
    var coK = this.state.coK || 0;
    rmv.coN0 = String(Math.round(15 * coK)); rmv.coN1 = String(Math.round(5 * coK)); rmv.coN2 = String(Math.round(7 * coK));
    return Object.assign(rmv, { rtCls: this.state.rtOn ? 'imp-on' : '', svC1: st(o1, -1), svC2: st(o2, 1), svC3: st(o3, 1), svR0: act === 0 ? 'on' : '', svR1: act === 1 ? 'on' : '', svR2: act === 2 ? 'on' : '',
      svBar: 'width: ' + r(cl(hp) * 100) + '%;', svHint: 'opacity: ' + r(1 - cl(hp / 0.06)) + ';', fxBloom: 'opacity: ' + r(Math.max(0, 1 - Math.abs(hp - 0.52) / 0.16) * 0.9) + ';', fxDark: 'opacity: ' + r(cl((hp - 0.86) / 0.12)) + ';', fxFallback: this.state.fxFail ? '' : 'display: none;', svMetaS: 'opacity: ' + r(1 - cl((hp - 0.1) / 0.2)) + ';', svFr: String(fr).padStart(3, '0') }, this.frVals());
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
      { name: 'Щербинская типография', ind: 'Полиграфия · группа РТ-Техприёмка', tag: 'ИИ-платформа', title: 'Запустили ИИ-платформу в типографии',
        task: 'Данные о качестве и производстве собирались вручную в таблицах, сводка для руководства готовилась несколько дней.',
        sol: 'Подключили платформу ТехИкс: единые формы ввода с проверкой, автоматическая сводка и дашборды для руководства.',
        res: 'Отклонения видны в одном окне сразу после ввода данных. [подтвердить]',
        m1: '[N] дней', m1t: 'экономия на подготовке сводки', m2: '2026', m2t: 'запуск платформы' },
      { name: 'Система премирования', ind: 'АО «РТ-Техприёмка»', tag: 'Корпоративная цифровая система', title: 'Перевели премирование сотрудников в цифру',
        task: 'Показатели для расчёта премий собирались из разных подразделений вручную, расчёт занимал время и вызывал вопросы.',
        sol: 'Внедрили корпоративную цифровую систему премирования на базе платформы ТехИкс.',
        res: 'Расчёт по единым показателям, прозрачный для руководителей и сотрудников. [подтвердить]',
        m1: '[N]', m1t: 'сотрудников в системе', m2: '2026', m2t: 'запуск системы' },
      { name: 'ИИ-платформа качества', ind: 'АО «РТ-Техприёмка»', tag: 'Управление качеством', title: 'Собственная ИИ-платформа для управления качеством',
        task: 'Нужна единая картина качества по предприятиям группы — от участка до руководства компании.',
        sol: 'Платформа собирает данные по всей структуре, считает отклонения, а ИИ-агенты готовят отчёты по запросу на естественном языке.',
        res: 'Руководство получает сводку по качеству без ручного свода. [подтвердить]',
        m1: '[N]', m1t: 'подразделений подключено', m2: '2026', m2t: 'представлена платформа' }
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
      { name: 'Щербинская типография', ind: 'Полиграфия · группа РТ-Техприёмка', tag: 'ИИ-платформа', title: 'Запустили ИИ-платформу в типографии',
        task: 'Данные о качестве и производстве собирались вручную в таблицах, сводка для руководства готовилась несколько дней.',
        sol: 'Подключили платформу ТехИкс: единые формы ввода с проверкой, автоматическая сводка и дашборды для руководства.',
        res: 'Отклонения видны в одном окне сразу после ввода данных. [подтвердить]',
        m1: '[N] дней', m1t: 'экономия на подготовке сводки', m2: '2026', m2t: 'запуск платформы' },
      { name: 'Система премирования', ind: 'АО «РТ-Техприёмка»', tag: 'Корпоративная цифровая система', title: 'Перевели премирование сотрудников в цифру',
        task: 'Показатели для расчёта премий собирались из разных подразделений вручную, расчёт занимал время и вызывал вопросы.',
        sol: 'Внедрили корпоративную цифровую систему премирования на базе платформы ТехИкс.',
        res: 'Расчёт по единым показателям, прозрачный для руководителей и сотрудников. [подтвердить]',
        m1: '[N]', m1t: 'сотрудников в системе', m2: '2026', m2t: 'запуск системы' },
      { name: 'ИИ-платформа качества', ind: 'АО «РТ-Техприёмка»', tag: 'Управление качеством', title: 'Собственная ИИ-платформа для управления качеством',
        task: 'Нужна единая картина качества по предприятиям группы — от участка до руководства компании.',
        sol: 'Платформа собирает данные по всей структуре, считает отклонения, а ИИ-агенты готовят отчёты по запросу на естественном языке.',
        res: 'Руководство получает сводку по качеству без ручного свода. [подтвердить]',
        m1: '[N]', m1t: 'подразделений подключено', m2: '2026', m2t: 'представлена платформа' }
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
    var MDN = ['ТехИкс Монитор — контроль исполнительской дисциплины', 'Платформа «Ядро» — сбор и свод отчётности', 'АСУК — цифровая система управления качеством', 'РМС — управление парком промышленных роботов', 'ИИ-агенты для предприятий', 'Внедрение СЭД «Директум»'];
    var selfM = this, md = this.state.md, mdErr = this.state.mdErr || {};
    MDN.forEach(function (n, i) {
      svv['mdOpen' + i] = function () { selfM.setState({ md: i, mdSent: false, mdErr: {} }); };
      svv['mdKey' + i] = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selfM.setState({ md: i, mdSent: false, mdErr: {} }); } };
    });
    if (!this.mdEsc && typeof window !== 'undefined') { this.mdEsc = function (e) { if (e.key === 'Escape' && selfM.state.md != null) selfM.setState({ md: null }); }; window.addEventListener('keydown', this.mdEsc); }
    Object.assign(svv, this.hxVals(), this.bnVals()); svv.mdShow = md != null; svv.mdDir = md != null ? MDN[md] : '';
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
    for (var di = 0; di < 6; di++) (function (k) { var on = dsel === k; svv['dirCls' + k] = 'chip' + (on ? ' on' : ''); svv['dirAria' + k] = on ? 'true' : 'false'; svv['dirPick' + k] = function () { selfD.setState({ dir: selfD.state.dir === k ? null : k }); }; })(di);
    var mOpen = !!this.state.M && !!this.state.menu, selfM = this;
    svv.menuOpen = mOpen; svv.menuExp = mOpen ? 'true' : 'false';
    svv.burgPath = mOpen ? 'M5 5l10 10M15 5L5 15' : 'M3 7h14M3 13h14';
    svv.toggleMenu = function () { selfM.setState({ menu: !selfM.state.menu }); };
    svv.closeMenu = function () { selfM.setState({ menu: false }); };
    return Object.assign(formVals, svv, this.svVals(), { ctaA: true, ctaB: false, ctaC: false, abSplit: ab === 'Фото + список', abReel: ab === 'Лента', abBento: ab === 'Мозаика', abChain: ab === 'Цепочка производства', abPhoto: ab === 'Фото-плитки', abList: ab === 'Крупный список', abTiles: ab === 'Плитки (исходный)', vWrap: vWrap, heroTxt: heroTxt, rdStyle: rdStyle, scStyle: scStyle, tempTxt: tempTxt, zoneTxt: zoneTxt, scW: scW, scMk: scMk });
  }
}

export default Component;
