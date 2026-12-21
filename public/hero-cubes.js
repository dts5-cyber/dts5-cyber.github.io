// Координаты в исходном кадре logo_poster.jpg. Порядок по рядам: 0 1 2 / 3 4 / 5.
const outlines = [
  'M431 113 Q431 92 453 89 L493 85 H642 Q675 85 675 116 V280 Q675 300 654 306 L636 312 H456 Q431 312 431 286Z',
  'M682 115 Q682 89 714 87 H888 Q917 87 917 116 V286 Q917 315 890 315 L707 314 Q682 314 682 287Z',
  'M930 118 Q930 88 962 88 L1137 90 Q1165 91 1164 117 L1162 286 Q1161 318 1137 317 L951 316 Q928 315 929 289Z',
  'M682 355 Q682 333 718 323 H891 Q918 323 917 353 L915 514 Q914 543 888 543 L706 541 Q681 541 681 517Z',
  'M929 353 Q929 325 955 325 L1131 326 Q1162 327 1162 357 L1161 518 Q1160 549 1135 548 L951 546 Q927 546 928 521Z',
  'M927 582 Q927 550 953 549 L1135 551 Q1152 551 1163 582 L1160 750 Q1159 779 1133 777 L951 775 Q927 774 927 747Z'
];
const centers = [[552,199],[800,201],[1046,203],[799,433],[1045,436],[1044,663]];
// Соседи, ось контакта, положение грани и зазор в первом кадре.
const seams = [
  [0,1,0,669,13], [1,2,0,917,13], [3,4,0,916,13],
  [1,3,1,314,9], [2,4,1,316,9], [4,5,1,547,3]
];
// Координаты ячеек знака .eco-mark в его viewBox 45 × 45.
const cells = [[0,0],[1,0],[2,0],[1,1],[2,1],[2,2]];
const clamp = (n,lo,hi) => Math.max(lo,Math.min(hi,n));
const lerp = (a,b,t) => a+(b-a)*t;
const smooth = t => t*t*(3-2*t);
const surface = (w,h) => {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas.getContext('2d');
};

// Восстанавливаем фон за стеклом от ближайших пикселей один раз при загрузке.
function makeBackdrop(photo, shapes) {
  const {naturalWidth:w,naturalHeight:h} = photo;
  const back = surface(w,h);
  back.drawImage(photo,0,0);
  const mask = new Path2D();
  for (const shape of shapes) mask.addPath(shape);
  back.globalCompositeOperation = 'destination-out';
  back.lineWidth = 3;
  back.stroke(mask);
  back.fill(mask);
  back.globalCompositeOperation = 'destination-over';
  // За нижним кубиком продолжаем освещённый пол вдоль линии горизонта.
  // Берём соседний участок кадра, слегка наклоняя его к правому источнику света.
  const floor=surface(242,236);
  floor.setTransform(1,.07,0,1,0,0);
  floor.drawImage(photo,732,544,186,236,0,0,242,236);
  floor.resetTransform();
  // Сводим края с фоном, чтобы при движении стекла не открывался стык.
  const fade=floor.createRadialGradient(121,110,68,121,110,116);
  fade.addColorStop(0,'#000');
  fade.addColorStop(1,'transparent');
  floor.globalCompositeOperation='destination-in';
  floor.fillStyle=fade;
  floor.fillRect(0,0,242,236);
  back.drawImage(floor.canvas,924,550);
  // Расширяем фон от чистых краёв к центру маски. Полупрозрачные
  // пиксели каждого масштаба плавно смешиваются со следующим слоем.
  for (let step=4;step<=64;step*=2) {
    const sample=surface(Math.round(w/step),Math.round(h/step));
    sample.imageSmoothingQuality='high';
    sample.drawImage(back.canvas,0,0,sample.canvas.width,sample.canvas.height);
    for (let pass=0;pass<6;pass++) back.drawImage(sample.canvas,0,0,w,h);
  }
  back.fillStyle='#241612';
  back.fillRect(0,0,w,h);
  return back.canvas;
}

function makeCube(photo,shape,i) {
  const [x,y]=centers[i];
  const tile=surface(256,248);
  tile.translate(128-x,124-y);
  tile.clip(shape);
  if (i===0) {
    // Лицевая и правая грани сходятся на медном ребре. Убираем лишнюю
    // глубину боковины, сохраняя высоту и блики лицевой грани.
    tile.drawImage(photo,431,85,215,227,434,85,220,227);
    tile.drawImage(photo,646,85,29,227,654,85,15,227);
  } else {
    tile.drawImage(photo,0,0);
  }
  // Стекло ловит свет сильнее на светлых фасках, чем в тёмном центре.
  const mask=surface(256,248);
  const pixels=tile.getImageData(0,0,256,248);
  const highlights=mask.createImageData(pixels);
  const data=pixels.data;
  for (let j=0;j<data.length;j+=4) {
    const light=clamp((data[j]*.7+data[j+1]*.3-16)/112,0,1);
    highlights.data[j+3]=data[j+3]*light;
    // Просвет в центре грани плавно сходит на нет у фасок и ярких отражений.
    const pixel=j/4;
    const px=Math.abs(pixel%pixels.width-128);
    const py=Math.abs(Math.floor(pixel/pixels.width)-124);
    const face=smooth(clamp(Math.min(108-px,102-py)/22,0,1));
    data[j+3]*=1-.38*face*(1-light);
  }
  tile.putImageData(pixels,0,0);
  mask.putImageData(highlights,0,0);
  return {image:tile.canvas, mask:mask.canvas, center:[x,y], offset:[0,0], speed:[0,0]};
}

// Выделяем два медных отражения из кадра. Рисунок мокрого пола остаётся на месте.
function floorReflection(background) {
  const x=852,y=786,w=384,h=116;
  const floor=background.getContext('2d');
  const base=floor.getImageData(x,y,w,h);
  const light=surface(w,h);
  const pixels=light.createImageData(w,h);
  for (let i=0;i<w*h;i++) {
    const j=i*4, px=x+i%w, py=Math.floor(i/w);
    const distance=Math.min(Math.abs(px-958),Math.abs(px-1150));
    const fade=clamp((80-distance)/38,0,1)*clamp(py/24,0,1);
    const copper=clamp((base.data[j]-base.data[j+2]-12)/75,0,1);
    for(let k=j;k<j+3;k++) {
      pixels.data[k]=base.data[k]*fade*copper*.87;
      base.data[k]-=pixels.data[k];
    }
    pixels.data[j+3]=255;
  }
  floor.putImageData(base,x,y);
  light.putImageData(pixels,0,0);
  return (ctx,dx,dy)=>{
    // По вертикали отражение следует в обратную сторону. Нижний край закреплён.
    ctx.drawImage(light.canvas,x+dx,y-dy,w,h+dy);
  };
}

function makeLighting(background) {
  const reflect=floorReflection(background);
  const sheen=surface(256,248);
  const lamp=surface(192,192);
  const glow=lamp.createRadialGradient(96,96,0,96,96,96);
  glow.addColorStop(0,'#fff2d6');
  glow.addColorStop(.16,'#ffbb72cf');
  glow.addColorStop(.42,'#ff732457');
  glow.addColorStop(1,'#e6460000');
  lamp.fillStyle=glow;
  lamp.fillRect(0,0,192,192);
  function spot(ctx,x,y,rx,ry,power) {
    ctx.globalAlpha=power;
    ctx.drawImage(lamp.canvas,x-rx,y-ry,rx*2,ry*2);
  }
  // Стороны, обращённые к тёплым источникам света в исходном кадре.
  const edges=[[102,108],[-107,106],[-108,-108],[106,-101],[-108,106],[107,-99]]
    .map(([side,rim])=>({side,rim,x:0,y:0,u:0,v:0}));
  return (ctx,cubes,mix,travel,target,ambient)=>{
    const enamel=smooth(clamp((travel-.55)/.42,0,1));
    const side=target.unit*11;
    const sx=lerp(1,side/236,travel),sy=lerp(1,side/224,travel);
    const bottom=cubes[5];
    const dx=bottom.offset[0]*mix,dy=bottom.offset[1]*mix;
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=ambient;
    if (ambient) reflect(ctx,dx,dy);
    spot(ctx,1044+dx,795-dy*.35,208,38,ambient*mix*clamp(.18+dy*.009,.04,.25));
    for (let i=0;i<cubes.length;i++) {
      const cube=cubes[i];
      const [ox,oy]=cube.offset;
      const edge=edges[i];
      const [col,row]=cells[i];
      edge.x=lerp(cube.center[0]+ox*mix,target.x+(col-1)*17*target.unit,travel);
      edge.y=lerp(cube.center[1]+oy*mix,target.y+(row-1)*17*target.unit,travel);
      // Смещение блика по скруглённой грани ограничено даже при резком толчке.
      edge.u=80*Math.tanh(.12*ox+.074*(oy+6));
      edge.v=80*Math.tanh(.10*(oy+6)-.07*ox);
      const strength=mix*(.55+.25*Math.min(1,Math.hypot(...cube.speed)/140));
      spot(ctx,edge.x+edge.side*sx,edge.y+edge.v*sy,102*sx,145*sy,strength*.33);
      spot(ctx,edge.x+edge.u*sx,edge.y+edge.rim*sy,145*sx,84*sy,strength*.24);
    }
    ctx.restore();
    for (let i=0;i<cubes.length;i++) {
      const cube=cubes[i];
      const {x,y,side,rim,u,v}=edges[i];
      ctx.save();
      ctx.translate(x,y);
      ctx.scale(sx,sy);
      ctx.drawImage(cube.image,-128,-124);
      sheen.clearRect(0,0,256,248);
      sheen.globalCompositeOperation='source-over';
      spot(sheen,128+side,124+v,30,82,.92);
      spot(sheen,128+u,124+rim,86,20,.78);
      sheen.globalAlpha=1;
      sheen.globalCompositeOperation='destination-in';
      sheen.drawImage(cube.mask,0,0);
      ctx.save();
      ctx.globalAlpha=mix;
      ctx.globalCompositeOperation='lighter';
      ctx.drawImage(sheen.canvas,-128,-124);
      ctx.restore();
      // Блик заполняет грани. На финише получаем точные квадраты SVG.
      if (enamel>0) {
        ctx.globalAlpha=enamel;
        ctx.fillStyle='rgb(244,'+Math.round(175+68*enamel)+','+Math.round(125+114*enamel)+')';
        ctx.beginPath();
        ctx.roundRect(-118,-112,236,224,26*(1-enamel));
        ctx.fill();
      }
      ctx.restore();
    }
  };
}

// Дым освещён сзади вдоль линии пола. Работаем в четверть разрешения
// первого кадра, а стекло и искры рисуем поверх в полном разрешении.
function makeSmoke() {
  const w=400,h=140,top=128;
  const mist=surface(w,h);
  const pixels=mist.createImageData(w,h);
  const mask=new Float32Array(w*h);
  const texture=new Float32Array(256*256);
  let seed=7351;
  const bell=t=>Math.exp(-t*t);
  function sample(field,x,y) {
    const ix=Math.floor(x),iy=Math.floor(y);
    const u=x-ix,v=y-iy;
    const a=ix&255,b=(ix+1)&255,c=(iy&255)*256,d=((iy+1)&255)*256;
    return (1-v)*((1-u)*field[c+a]+u*field[c+b])+v*((1-u)*field[d+a]+u*field[d+b]);
  }
  // Бесшовное поле с крупными клубами и мелкими завихрениями.
  const random=texture.map(()=>((seed=Math.imul(seed,1664525)+1013904223|0)/2147483648));
  for (let size=32,amp=.72;size>=1;size/=2,amp*=.57) {
    for(let i=0;i<texture.length;i++) {
      const x=(i%256)/size,y=(i>>8)/size;
      const a=Math.floor(x),b=Math.floor(y);
      const u=smooth(x-a),v=smooth(y-b);
      const l=a*size,r=((a+1)*size)&255,t=b*size*256,f=(((b+1)*size)&255)*256;
      texture[i]+=amp*((1-v)*((1-u)*random[t+l]+u*random[t+r])+v*((1-u)*random[f+l]+u*random[f+r]));
    }
  }
  for(let i=0;i<mask.length;i++) {
    const x=i%w*4,y=top+Math.floor(i/w)*4;
    const rise=644+30*bell((x-1300)/310)-y;
    const light=bell((x-760)/295)+.86*bell((x-1290)/185);
    const depth=bell((rise-55)/175)*smooth(clamp((rise+14)/52,0,1));
    const warmth=light*bell(rise/174);
    mask[i]=depth*(.78*light+.55*bell((x-460)/240));
    pixels.data[4*i]=136+114*warmth;
    pixels.data[4*i+1]=114+24*warmth;
    pixels.data[4*i+2]=107-32*warmth;
  }
  let previous=-1;
  return (ctx,time,opacity)=>{
    if (time-previous>=1/30) {
      previous=time;
      for(let i=0;i<mask.length;i++) {
        if (mask[i]<.008) continue;
        const x=i%w,y=Math.floor(i/w);
        const u=x*.82-time*4.8,v=y*.98+time*7;
        const swirl=sample(texture,u*.58+time*1.9,v*.55+time*2.4);
        const lift=sample(texture,u*.64+73,v*.68+time*3);
        const a=u+swirl*19,b=v+lift*14;
        const density=sample(texture,a,b)+.34*sample(texture,a*1.94+time*2,b*2.14);
        pixels.data[i*4+3]=mask[i]*112*smooth(clamp((density+.38)/1.12,0,1));
      }
      mist.putImageData(pixels,0,0);
    }
    ctx.save();
    ctx.globalAlpha=opacity;
    ctx.globalCompositeOperation='screen';
    ctx.drawImage(mist.canvas,0,top,w*4,h*4);
    ctx.restore();
  };
}

export async function mountHero(photo,landing) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const opening = photo.closest('.opening');
  const mark = opening.querySelector('.eco-mark');
  await photo.decode();
  if (!photo.isConnected || photo.naturalWidth!==1600 || photo.naturalHeight!==902) return;
  const ctx = surface(1600,902);
  if (!ctx) return;
  const layer = ctx.canvas;
  layer.className = 'hero-cubes';
  layer.setAttribute('aria-hidden','true');
  const paths = outlines.map(s=>new Path2D(s));
  const background = makeBackdrop(photo,paths);
  // Фон очищаем по исходному силуэту, для стекла и указателя берём новый.
  paths[0]=new Path2D('M434 113 Q434 92 457 89 L497 85 H640 Q669 85 669 116 V282 Q669 312 642 312 H460 Q434 312 434 286Z');
  const cubes = paths.map((path,i)=>makeCube(photo,path,i));
  const drawCubes = makeLighting(background);
  // При отдалении видна вся площадка за стеклом. Размываем её один раз,
  // чтобы под кубиками не оставалось прямоугольных следов исходного кадра.
  const haze=surface(12,7);
  haze.imageSmoothingQuality='high';
  haze.drawImage(background,0,0,12,7);
  let smoke;
  photo.after(layer);
  const target={};
  // Переводим реальное положение знака в пиксели кадра с учётом object-fit:cover.
  function measure() {
    const rect=layer.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dest=mark.getBoundingClientRect();
    const scale=Math.max(rect.width/1600,rect.height/902);
    target.unit=dest.width/(45*scale);
    target.x=800+(dest.left+dest.width/2-rect.left-rect.width/2)/scale;
    target.y=451+(dest.top+dest.height/2-rect.top-rect.height/2)/scale;
  }
  measure();
  const layout=new ResizeObserver(measure);
  layout.observe(layer);
  layout.observe(mark);
  layout.observe(opening.querySelector('.eco-map'));
  layout.observe(opening.querySelector('.eco-top'));
  let frame=0,last=0,clock=0,weight=0,mouse=null,contact=-1,lastPush=-1,lastFlash=-1;
  const flashes=[];

  function move(event) {
    if (!frame || event.pointerType!=='mouse' || scrollY>1) return;
    const rect=layer.getBoundingClientRect();
    const scale=Math.max(rect.width/1600,rect.height/902);
    const x=(event.clientX-rect.left-rect.width/2)/scale+800;
    const y=(event.clientY-rect.top-rect.height/2)/scale+451;
    const prev=mouse;
    mouse={x,y};
    const index=cubes.findIndex((c,i)=>ctx.isPointInPath(paths[i],x-c.offset[0],y-c.offset[1]));
    const entered=contact!==index;
    contact=index;
    if (!prev || index<0) return;
    const dx=x-prev.x, dy=y-prev.y;
    const length=Math.hypot(dx,dy);
    if (length<.25) return;
    const c=cubes[index];
    const impulse=(entered ? 185 : 0)+Math.min(100,length*2.9);
    c.speed[0]=clamp(c.speed[0]+dx/length*impulse,-320,320);
    c.speed[1]=clamp(c.speed[1]+dy/length*impulse,-320,320);
    lastPush=clock;
  }
  function leave() { mouse=null; contact=-1; }

  function ignite(a,b,axis,edge,speed) {
    const cross=1-axis;
    const reach=clamp((mouse ? (axis ? mouse.x : mouse.y) : a.center[cross])-a.center[cross],-78,78);
    const point=[];
    point[axis]=edge+a.offset[axis];
    point[cross]=(a.center[cross]+b.center[cross]+a.offset[cross]+b.offset[cross])/2+reach;
    // Две неравные струи вдоль шва. Крупные частицы дольше сохраняют жар.
    const energy=clamp(speed/255,.22,1);
    const slip=a.speed[cross]-b.speed[cross];
    const bias=slip ? Math.sign(slip) : (Math.random()<.5 ? -1 : 1);
    const rays=Array.from({length:Math.round(10+energy*19)},(_,i)=>{
      const hot=i<2+3*energy;
      const dir=Math.random()<.69 ? bias : -bias;
      const angle=(axis ? 0 : Math.PI/2)+(dir<0 ? Math.PI : 0)
        +(Math.random()-Math.random())*(hot ? .72 : 1.58);
      const v=(hot ? 395+Math.random()*365 : 80+Math.random()*310)*(.60+.40*energy);
      return {u:v*Math.cos(angle),v:v*Math.sin(angle)-45,
        drag:hot ? 1.9 : 4.6, life:(hot ? .31 : .10)+Math.random()*.18,
        delay:Math.random()**2*.045, width:hot ? 1.25+Math.random()*.65 : .6+Math.random()*.73};
    });
    flashes.push({point,rays,axis,energy,start:clock});
    lastFlash=clock;
  }

  function step(dt) {
    clock+=dt;
    cubes.forEach((c,i)=>{
      const homeX=2.1*Math.sin(clock*1.2+i*1.53);
      const homeY=-6+4.8*Math.sin(clock*1.45+i*.69)+1.7*Math.sin(clock*1.9+i*2.1);
      for (let axis=0;axis<2;axis++) {
        const rest=axis ? homeY : homeX;
        const force=120*(rest-c.offset[axis])-12*c.speed[axis];
        c.speed[axis]+=force*dt;
        c.offset[axis]=clamp(c.offset[axis]+c.speed[axis]*dt,rest-20,rest+20);
      }
    });
    // Равные массы. Разводим грани и передаём часть импульса соседу.
    for (const [i,j,axis,edge,gap] of seams) {
      const a=cubes[i], b=cubes[j];
      const overlap=a.offset[axis]-b.offset[axis]-gap;
      if (overlap<=0) continue;
      a.offset[axis]-=overlap/2;
      b.offset[axis]+=overlap/2;
      const speed=a.speed[axis]-b.speed[axis];
      if (speed<=0) continue;
      a.speed[axis]-=.73*speed;
      b.speed[axis]+=.73*speed;
      if (speed>35 && clock-lastPush<.28 && clock-lastFlash>.13) ignite(a,b,axis,edge,speed);
    }
  }

  function drawSparks() {
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    ctx.lineCap='round';
    for (const {point:[x,y],rays,axis,energy,start} of flashes) {
      const age=clock-start;
      if (age<.22) {
        // Свет на фасках живёт короче, чем разлетающиеся частицы.
        const glow=ctx.createRadialGradient(0,0,0,0,0,1);
        glow.addColorStop(0,'#fffadd');
        glow.addColorStop(.12,'#ffd191');
        glow.addColorStop(.46,'#ff6a1d66');
        glow.addColorStop(1,'#ee450000');
        ctx.save();
        ctx.translate(x,y);
        if (!axis) ctx.rotate(Math.PI/2);
        ctx.fillStyle=glow;
        const flash=(1-age/.22)**3*(.42+.58*energy);
        for (const [rx,ry,gain] of [[74,49,.66],[83,9,1],[18,5,2]]) {
          ctx.save();
          ctx.scale(rx,ry);
          ctx.globalAlpha=Math.min(1,flash*gain);
          ctx.fillRect(-1,-1,2,2);
          ctx.restore();
        }
        ctx.restore();
      }
      for (const ray of rays) {
        const t=age-ray.delay;
        if (t<=0 || t>=ray.life) continue;
        // Траектория с сопротивлением воздуха и тяжестью. Длина следа зависит от скорости.
        const cooling=t/ray.life;
        const tail=Math.max(0,t-.032);
        const d1=(1-Math.exp(-ray.drag*tail))/ray.drag;
        const d2=(1-Math.exp(-ray.drag*t))/ray.drag;
        const x1=x+ray.u*d1,y1=y+ray.v*d1+455*tail*tail;
        const x2=x+ray.u*d2,y2=y+ray.v*d2+455*t*t;
        const g=ctx.createLinearGradient(x1,y1,x2,y2);
        g.addColorStop(0,'#ef400000');
        g.addColorStop(.7,'#ff792d');
        g.addColorStop(1,'rgb(255,'+Math.round(245-146*cooling)+','+Math.round(202*(1-cooling)**2)+')');
        const power=(1-cooling**2)*(.65+.35*energy);
        const size=ray.width*(1-.6*cooling);
        ctx.beginPath();
        ctx.moveTo(x1,y1);
        ctx.lineTo(x2,y2);
        ctx.strokeStyle='#ff641d';
        ctx.globalAlpha=power*.14;
        ctx.lineWidth=size*3.8;
        ctx.stroke();
        ctx.globalAlpha=power;
        ctx.lineWidth=size;
        ctx.strokeStyle=g;
        ctx.stroke();
      }
    }
    ctx.restore();
    while(flashes.length && clock-flashes[0].start>.54) flashes.shift();
  }

  function draw(now) {
    const elapsed=Math.min(.05,(now-last)/1000);
    let dt=elapsed;
    last=now;
    while(dt>0) {
      const delta=Math.min(dt,1/120);
      step(delta);
      dt-=delta;
    }
    const progress=clamp(scrollY/(innerHeight*landing),0,1);
    const travel=1-(1-progress)**1.8;
    const ambient=1-smooth(clamp(progress/.58,0,1));
    const focus=1-smooth(clamp(progress/.095,0,1));
    weight=Math.min(1,weight+elapsed*2.7);
    ctx.fillStyle='#0d0d0e';
    ctx.fillRect(0,0,1600,902);
    if (ambient) {
      if (focus<1) {
        ctx.globalAlpha=ambient;
        ctx.drawImage(haze.canvas,0,0,1600,902);
      }
      if (focus>0) {
        ctx.globalAlpha=focus;
        ctx.drawImage(background,0,0);
      }
      ctx.globalAlpha=1;
      smoke ??= makeSmoke();
      smoke(ctx,clock,weight*ambient);
    }
    drawCubes(ctx,cubes,weight*(1-travel),travel,target,focus);
    if (flashes.length) {
      if (progress<.02) drawSparks();
      else flashes.length=0;
    }
    frame=requestAnimationFrame(draw);
  }

  function renderStill() {
    // При уменьшенном движении заменяем на постере только левый кубик.
    ctx.drawImage(photo,0,0);
    ctx.drawImage(background,428,82,250,234,428,82,250,234);
    const left=cubes[0];
    ctx.drawImage(left.image,left.center[0]-128,left.center[1]-124);
  }
  function sync() {
    const active=!document.hidden && !reduce.matches && scrollY<innerHeight*landing;
    if (scrollY>1) leave();
    if (active && !frame) {
      last=performance.now();
      draw(last);
    } else if (!active && frame) {
      cancelAnimationFrame(frame);
      frame=weight=0;
      leave();
      flashes.length=0;
    }
  }
  window.addEventListener('resize',sync);
  window.addEventListener('pointermove',move,{passive:true});
  document.addEventListener('pointerleave',leave);
  window.addEventListener('blur',leave);
  window.addEventListener('scroll',sync,{passive:true});
  window.addEventListener('pageshow',sync);
  document.addEventListener('visibilitychange',sync);
  function syncMotion() {
    sync();
    if (reduce.matches) renderStill();
    opening.classList.add('live');
  }
  reduce.addEventListener('change',syncMotion);
  syncMotion();
  return () => {
    layout.disconnect();
    cancelAnimationFrame(frame);
    window.removeEventListener('resize',sync);
    window.removeEventListener('pointermove',move);
    document.removeEventListener('pointerleave',leave);
    window.removeEventListener('blur',leave);
    window.removeEventListener('scroll',sync);
    window.removeEventListener('pageshow',sync);
    document.removeEventListener('visibilitychange',sync);
    reduce.removeEventListener('change',syncMotion);
    opening.classList.remove('live');
  };
}
