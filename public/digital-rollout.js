const styles = `
#services[data-depart]{background:none}
#services[data-depart]::before{
  content:"";position:fixed;inset:0;background:#000;opacity:var(--veil);pointer-events:none;
}
#services[data-depart] .hxPin{
  position:fixed;top:0;left:0;width:100%;opacity:var(--cards);pointer-events:none;
}
#services[data-depart] .hxTop,#services[data-depart] .hxBody,
#services[data-depart] .hxCount,#services[data-depart] .hxSub{
  opacity:var(--captions);translate:0 var(--offset);
}
.roll-flight{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}
#imp[data-counting] .roll-particles{visibility:hidden}
#imp[data-counting] .roll-steps{visibility:var(--pins)}
#imp[data-counting] :is(.roll-steps,.roll-ground,.rtH2),#imp[data-counting] .roll-map::before{opacity:var(--route)}
#company[data-counting] .coCard{opacity:var(--panel)}
#company[data-counting] .coTop{opacity:var(--intro)}
#company[data-counting] .coStats{opacity:var(--labels)}
#company[data-counting] .coS b{opacity:var(--numbers)}
#imp[data-arrive]{translate:0 var(--shift);pointer-events:none}
#imp[data-gathering] .roll-particles{visibility:hidden}
#imp[data-arrive] .roll-steps,#imp[data-arrive] .rtH2{
  opacity:var(--reveal);translate:0 var(--lift);
}
#imp.impFx[data-rollout]{
  --accent:var(--copper,#f19e65);
  position:relative;isolation:isolate;overflow:clip;
  display:grid;grid-template-columns:1fr;align-items:start;
  padding:clamp(104px,13svh,165px) 4vw 0;
  background:linear-gradient(180deg,transparent 77%,#0d0d0e),
    radial-gradient(ellipse 65% 78% at 94% 5%,#93441e52,transparent 82%),#000;
}
#imp.impFx[data-rollout]::after{
  height:18%;inset:0 0 auto;background:linear-gradient(#000,transparent);z-index:-1;
}
#imp[data-rollout] .rtH2{font-size:clamp(40px,4vw,74px);text-wrap:balance}
#imp[data-rollout] .rtH2 span,
#imp[data-rollout] .roll-pin[aria-pressed=true] :is(.roll-index,.roll-label){
  background:linear-gradient(100deg,#FFF1E2 0%,#FFD190 45%,#F19E65 100%);
  -webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;
}
.roll-map{
  --model:min(10vw,16svh,166px);
  position:relative;isolation:isolate;grid-column:1/-1;margin:0 -4vw;
  height:clamp(max(560px,36vw),calc(100svh - 252px),920px);
}
.roll-map::before{
  content:"";position:absolute;pointer-events:none;inset:0;
  background:radial-gradient(ellipse at center, #ec793619, transparent 69%) var(--center) 44% / 38% 65% no-repeat;
  transition:background-position .5s ease;
}
.roll-ground{position:absolute;inset:0 0 24%;overflow:hidden;pointer-events:none;
  mask-image:linear-gradient(transparent,#000 45%,#000 80%,transparent)}
.roll-ground::before{
  content:"";position:absolute;width:160%;height:220%;left:-30%;bottom:5%;
  transform-origin:center bottom;transform:perspective(600px) rotateX(65deg);
  --tile:clamp(46px,5vw,93px);
  background-image:radial-gradient(circle at 1px 1px,#ffe3ca55 1.3px,transparent 1.8px),
   conic-gradient(from 90deg,#fff1d807 25%,transparent 25% 50%,#fff1d807 50% 75%,transparent 75%),
   linear-gradient(90deg,#fff1d807 1px,transparent 1px),linear-gradient(#fff1d80a 1px,transparent 1px);
  background-size:var(--tile) var(--tile),calc(2 * var(--tile)) calc(2 * var(--tile)),var(--tile) var(--tile),var(--tile) var(--tile);
  mask-image:radial-gradient(ellipse 52% 93% at 50% 18%,#000 55%,transparent);
}
.roll-rail{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
.roll-rail path{fill:none;stroke-linecap:round;stroke-width:1.5;stroke:#f5e1d18c}
.roll-rail .roll-progress{stroke:var(--accent);stroke-width:2;filter:drop-shadow(0 0 5px #ff924a99);transition:stroke-dashoffset .68s cubic-bezier(.25,.65,.15,1)}
.roll-steps{list-style:none;margin:0;padding:0;position:absolute;inset:0}
.roll-steps li{
  position:absolute;left:var(--x);top:var(--foot);width:18.9%;
  transform:translateX(-50%);text-align:center;--tone:#c7c2bd;
}
.roll-steps li.past,.roll-steps li.active{--tone:var(--accent)}
.roll-steps li.active{z-index:1}
.roll-pin{
  display:flex;flex-direction:column;align-items:center;width:100%;border:0;
  padding:calc(var(--model)*.65 + 12px) 0 0;position:relative;
  background:none;cursor:pointer;color:#f4f3ef;
  font:500 clamp(15px,1.55vw,29px)/1.14 Onest,sans-serif;letter-spacing:-.032em;
  -webkit-tap-highlight-color:transparent;
}
.roll-pin::before{content:"";position:absolute;inset:-32px 0 -12px}
.roll-number{
  display:flex;align-items:center;gap:10px;color:var(--tone);
  font:500 clamp(15px,1.14vw,22px)/1.15 Onest,sans-serif;letter-spacing:.045em;font-variant-numeric:tabular-nums;
}
.roll-number::before,.roll-number::after{
  content:"";height:1px;width:26px;background:linear-gradient(90deg,transparent,currentColor);opacity:.5;
}
.roll-number::after{transform:scaleX(-1)}
.roll-label{margin-top:8px;text-wrap:balance}
.roll-base{
  position:absolute;left:50%;top:0;width:var(--base);height:calc(var(--base) * .39);
  transform:translate(-50%,-50%);border-radius:50%;border:1px solid color-mix(in srgb,var(--tone) 60%,transparent);
  background:radial-gradient(ellipse,#25211f 12%,#0a0909 60%,#242321);
  transition:transform .45s,box-shadow .38s,opacity .14s;
}
.roll-base::before,.roll-base::after{content:"";position:absolute;border-radius:50%}
.roll-base::before{inset:15%;border:1px solid var(--tone);opacity:.65}
.roll-base::after{
  width:25%;aspect-ratio:1;bottom:42%;left:37.5%;background:radial-gradient(circle at 36% 24%,white,var(--tone) 36%,#544237);
  box-shadow:0 0 12px color-mix(in srgb,var(--tone) 56%,transparent);
}
.past .roll-base{box-shadow:0 0 19px #ff8b3938;background:radial-gradient(ellipse,#ffa45c99,#100907 66%)}
.active .roll-base{opacity:0}
.roll-art{
  position:absolute;top:0;left:50%;width:var(--model);aspect-ratio:1;
  translate:-50% -50%;opacity:0;
  pointer-events:none;transition:opacity .14s;
}
.roll-art canvas{display:block;width:100%;height:100%}
.active .roll-art{
  opacity:1;transition:none;
}
.roll-copy{
  position:relative;margin:14px 0 0;width:18.8vw;left:50%;transform:translateX(-50%);
  font:400 clamp(16px,1.27vw,22px)/1.42 Onest,sans-serif;color:#cfcdca;text-wrap:balance;
}
.roll-steps li:nth-child(3) .roll-copy{width:min(26vw,440px)}
.roll-steps li:is(:first-child,:last-child) .roll-copy{width:20vw}
.roll-pin:focus-visible{outline:none}
.roll-pin:focus-visible .roll-label{outline:2px solid white;outline-offset:6px}
@media(min-width:801px) and (max-width:1100px){
 .roll-copy{font-size:15px}
 .roll-map{min-height:630px}
 .roll-steps li:last-child .roll-copy{width:24vw;left:39%}
}
@media(min-width:1101px) and (max-height:775px){
 .roll-map{height:max(522px,35vw)}
 .roll-copy{margin-top:10px}
}
@media(max-width:800px){
 #imp.impFx[data-rollout]{display:flex;flex-direction:column;padding:92px max(16px,4vw) 60px}
 #imp[data-rollout] .rtH2{font-size:clamp(36px,7vw,52px)}
 .roll-map{--model:min(23vw,104px);--rail:min(78vw,370px);width:100%;margin:18px 0 0;height:auto}
 .roll-ground,.roll-map::before{display:none}
 .roll-steps{position:relative}
 .roll-steps li{position:relative;inset:auto;transform:none;width:100%;text-align:left}
 .roll-pin{flex-direction:row;gap:12px;text-align:left;padding:18px 0 18px calc(var(--rail)*.4);min-height:80px;
   font-size:clamp(17px,3.5vw,22px)}
 .roll-pin::before{inset:0}
 .roll-label{margin:0;text-wrap:pretty}
 .roll-number{font-size:14px}
 .roll-number::before,.roll-number::after{display:none}
 .roll-map .roll-steps li.active .roll-copy{
   font-size:clamp(15px,3vw,17px);text-wrap:pretty;transform:none;left:auto;width:auto;margin:-4px 0 0 calc(var(--rail)*.19);padding-bottom:18px}
 .roll-art,.roll-base{left:calc(var(--rail)*var(--mx));top:50%}
 .roll-steps li.active .roll-pin{padding:calc(var(--model)*1.38 + 10px) 0 14px calc(var(--rail)*.19)}
 .roll-steps li.active :is(.roll-art,.roll-base){top:calc(var(--model)*.73)}
 .roll-rail{left:calc(-1 * max(16px,4vw));width:100vw;height:calc(100% + 44px)}
}
@media(prefers-reduced-motion:reduce){
 .roll-map *,.roll-map *::before,.roll-map::before{transition:none!important}
}
`;

const stations = [
  { x:11.7, y:40,   mobile:23, model:'diagnosis' },
  { x:30.8, y:35,   mobile:28, model:'settings' },
  { x:50,   y:51,   mobile:23, model:'training' },
  { x:69.2, y:43,   mobile:28, model:'pilot' },
  { x:88.3, y:46.5, mobile:23, model:'network' }
];
const turns = [
  'C 174 373 236 351',
  'C 650 328 271 519',
  'C 565 506 626 430',
  'C 776 430 826 444'
];
function ramp(low,high,value){
  const t=Math.max(0,Math.min(1,(value-low)/(high-low)));
  return t*t*(3-2*t);
}
const svgNS = 'http://www.w3.org/2000/svg';

function makeRoute(rail, mobilePins) {
  // Draw in CSS pixels so the progress stroke ends exactly on each point at any aspect ratio.
  const w=rail.clientWidth,h=rail.clientHeight;
  rail.setAttribute('viewBox','0 0 '+w+' '+h);
  // Start and finish outside the clipping area. The progress stops remain at the five pins.
  const parts = stations.map(({x,y},i) => {
    const end=mobilePins?mobilePins[i]:[x*w/100,y*h/100];
    if (!i){
      if(mobilePins)return 'M -32 '+(end[1]-28)+' C 16 '+(end[1]-28)+' '+end[0]+' '+(end[1]-24)+' '+end.join(' ');
      return 'M -48 '+(.44*h)+' C '+(.035*w)+' '+(.45*h)+' '+(.066*w)+' '+(.424*h)+' '+end.join(' ');
    }
    if (!mobilePins){
      const curve=turns[i-1].slice(2).split(' ').map((n,j)=>n*(j%2?h:w)/1000);
      return 'C '+curve.join(' ')+' '+end.join(' ');
    }
    const [prevX,a]=mobilePins[i-1],b=end[1],bend=Math.min(45,(b-a)*.44);
    const side=Math.max(16,.04*w)+.04*Math.min(.78*w,370);
    return 'C '+prevX+' '+(a+22)+' '+side+' '+(a+bend*.24)+' '+side+' '+(a+bend)+
      ' L '+side+' '+(b-bend)+' C '+side+' '+(b-bend*.24)+' '+end[0]+' '+(b-22)+' '+end.join(' ');
  });
  const path=rail.firstElementChild;
  const distances=parts.map((_,i)=>{
    path.setAttribute('d',parts.slice(0,i+1).join(' '));
    return path.getTotalLength();
  });
  let tail;
  if(mobilePins){
    const [x,y]=mobilePins.at(-1),side=Math.max(16,.04*w)+12;
    tail=' C '+x+' '+(y+22)+' '+side+' '+(y+10)+' '+side+' '+(y+42)+
      ' L '+side+' '+(h-46)+' C '+side+' '+(h+2)+' '+(.65*w)+' '+(h-30)+' '+(w+40)+' '+(h-18);
  }else{
    tail=' C '+(.94*w)+' '+(.486*h)+' '+(.975*w)+' '+(.53*h)+' '+(w+48)+' '+(.49*h);
  }
  path.setAttribute('d',parts.join(' ')+tail);
  rail.lastElementChild.setAttribute('d',path.getAttribute('d'));
  const total=path.getTotalLength();
  return distances.map(d=>1-d/total);
}

// Sample the existing Bézier route only when its layout changes. All motion is
// measured along the curve, so the particles stay on the bends and pass each pin.
function particleRail(rail,track,narrow,reduced){
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d');
  if(!ctx)return null;
  canvas.className='roll-rail roll-particles';
  canvas.setAttribute('aria-hidden','true');
  rail.after(canvas);
  rail.style.visibility='hidden';

  const palette=['#9bb1d4','#e5edff','#fff0da','#ffce91','#f19e65','#ee8443'];
  const sparks=palette.map(color=>{
    const image=document.createElement('canvas');
    image.width=image.height=16;
    const brush=image.getContext('2d');
    const glow=brush.createRadialGradient(8,8,0,8,8,8);
    glow.addColorStop(0,color);
    glow.addColorStop(.34,color+'c0');
    glow.addColorStop(.72,color+'38');
    glow.addColorStop(1,color+'00');
    brush.fillStyle=glow;
    brush.fillRect(0,0,16,16);
    return image;
  });

  let length=0,curve=[],dots=[],time=0,travel=0,head=0,target=0,flight=null,iconSize=0;
  let frame=0,previous=0,visible=false,stats=null;
  const tau=Math.PI*2;
  function layout(){
    const width=rail.clientWidth,height=rail.clientHeight;
    length=track.getTotalLength();
    if(!length||!width||!height)return;
    iconSize=rail.parentElement.querySelector('.roll-art').clientWidth;
    const dpr=Math.min(2,devicePixelRatio||1);
    canvas.width=Math.round(width*dpr);
    canvas.height=Math.round(height*dpr);
    ctx.scale(dpr,dpr);
    ctx.globalCompositeOperation='lighter';
    const count=Math.ceil(length/2);
    curve=Array.from({length:count+1},(_,i)=>track.getPointAtLength(i*length/count));
    for(let i=0;i<=count;i++){
      const a=curve[Math.max(0,i-1)],b=curve[Math.min(count,i+1)];
      const scale=1/Math.max(.001,Math.hypot(b.x-a.x,b.y-a.y));
      curve[i]={x:curve[i].x,y:curve[i].y,nx:(a.y-b.y)*scale,ny:(b.x-a.x)*scale};
    }
    // A stable seed keeps the stream in place when an accordion row expands.
    let seed=41;
    const random=()=>((seed=seed*16807%2147483647)-1)/2147483646;
    const total=Math.min(7800,Math.ceil(length*(narrow.matches?2.25:4.25)));
    dots=Array.from({length:total},(_,i)=>({
      phase:random()*tau, start:i/total, speed:9+random()*19,
      size:1.95+1.8*random()**2, depth:random(), tint:random(),
      drift:(random()-.5)*(random()<.12?3.6:1)
    }));
  }
  function draw(){
    if(!length||!curve.length)return;
    const layer=stats||flight;
    const brush=layer?layer.ctx:ctx;
    brush.clearRect(0,0,layer?layer.w:canvas.clientWidth,layer?layer.h:canvas.clientHeight);
    const q=stats?1:flight?.q||0;
    const ignition=ramp(.04,.20,q);
    const flare=ramp(.16,.46,q)*(1-ramp(.46,.79,q));
    const count=curve.length-1;
    const width=narrow.matches?6:Math.min(21,Math.max(12,length*.012));
    const halo=narrow.matches?55:Math.min(245,length*.175);
    const radius=iconSize*.565*(flight?ramp(.69,.81,q):1);
    const at=head*count,k=Math.min(count-1,Math.floor(at));
    const cx=curve[k].x+(curve[k+1].x-curve[k].x)*(at-k);
    const cy=curve[k].y+(curve[k+1].y-curve[k].y)*(at-k);
    for(let n=0;n<dots.length;n++){
      const dot=dots[n];
      const s=(dot.start+travel*dot.speed/length)%1;
      const idx=s*count,i=Math.floor(idx),u=idx-i,a=curve[i],b=curve[i+1];
      const d=s*length,dist=d-head*length;
      const focus=Math.exp(-((dist/halo)**2));
      const wave=d*.015-time*.82;
      const strand=.64*Math.sin(wave+dot.phase)+.28*Math.cos(wave*1.67+dot.phase*2+time);
      const offset=width*(strand*(.88+.35*Math.sin(d*.021+time*.6))+dot.drift);
      let x=a.x+(b.x-a.x)*u+a.nx*offset;
      let y=a.y+(b.y-a.y)*u+a.ny*offset;
      const gleam=.5+.5*Math.cos(wave+dot.phase*1.8);
      const warm=dot.tint+.21*Math.sin(wave*.7+time*.3);
      let tint=focus>.42 ? (dot.tint>.72?2:dot.tint>.42?3:4) :
        dist<0 ? (warm<.24?2:warm<.67?4:5) : (warm<.45?0:warm<.8?1:2);
      let size=dot.size+.55*focus;
      let alpha=(.28+.55*gleam*gleam+.24*focus)*(.54+.46*dot.depth);
      // Bend the rail's own particles around the pin, as in the benefits shader.
      const dx=x-cx,dy=y-cy,r2=dx*dx+dy*dy;
      if(r2<9*radius*radius){
        const r=Math.sqrt(r2),lens=Math.exp(-.83*r2/(radius*radius));
        // Both arms of a mobile bend enter from the left. Fan them over the full rim.
        const spread=narrow.matches
          ? (dot.tint-.5)*tau*(1-ramp(radius,radius*1.65,r))
          : lens*.62*Math.sin(dot.tint*tau+time*.61);
        const twist=lens*(1.5+1.25*Math.sin(dot.phase+time*.82))+spread;
        const angle=Math.atan2(dy,dx)-twist;
        const rim=Math.max(radius,r)+lens*radius*(.025+.12*dot.depth+.045*dot.tint);
        x=cx+Math.cos(angle)*rim;
        y=cy+Math.sin(angle)*rim;
        alpha+=lens*(.26+.31*gleam);
        if(lens>.3)tint=dot.tint>.8?2:dot.tint>.45?3:4;
      }
      if(stats){
        const {p,w,h,groups,top,left,yOffset,settle}=stats;
        const index=Math.floor(s*groups.length),group=groups[index];
        const cell=group.cells[n%group.cells.length];
        const release=ramp(.03+.09*dot.depth,.36+.06*dot.depth,p);
        const gather=ramp(.225+.13*dot.depth,.49+.085*dot.depth+.017*index,p);
        const opening=release*(1-gather);
        const crest=s*tau*1.65+dot.tint*.52-p*3.8;
        const curl=dot.phase+release*2.4+gather*3.1;
        const spread=Math.min(h*.17,w*.16)*(.045+dot.depth**4);
        const mx=w*(.035+.93*s)+spread*Math.cos(curl);
        const my=h*(.49+.115*Math.sin(crest)+.033*Math.sin(crest*2+dot.phase))+
          spread*Math.sin(curl);
        const tx=group.x+cell.x*group.scale,ty=group.y+cell.y*group.scale;
        x=(x+left)*(1-release)*(1-gather)+mx*opening+tx*gather;
        y=(y+top+yOffset)*(1-release)*(1-gather)+my*opening+ty*gather;
        if(gather>dot.depth)tint=cell.tint;
        else if(release>dot.depth)tint=dot.tint>.68?2:dot.tint>.33?3:4;
        size+=opening*(.9+dot.depth)+(group.point-size)*gather;
        alpha=(alpha*(1-release)*(1-gather)+opening*(.36+.53*gleam)+gather*group.brightness)*(1-settle);
      }else if(flight){
        const {w,h,groups,top,left}=flight;
        x+=left;y+=top;
        if(q<.81){
          const cells=groups[Math.floor(s*groups.length)];
          if(!cells.length)continue;
          const cell=cells[n%cells.length];
          const sx=(cell[0]+1)*w*.5,sy=(1-cell[1])*h*.5;
          // The three clouds unwind into ribbons along the direction of the next section.
          const release=ramp(.155+.115*dot.depth,.48+.115*dot.depth,q);
          const gather=ramp(.435+.07*dot.depth,.715+.08*dot.tint,q);
          const strand=s*13-time*1.16+Math.floor(dot.tint*3)*1.8;
          const sweep=Math.sin(strand)*.079+.015*Math.cos(strand*1.7+dot.phase);
          const along=1.12*s-.06;
          const mx=narrow.matches?w*(.34+sweep*1.45):w*along;
          const my=narrow.matches?h*along:h*(.47+sweep);
          const turn=dot.phase+2.8*release+1.25*gather;
          const spread=flare*(.026+.94*dot.depth**4)*Math.min(h*.17,w*.19);
          x=(sx+(mx-sx)*release)*(1-gather)+x*gather+spread*Math.cos(turn);
          y=(sy+(my-sy)*release)*(1-gather)+y*gather+spread*Math.sin(turn);
          if(gather<dot.tint)tint=release>dot.tint ? (dot.tint>.63?4:dot.tint>.33?2:0) : 1;
          const source=(.105+1.15*cell[2])*Math.min(1,3*cells.length*groups.length/dots.length);
          alpha=ignition*(source*(1-release)*(1-gather)+alpha*gather+release*(1-gather)*(.43+.36*gleam)+flare*.13);
          size+=(1-gather)*(.68+.65*flare);
        }
      }
      brush.globalAlpha=Math.min(1,alpha);
      brush.drawImage(sparks[tint],x-size/2,y-size/2,size,size);
    }
  }
  function tick(now){
    frame=0;
    if(!visible||reduced.matches||document.hidden)return;
    const dt=previous?Math.min(.06,(now-previous)/1000):0;
    previous=now;
    time+=dt;
    if(!stats&&(!flight||flight.q>.81))travel+=dt;
    head+=(target-head)*(1-Math.exp(-dt/.078));
    // Once assembled the figures only move in response to scrolling.
    if(!stats||stats.p<.61)draw();
    frame=requestAnimationFrame(tick);
  }
  function schedule(){
    cancelAnimationFrame(frame);
    previous=0;
    if(reduced.matches){head=target;draw()}
    else if(visible&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()});
  observer.observe(canvas);
  reduced.addEventListener('change',schedule);
  document.addEventListener('visibilitychange',schedule);
  return {
    toStats(next){
      const changed=stats!==next;
      stats=next;
      if(changed||!visible||next?.p>=.61)draw();
    },
    transfer(next){
      const changed=flight!==next;
      flight=next;
      if(changed)draw();
    },
    update(point,rebuild){
      target=point;
      if(rebuild)layout();
      if(reduced.matches||!visible)head=target;
      if(rebuild||reduced.matches)draw();
    },
    destroy(){
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduced.removeEventListener('change',schedule);
      document.removeEventListener('visibilitychange',schedule);
    }
  };
}

// Sample each stroke separately so the gaps between strokes stay transparent.
const ring=(x,y,r)=>'M '+(x-r)+' '+y+' a '+r+' '+r+' 0 1 0 '+2*r+' 0 a '+r+' '+r+' 0 1 0 '+(-2*r)+' 0 Z';
const outlines={
  diagnosis:[
    ring(42,42,27),'M61 61 L85 85','M23 45 H33 L39 32 L46 53 L51 42 H61'
  ],
  settings:[
    'M15 26 H29',ring(37,26,8),'M45 26 H85',
    'M15 50 H57',ring(65,50,8),'M73 50 H85',
    'M15 74 H34',ring(42,74,8),'M50 74 H85'
  ],
  training:[
    'M9 38 L50 18 L91 38 L50 58 Z','M25 46 V66 Q50 86 75 66 V46',
    'M88 40 V68','M84 76 L88 68 L92 76'
  ],
  pilot:[
    'M31 51 Q48 17 85 15 Q83 52 49 69 Z',ring(62,38,8),
    'M40 37 Q22 34 14 51 L31 51','M63 60 Q66 78 49 86 L49 69',
    'M29 63 Q19 66 16 84 Q34 81 37 71'
  ],
  network:[
    ring(50,50,12),ring(50,18,7),ring(18,50,7),ring(82,50,7),ring(50,82,7),
    'M50 25 V38','M25 50 H38','M62 50 H75','M50 62 V75',
    'M24 38 Q28 28 38 24','M62 24 Q72 28 76 38','M76 62 Q72 72 62 76','M38 76 Q28 72 24 62'
  ]
};

function stageArt(art,model,reduced){
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  if(!ctx)return {select(){},hold(){},destroy(){}};
  art.append(canvas);
  let side=0,active=false,visible=false,held=false,frame=0;
  let began=0,previous=0,phase=0,points=[],step=0;
  function resize(){
    side=art.clientWidth;
    const dpr=Math.min(2,devicePixelRatio||1);
    canvas.width=canvas.height=Math.round(side*dpr);
    ctx.scale(dpr,dpr);
    step=Math.max(2.85,side*.033);
    const stroke=document.createElementNS(svgNS,'path');
    points=[];
    for(const path of outlines[model]){
      stroke.setAttribute('d',path);
      const length=stroke.getTotalLength();
      const count=Math.max(2,Math.round(length*side/(100*step)));
      for(let i=0;i<count+(path.endsWith('Z')?0:1);i++){
        const at=stroke.getPointAtLength(length*i/count);
        const x=at.x/100,y=at.y/100;
        if(points.some(p=>Math.hypot(p.x-x,p.y-y)*side<step*.64))continue;
        const id=points.length;
        points.push({x,y,from:.5+.45*Math.cos(id*1.41),angle:id*2.399963,
          delay:45+id*53%200+180*Math.abs(y-.5),duration:570+id*41%206});
      }
    }
  }
  function draw(now){
    frame=0;
    if(!active||!visible||held||!side)return;
    if(!began)began=now;
    const elapsed=reduced.matches?1200:now-began;
    if(elapsed>1150 && previous && !reduced.matches)phase+=Math.min(80,now-previous)*.0016;
    previous=now;
    ctx.clearRect(0,0,side,side);
    for(const {x,y,from,angle,delay,duration} of points){
      const t=ramp(delay,delay+duration,elapsed);
      if(!t)continue;
      const arc=Math.sin(t*Math.PI),turn=angle+3.5*t;
      const px=side*(x*t+(1-t)*from+.11*arc*Math.cos(turn));
      const py=side*(y*t+(1-t)*(.5+.055*Math.sin(angle))+.12*arc*Math.sin(turn));
      const light=.5+.5*Math.cos(phase-3*x-2*y+1.4);
      ctx.fillStyle=light>.78?'#fff4df':light>.3?'#ffd29f':'#ffa96c';
      ctx.globalAlpha=Math.min(1,t*6)*(.83+.17*light);
      ctx.beginPath();
      ctx.arc(px,py,step*(.22+.12*t+.04*light),0,Math.PI*2);
      ctx.fill();
    }
    if(!reduced.matches)frame=requestAnimationFrame(tick);
  }
  function tick(now){
    if(now-previous>=40)draw(now);
    else frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    if(!active||!visible||held)return;
    if(side!==art.clientWidth)resize();
    draw(performance.now());
  }
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
  const changes=new ResizeObserver(sync);
  observer.observe(art);
  changes.observe(art);
  reduced.addEventListener('change',sync);
  return {
    select(on){
      if(on===active)return;
      active=on;
      began=phase=previous=0;
      sync();
    },
    hold(on){
      if(held===on)return;
      held=on;
      began=0;
      sync();
    },
    destroy(){
      cancelAnimationFrame(frame);
      observer.disconnect();
      changes.disconnect();
      reduced.removeEventListener('change',sync);
    }
  };
}

// Release each of the last visible symbols into its own stretch of the same live rail.
function routeEntry(owner,section,stream,reduced,stages){
  const products=document.getElementById('services'),pin=products.querySelector('.hxPin');
  const overlay=document.createElement('canvas');
  const ctx=overlay.getContext('2d');
  overlay.className='roll-flight';
  overlay.setAttribute('aria-hidden','true');
  if(!ctx||!stream)return ()=>{};
  let flight=null;
  function clear(){
    if(!flight)return;
    stream.transfer(null);
    overlay.remove();
    products.removeAttribute('data-depart');
    section.removeAttribute('data-arrive');
    section.removeAttribute('data-gathering');
    pin.inert=false;
    section.inert=false;
    for(const key of ['--veil','--cards','--captions','--offset'])products.style.removeProperty(key);
    for(const key of ['--shift','--reveal','--lift'])section.style.removeProperty(key);
    stages.forEach(stage=>stage.drawing.hold(false));
    flight=null;
  }
  function finish(){
    clear();
    owner.rollExit=null;
  }
  let closest=Infinity;
  owner.rollExit=(rect,h)=>{
    if(rect.bottom<=.5)return finish();
    if(flight&&rect.bottom>closest){
      if(rect.bottom-closest>4)finish();
      return;
    }
    if(reduced.matches||h<=590||!owner.lastProductCells||rect.bottom>=h-.5){
      clear();
      return;
    }
    closest=rect.bottom;
    const w=rect.width,q=1-rect.bottom/h;
    if(flight && flight.q===q && flight.w===w && flight.h===h)return;
    if(!flight){
      products.setAttribute('data-depart','');
      section.setAttribute('data-arrive','');
      products.append(overlay);
      pin.inert=true;
      section.inert=true;
    }
    section.style.setProperty('--shift',-rect.bottom+'px');
    if(!flight||flight.w!==w||flight.h!==h){
      const dpr=Math.min(devicePixelRatio||1,2);
      overlay.width=Math.round(w*dpr);
      overlay.height=Math.round(h*dpr);
      ctx.scale(dpr,dpr);
      ctx.globalCompositeOperation='lighter';
      const groups=owner.lastProductCells(w,h);
      const rail=section.querySelector('.roll-particles').getBoundingClientRect();
      flight={w,h,groups,ctx,top:rail.top,left:rail.left};
    }
    flight.q=q;
    const captions=1-ramp(.01,.17,q),reveal=ramp(.79,.99,q);
    products.style.setProperty('--veil',1-ramp(.52,.80,q));
    products.style.setProperty('--cards',1-ramp(.075,.255,q));
    products.style.setProperty('--captions',captions);
    products.style.setProperty('--offset',(-18*(1-captions))+'px');
    section.style.setProperty('--reveal',reveal);
    section.style.setProperty('--lift',(18*(1-reveal))+'px');
    stages.forEach(stage=>stage.drawing.hold(q<.75));
    // As soon as the line is complete, render it beneath the pins again.
    const gathering=q<.81;
    section.toggleAttribute('data-gathering',gathering);
    overlay.hidden=!gathering;
    stream.transfer(gathering?flight:null);
  };
  return finish;
}

// Take the mask from the real typeface and measure the final positions in the card.
function numberShape(el,origin){
  const rect=el.getBoundingClientRect(),css=getComputedStyle(el);
  const size=parseFloat(css.fontSize),text=el.textContent.trim();
  const canvas=document.createElement('canvas'),brush=canvas.getContext('2d');
  canvas.width=Math.ceil(rect.width);
  canvas.height=Math.ceil(rect.height);
  brush.font=css.fontWeight+' '+css.fontSize+' '+css.fontFamily;
  brush.letterSpacing=css.letterSpacing;
  const metrics=brush.measureText(text);
  const base=(rect.height+metrics.fontBoundingBoxAscent-metrics.fontBoundingBoxDescent)/2;
  // Canvas uses proportional numerals. Keep the tabular spacing of the DOM.
  const range=document.createRange();
  let width=0;
  for(let i=0;i<text.length;i++){
    range.setStart(el.firstChild,i);
    range.setEnd(el.firstChild,i+1);
    const slot=range.getBoundingClientRect();
    const x=slot.left-rect.left+(slot.width-brush.measureText(text[i]).width)/2;
    brush.fillText(text[i],x,base);
    width=slot.right-rect.left;
  }
  const mask=brush.getImageData(0,0,canvas.width,canvas.height).data;
  const cells=[],step=Math.max(1.55,size*.031);
  const half=width/2;
  for(let y=0;y<canvas.height;y+=step){
    for(let x=0;x<width;x+=step){
      if(mask[4*(Math.floor(y)*canvas.width+Math.floor(x))+3]>105){
        cells.push({x:x-half,y:y-rect.height/2,tint:x<width*.28?2:x<width*.78?3:4});
      }
    }
  }
  return {cells,left:rect.left+half,offset:rect.top-origin+rect.height/2,half,size,step};
}

function routeToStats(section,stream,reduced){
  const company=document.getElementById('company');
  if(!company||!stream)return ()=>{};
  const values=[...company.querySelectorAll('.coS b')];
  const rail=section.querySelector('.roll-particles');
  const overlay=document.createElement('canvas'),ctx=overlay.getContext('2d');
  if(!ctx||!values.length)return ()=>{};
  overlay.className='roll-flight';
  overlay.setAttribute('aria-hidden','true');
  let state=null,dirty=true,lastY=window.scrollY;
  // A single forward pass per page. Returning to the section uses native scrolling.
  function finish(){
    window.removeEventListener('scroll',sync);
    window.removeEventListener('resize',refresh);
    reduced.removeEventListener('change',sync);
    document.fonts.removeEventListener('loadingdone',refresh);
    observer.disconnect();
    if(!state)return;
    state=null;
    stream.toStats(null);
    overlay.remove();
    section.removeAttribute('data-counting');
    company.removeAttribute('data-counting');
    section.style.removeProperty('--route');
    section.style.removeProperty('--pins');
    for(const name of ['panel','intro','labels','numbers'])company.style.removeProperty('--'+name);
  }
  function sync(){
    const top=company.getBoundingClientRect().top,h=innerHeight,y=window.scrollY;
    const down=y>lastY;
    lastY=y;
    if(reduced.matches||top<=.5)return finish();
    if(!state&&!down)return;
    // Ignore tiny trackpad rebounds, without playing the particles backwards.
    if(state&&y<state.peak){
      if(state.peak-y>4)finish();
      return;
    }
    if(!state&&top>=h)return;
    const start=Math.min(h*.91,top-section.getBoundingClientRect().top-h*.075);
    if(top>=start){
      if(state)finish();
      return;
    }
    const w=document.documentElement.clientWidth,p=1-top/start;
    if(p>=.97)return finish();
    if(dirty||!state||state.w!==w||state.h!==h){
      const groups=values.map(el=>numberShape(el,top));
      if(groups.some(group=>!group.cells.length))return finish();
      const dpr=Math.min(2,devicePixelRatio||1);
      overlay.width=Math.round(w*dpr);
      overlay.height=Math.round(h*dpr);
      ctx.scale(dpr,dpr);
      const rect=rail.getBoundingClientRect();
      state={w,h,groups,ctx,left:rect.left,yOffset:rect.top-top};
      company.append(overlay);
      section.setAttribute('data-counting','');
      company.setAttribute('data-counting','');
      dirty=false;
    }
    const dock=ramp(.67,.86,p),settle=ramp(.86,.97,p);
    const {groups}=state;
    const scale=Math.min(1.95,w*.27/(groups[0].half*2),h*.24/groups[0].size);
    groups.forEach((group,i)=>{
      const anchor=w*(i+.5)/groups.length;
      group.scale=scale+(1-scale)*dock;
      group.x=anchor+(group.left-anchor)*dock;
      group.y=h*.48+(top+group.offset-h*.48)*dock;
      group.point=group.step*group.scale*1.27;
      group.brightness=(.75+.18*(1-dock))*Math.min(1,group.cells.length/145);
    });
    Object.assign(state,{p,top,settle,peak:y});
    section.style.setProperty('--route',1-ramp(.025,.235,p));
    section.style.setProperty('--pins',p<.235?'visible':'hidden');
    company.style.setProperty('--panel',ramp(.61,.845,p));
    company.style.setProperty('--intro',ramp(.775,.91,p));
    company.style.setProperty('--labels',ramp(.825,.93,p));
    company.style.setProperty('--numbers',settle);
    stream.toStats(state);
  }
  function refresh(){dirty=true;sync()}
  const observer=new ResizeObserver(refresh);
  observer.observe(section);
  observer.observe(company);
  window.addEventListener('scroll',sync,{passive:true});
  window.addEventListener('resize',refresh);
  reduced.addEventListener('change',sync);
  document.fonts.addEventListener('loadingdone',refresh);
  sync();
  return finish;
}

export function mountRollout(section,owner) {
  const head=document.createElement('div'), list=document.createElement('ol');
  const style=document.createElement('style');
  const title=section.querySelector('.rtH2');
  const map=document.createElement('div'), ground=document.createElement('div');
  const rail=document.createElementNS(svgNS,'svg');
  const track=document.createElementNS(svgNS,'path'), progress=track.cloneNode();
  const narrow=matchMedia('(max-width:800px)'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
  style.textContent=styles;
  title.id='rollout-title';
  head.append(title);
  map.className='roll-map';
  ground.className='roll-ground';
  rail.classList.add('roll-rail');
  rail.setAttribute('aria-hidden','true');
  rail.setAttribute('preserveAspectRatio','none');
  progress.classList.add('roll-progress');
  progress.setAttribute('pathLength','1');
  progress.setAttribute('stroke-dasharray','1 1');
  rail.append(track,progress);
  list.className='roll-steps';
  list.setAttribute('aria-labelledby',title.id);
  let selected=-1,distances;
  const stages=Array.from(section.querySelectorAll('.vT'),(item,i)=>{
    const li=document.createElement('li'), p=item.querySelector('p');
    const button=document.createElement('button'), index=document.createElement('span');
    const label=document.createElement('span'), base=document.createElement('span');
    const station=stations[i];
    button.className='roll-pin';
    button.type='button';

    li.style.setProperty('--x',station.x+'%');
    li.style.setProperty('--foot',station.y+'%');
    li.style.setProperty('--mx',station.mobile/100);
    li.style.setProperty('--base','clamp(40px,'+(3.7+i*.38)+'vw,88px)');
    const art=document.createElement('span');
    art.className='roll-art';
    art.setAttribute('aria-hidden','true');
    const drawing=stageArt(art,station.model,reduced);
    label.className='roll-label';
    label.textContent=item.querySelector('h3').textContent;
    const number=document.createElement('span');
    number.className='roll-number';
    index.className='roll-index';
    number.append(index);
    index.textContent=String(i+1).padStart(2,'0');
    base.className='roll-base';
    base.setAttribute('aria-hidden','true');
    p.className='roll-copy';
    const range=p.textContent.match(/\d+–\d+/);
    if(range){
      const digits=document.createElement('span');
      digits.style.whiteSpace='nowrap';
      digits.textContent=range[0];
      p.replaceChildren(range.input.slice(0,range.index),digits,range.input.slice(range.index+range[0].length));
    }
    p.id='roll-description-'+i;
    p.hidden=true;
    button.setAttribute('aria-controls',p.id);
    button.setAttribute('aria-describedby',p.id);

    button.append(base,art,number,label);
    li.append(button,p);
    list.append(li);
    button.addEventListener('pointerenter',e=>{
      if(!narrow.matches && (e.pointerType==='mouse'||e.pointerType==='pen')) select(i);
    });
    button.addEventListener('click',()=>{
      select(i);
      if(narrow.matches){
        const rect=li.getBoundingClientRect();
        const delta=rect.top<70?rect.top-70:Math.max(0,rect.bottom-innerHeight+52);
        if(delta)window.scrollBy({top:delta,behavior:reduced.matches?'instant':'smooth'});
      }
    });
    button.addEventListener('focus',()=>select(i));
    button.addEventListener('keydown',e=>{
      const next={ArrowLeft:i-1,ArrowUp:i-1,ArrowRight:i+1,ArrowDown:i+1,Home:0,End:stages.length-1}[e.key];
      if(next==null)return;
      e.preventDefault();
      stages[(next+stages.length)%stages.length].button.focus({preventScroll:!narrow.matches});
    });

    return {li,button,p,base,drawing};
  });
  map.append(ground,rail,list);
  section.dataset.rollout='';
  section.replaceChildren(style,head,map);
  const stream=particleRail(rail,track,narrow,reduced);
  function lightRoute(rebuild){
    if(stream)stream.update(1-distances[selected],rebuild);
    else progress.style.strokeDashoffset=distances[selected];
  }
  // On a phone the rail follows the actual row heights as descriptions expand.
  function syncRoute(){
    const origin=rail.getBoundingClientRect();
    const pins=narrow.matches ? stages.map(({li,base})=>{
      const css=getComputedStyle(base),row=li.getBoundingClientRect();
      return [row.left-origin.left+parseFloat(css.left),row.top-origin.top+parseFloat(css.top)];
    }) : null;
    distances=makeRoute(rail,pins);
    lightRoute(true);
  }
  function select(i) {
    if(selected===i)return;
    const initial=selected===-1;
    selected=i;
    map.style.setProperty('--center',(stations[i].x-19)/.62+'%');
    stages.forEach(({li,button,p,drawing},j)=>{
      button.setAttribute('aria-pressed',String(i===j));
      li.classList.toggle('past',j<i);
      li.classList.toggle('active',j===i);
      p.hidden=i!==j;
      drawing.select(i===j);
    });
    if(initial || narrow.matches)syncRoute();
    else lightRoute(false);
    if(!reduced.matches && !initial) {
      stages[i].p.animate([{opacity:0,translate:'0 8px'},{opacity:1,translate:'0 0'}],
        {duration:320,delay:110,fill:'backwards',easing:'ease-out'});
    }
  }
  select(0);
  const stopExit=routeEntry(owner,section,stream,reduced,stages);
  const stopStats=routeToStats(section,stream,reduced);
  const target=location.hash;
  if(['#products-to-rollout','#imp','#company','#cases','#case-contact','#faq','#contact','#xsell'].includes(target)){
    requestAnimationFrame(()=>{
      if(location.hash===target)document.querySelector(target)?.scrollIntoView({block:'start',behavior:'instant'});
    });
  }

  const resize=new ResizeObserver(syncRoute);
  resize.observe(map);
  narrow.addEventListener('change',syncRoute);
  return ()=>{
    stopStats();
    stopExit();
    stream?.destroy();
    stages.forEach(({drawing})=>drawing.destroy());
    resize.disconnect();
    narrow.removeEventListener('change',syncRoute);
  };
}
