// Each function maps a character cell to the brightness of a product symbol.
const { sin, cos, abs, hypot, max, min, PI } = Math;
const clamp = x => max(0, min(1, x));
const band = (distance, width) => clamp(1 - abs(distance) / width);

function globe(x, y, t) {
  const depth = Math.sqrt(max(0, 1 - x*x - y*y));
  if (!depth) return 0;
  const longitude = Math.atan2(x, depth) + t * .45;
  const grid = max(band(sin(longitude * 9), .42), band(sin(Math.asin(y) * 11), .52));
  return (.34 + .66 * grid) * (.61 + .3 * depth - .28 * x - .18 * y);
}

function core(x, y, t) {
  const angle = t * .32;
  const u = x * cos(angle) + y * sin(angle);
  const v = y * cos(angle) - x * sin(angle);
  const radius = max(abs(u), abs(v));
  if (radius > .78) return 0;
  return max(band(sin(radius * 16 - t), .56), band(radius - .76,.05), .2);
}

function waves(x, y, t, count=5) {
  const envelope = .64 * Math.exp(-x*x * 1.35);
  let light = 0;
  for (let i = 0; i < count; i++) {
    const offset=count===5 ? i*1.26 : i*1.63;
    light = max(light, band(y - envelope * sin(x * 5 + t + offset), count===5 ? .085 : .15) * (1 - .09 * i));
  }
  return light;
}

function gear(x, y, t) {
  const r = hypot(x, y);
  const angle = Math.atan2(y, x) + t * .28;
  const edge = .8 + .1 * Math.tanh(5 * sin(angle * 12));
  if (r > edge || r < .26) return 0;
  return max(band(r - edge,.1), band(r - .3,.08), .38 + .28 * cos(angle * 6));
}

function orbits(x, y, t) {
  let light = band(hypot(x,y), .24);
  for (let i = 0; i < 3; i++) {
    const a = PI * i / 3 + .22 * t;
    const u = x * cos(a) - y * sin(a);
    const v = x * sin(a) + y * cos(a);
    light = max(light, band(hypot(u, v * 2.9) - 1, .15), band(hypot(u - cos(t+i), v - sin(t+i)/2.9), .12));
  }
  return light;
}

function documents(x, y, t) {
  for (let i = 0; i < 3; i++) {
    const u = x + (1 - i) * .18;
    const v = y - (1 - i) * .14;
    if (abs(u) > .54 || abs(v) > .76) continue;
    const border = max(band(abs(u) - .52,.055), band(abs(v) - .74,.055));
    if (abs(u) > .37 || abs(v) > .52) return border;
    return band(sin(v * 18),.69) * (.65 + .32 * cos(v * 5 - t * 2));
  }
  return 0;
}

const symbols = [globe, core, waves, gear, orbits, documents];
export const alphabet = ' .:;+=ox%#@';
const noise = '01@$%#&*<>/{}';

// Rollout milestones and product cards share the same geometric fields.
export const rolloutSymbols = {waves,gear,documents,orbits,globe};

function terminal(canvas, index, reduced) {
  const ctx = canvas.getContext('2d');
  const copper = getComputedStyle(canvas).getPropertyValue('--copper').trim() || '#F19E65';
  const glass = canvas.closest('.hxGlass');
  glass.classList.add('pending');
  const pointer = { x: -500, y: -500 };
  let width, height, step, rows, cols, start, pulse;
  function resize() {
    held=false;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = min(2, devicePixelRatio);
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.scale(scale, scale);
    step = max(4, min(width / 56, height / 29));
    rows = Math.ceil(height / (step * 1.25));
    cols = Math.ceil(width / step);
    ctx.font = 'bold ' + step * 1.22 + 'px monospace';
    ctx.textBaseline = 'middle';
  }
  function point(event) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
  }
  canvas.onpointermove = point;
  canvas.onpointerleave = () => { pointer.x = -500; };
  canvas.onpointerdown = event => {
    point(event);
    pulse = { ...pointer, time: performance.now() };
  };

  // Use exactly the same glyph centres, sizes and phase as the live terminal.
  let phase=0, previous, held=false;
  function sample(pinTop, canvasTop, w, h, slot=index) {
    if (width !== canvas.clientWidth || height !== canvas.clientHeight) resize();
    const box=canvas.getBoundingClientRect(), cells=[];
    // When the user jumps back, the previous horizontal transform can persist for one frame.
    const stage=canvas.closest('.hxStage').getBoundingClientRect();
    const card=canvas.closest('.hxCard').getBoundingClientRect();
    const left=stage.left+slot*card.width+box.left-card.left;
    const radius=min(height*.405,width*.39);
    if (!radius) return cells;
    for(let j=0;j<rows;j++){
      const y=(j+.5)*step*1.25;
      for(let i=0;i<cols;i++){
        const x=(i+.5)*step;
        const u=(x-width/2)/radius, v=(y-height/2)/radius;
        const light=symbols[index](index===2 ? u*.74 : u,v,phase);
        if(light<.08)continue;
        cells.push([2*(left+x)/w-1,1-2*(box.top-pinTop-canvasTop+y)/h,light,2*(left+width/2)/w-1]);
      }
    }
    return cells;
  }
  function draw(now, holding=false) {
    if (width !== canvas.clientWidth || height !== canvas.clientHeight) resize();
    if (!height || !width) return;
    if(holding && held)return;
    held=holding;
    if (start === undefined) {
      const delay = index % 3 * 135;
      start = now + delay;
      glass.style.setProperty('--wait', delay + 'ms');
      glass.classList.replace('pending', 'ready');
    }
    if (!holding && !reduced && previous !== undefined) phase+=min(80,now-previous)/1000;
    previous=now;
    const t=phase;
    const progress = reduced || holding || glass.classList.contains('assembled') ? 1 : clamp((now - start) / 1150);
    const radius = min(height * .405, width * .39);
    const wave = pulse && !reduced ? (now - pulse.time) * .47 : -1;
    ctx.clearRect(0, 0, width, height);
    for (let j = 0; j < rows; j++) {
      const y = (j + .5) * step * 1.25;
      for (let i = 0; i < cols; i++) {
        const x = (i + .5) * step;
        const dx = x - pointer.x, dy = y - pointer.y;
        const hover = reduced || holding ? 0 : clamp(1 - hypot(dx, dy) / (radius * .78));
        const ring = wave < 0 ? 0 : band(hypot(x - pulse.x, y - pulse.y) - wave, 32);
        const heat = max(hover, ring);
        const u = (x - width / 2 - dx * hover * .75) / radius;
        const v = (y - height / 2 - dy * hover * .75) / radius;
        const light = symbols[index](index === 2 ? u * .74 : u, v, t);
        if (light < .08 && heat < .05) continue;
        const random = Math.random();
        const scrambled = random < heat * 1.55;
        // The entrance sweep lights only the symbol. Copper is reserved for interaction.
        const scan = progress < 1 ? band(x / width * .74 + y / height * .26 - progress * 1.32 + .16, .16) : 0;
        ctx.fillStyle = scrambled ? (random < .08 ? '#ffd2aa' : copper) : '#f7f3ee';
        ctx.globalAlpha = clamp(scrambled ? (.22 + random * .77) * (heat + light) : light + scan * .34);
        ctx.fillText(scrambled || random < scan * .45 ? noise[Math.floor(Math.random() * noise.length)] :
          alphabet[Math.ceil(clamp(light) * (alphabet.length - 1))], x, y);
      }
    }
  }
  return { canvas, draw, sample };
}

export function mountProducts(owner) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pin = document.querySelector('#services .hxPin');
  const cards = Array.from(pin.querySelectorAll('.hxScreen canvas'), (canvas, i) => terminal(canvas, i, reduced));
  // Upload once per crossing or resize. The GPU interpolates the existing hero particles.
  owner.frSample = (w,h,canvasTop) => {
    const pinTop=pin.getBoundingClientRect().top;
    const firstRow=cards.slice(0,owner.hxColumns());
    for(const card of firstRow){
      card.canvas.closest('.hxGlass').classList.add('assembled');
    }
    const groups=firstRow.map(c=>c.sample(pinTop,canvasTop,w,h));
    if(groups.some(cells=>!cells.length))return false;
    const count=owner.frCount, targets=new Float32Array(count*4);
    for(let i=0;i<count;i++){
      const cells=groups[i%groups.length];
      const cell=cells[Math.floor(i/groups.length)%cells.length];
      targets[i*4]=cell[0];
      targets[i*4+1]=cell[1];
      targets[i*4+2]=(.054+1.6*cell[2]*cell[2])*min(1,5*cells.length*groups.length/count);
      targets[i*4+3]=cell[3];
    }
    owner.frUpload(targets);
    return true;
  };
  owner.lastProductCells = (w,h) => {
    const pinTop=pin.getBoundingClientRect().top;
    return cards.slice(-owner.hxColumns()).map((card,slot)=>{
      card.canvas.closest('.hxGlass').classList.add('assembled');
      return card.sample(pinTop,0,w,h,slot);
    });
  };
  const visible = new Set();
  let frame, last = -Infinity;
  function animate(now) {
    if (!visible.size) return;
    if (now - last >= 40 && !pin.classList.contains('hxOff')) {
      last = now;
      const hold=(owner.frTransfer>0 && owner.frTransfer<1) || pin.parentElement.hasAttribute('data-depart');
      for (const card of visible) card.draw(now,hold);
    }
    frame = requestAnimationFrame(animate);
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const card = cards.find(item => item.canvas === entry.target);
      if (entry.isIntersecting) visible.add(card);
      else visible.delete(card);
    }
    cancelAnimationFrame(frame);
    if (!reduced) frame = requestAnimationFrame(animate);
  }, {threshold: .01});
  const resize = new ResizeObserver(() => {
    if (reduced) cards.forEach(card => card.draw(0));
  });
  for (const card of cards) {
    if (reduced) resize.observe(card.canvas);
    else observer.observe(card.canvas);
  }
  return () => {
    cancelAnimationFrame(frame);
    owner.frSample=null;
    owner.lastProductCells=null;
    observer.disconnect();
    resize.disconnect();
  };
}
