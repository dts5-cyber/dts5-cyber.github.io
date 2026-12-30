/* The particle arc is the default. ?benefits=orbit and ?benefits=bento are previews. */
const css = `
#abSceneSec[data-layout]{
  --metal:linear-gradient(100deg,#fff1e2 0%,#ffd190 45%,#f19e65 100%);
  --nav-h:84px;
  --pad:4vw;
}
.frSec[data-layout] .frCol{z-index:1;inset:0;display:block;padding:0}
.frSec[data-layout] .frT .cu,
.frSec[data-layout] .frChoice[aria-pressed=true] .frName{
  background:var(--metal);background-clip:text;-webkit-background-clip:text;
  color:transparent;-webkit-text-fill-color:transparent;
}
.frSec[data-layout] .frMsg{top:auto;gap:0;min-height:0}
.frSec[data-layout] .frMsg::before,.frSec[data-layout] .frMsg>svg{display:none}
.frSec[data-layout] .frMsg p{color:#bfbfc7}
.frSec[data-layout] .frMsg a{color:#ffe1bb;text-underline-offset:.2em;text-decoration-color:#f19e6580}
.frSec[data-layout] .frMsg a:hover{color:white;text-decoration-color:currentColor}
.frSec[data-layout] :is(a,button):focus-visible{outline:2px solid #ffd190;outline-offset:5px}
.frSec[data-layout] :is(.frT,.frMsg){opacity:0;transform:translateY(26px)}
.frSec[data-layout].frReady :is(.frT,.frMsg){
  transform:none;opacity:1;transition:opacity .6s ease var(--delay,0ms),transform .88s cubic-bezier(.18,.75,.23,1) var(--delay,0ms);
}
.frSec[data-layout] .frT{letter-spacing:-.05em;font-weight:500;line-height:1.06}
.frSec[data-layout] .frPin>.fxCv{position:absolute;pointer-events:none;inset:0}
.frSec[data-layout=orbit] .frPin{isolation:isolate}
.frSec[data-layout=orbit] .frCol{position:absolute}
.frSec[data-layout=orbit] .frT{
  position:absolute;text-align:center;left:var(--cx);top:var(--cy);translate:-50% -50%;
  width:calc(var(--radius)*1.52);
}
.frSec[data-layout=orbit]:not([data-arc]) .frT{font-size:calc(var(--radius) * .154)}
.frSec[data-layout=orbit] .frT .cu{display:block;width:max-content;margin:4px auto 0}
.frSec[data-layout=orbit] .frList{display:block;padding:0}
.frSec[data-layout=orbit] .frMsg{
  position:absolute;left:var(--x);right:var(--pad);top:var(--y);
  padding:0;display:block;overflow:visible;background:none;border:0;border-radius:0;
  --indent:clamp(56px,5.95vw,108px);--size:clamp(21px,min(2.08vw,3.55vh),42px);
}
.frSec[data-layout=orbit] .frH{max-width:none}
@media(min-width:768px){
 .frSec[data-layout=orbit] .frMsg:is(:first-child,:last-child){--indent:clamp(100px,8.3vw,154px)}
 .frChoice::after{content:"";position:absolute;left:26px;top:50%;width:calc(var(--indent) - 42px);height:1px;
   background:linear-gradient(90deg,#f7e3cc55,#f7e3cc14)}
 .frChoice[aria-pressed=true]::after{
   left:calc(var(--hole) + 9px);width:max(0px,calc(var(--indent) - var(--hole) - 25px));
   background:linear-gradient(90deg,#ffad72aa,#ffdcaa33);
 }
 .frSec[data-arc] .frT{
   top:calc(var(--nav-h) + clamp(22px,4vh,56px));left:0;width:100%;translate:none;
 }
 .frSec[data-arc] .frT .cu{display:inline;margin:0}
 .frSec[data-arc][data-layout] .frList .frMsg{--indent:var(--reach)}

}
.frChoice{
  font:500 var(--size)/1.13 Onest,sans-serif;letter-spacing:-.038em;text-align:left;
  padding:0 0 0 var(--indent);border:0;background:none;color:#e9e7e4;
  cursor:pointer;display:block;position:relative;width:fit-content;
  margin-top:calc(var(--size)*-.565);-webkit-tap-highlight-color:transparent;
}
.frChoice::before{content:"";position:absolute;inset:-14px -10px -14px -22px}
.frPoint{
  position:absolute;top:calc(var(--size)*.565);left:0;translate:-50% -50%;
  display:block;width:22px;height:22px;border-radius:50%;border:1px solid #f5ede8b0;
  background:#100f10;box-shadow:0 0 0 5px #0008;transition:transform .45s,border-color .45s,box-shadow .45s;
}
.frPoint::after,.frPoint::before{position:absolute;border-radius:50%;content:""}
.frPoint::after{inset:5px;background:#fff4ea}
.frPoint::before{inset:-8px;border:1px solid transparent}
.frChoice .frPoint svg{
  position:absolute;left:50%;top:50%;translate:-50% -50%;
  width:calc(var(--hole)*1.33);height:auto;overflow:visible;
  visibility:hidden;transform:none;transition:none;
}
.frChoice[aria-pressed=true] .frPoint{background:transparent;box-shadow:none;border-color:transparent}
.frChoice[aria-pressed=true] .frPoint::after{opacity:0}
.frReady .frChoice[aria-pressed=true] .frPoint svg{visibility:visible}
@media(prefers-reduced-motion:no-preference){
  .frReady .frChoice[aria-pressed=true] .frPoint circle{
    transform-box:view-box;transform-origin:50% 50%;
    animation:frGather var(--flight) cubic-bezier(.32,.05,.24,1) var(--launch) backwards;
  }
}
@keyframes frGather{
  from{transform:rotate(var(--spin)) translate(var(--dx),var(--dy));opacity:0}
  16%{opacity:1}
  to{transform:rotate(0rad) translate(0,0);opacity:1}
}
@media(min-height:591px) and (prefers-reduced-motion:no-preference){
  section.abSeam[data-assembly]{padding-bottom:28vh!important}
}
#hero[data-compact]{height:100vh}
#hero[data-compact]+.abSeam{margin-top:0}
#hero[data-compact]+.abSeam .frPin{visibility:visible!important}
#abSceneSec.frSec[data-layout][data-compact]{height:auto}
#abSceneSec[data-compact] #advantages{top:0}
.frSec[data-transfer] .frPin{translate:0 var(--travel)}
.frSec[data-transfer] .frCol{opacity:var(--labels);translate:0 var(--lift)}
#services[data-transfer]{background:transparent}
#services[data-transfer] .hxPin{
  position:fixed;top:0;left:0;width:100%;pointer-events:none;opacity:var(--glass);
}
#services .hxGlass.assembled{animation:none}
#services[data-transfer] .hxTop,
#services[data-transfer] .hxBody,
#services[data-transfer] .hxSub{opacity:var(--copy);translate:0 var(--rise)}
#services[data-transfer] .hxCv{opacity:0}
.frSec[data-layout=orbit] .frMsg p{
  font-size:clamp(16px,min(1.4vw,2.28vh),24px);line-height:1.42;margin:12px 0 0 var(--indent);
  max-width:41ch;text-wrap:pretty;
}
.frSec[data-layout=bento] .frPin>.fxCv{height:100vh}
.frSec[data-layout=bento] .frCol{
  display:flex;flex-direction:column;align-items:center;justify-content:center;
  gap:clamp(22px,5.5vh,70px);padding:var(--nav-h) var(--pad) 0;
}
.frSec[data-layout=bento] .frT{text-align:center;font-size:clamp(36px,min(4vw,6.3vh),74px)}
.frSec[data-layout=bento] .frList{
  width:min(100%,1530px);display:grid;grid-template-columns:1fr 1fr 1.42fr;grid-template-rows:.93fr 1fr;
  grid-template-areas:"wide wide tall" "lowerA lowerB tall";
  height:clamp(435px,min(66vh,44vw),760px);padding:0;gap:clamp(12px,1.1vw,20px);
}
.frSec[data-layout=bento] .frMsg{
  --inset:clamp(24px,min(2.5vw,3.7vh),48px);
  padding:var(--inset);position:relative;isolation:isolate;border-radius:clamp(20px,1.6vw,30px);
  justify-content:space-between;overflow:hidden;border:1px solid #ffffff12;
  background:linear-gradient(128deg,#0e0f14,#1a1c25);
}
.frSec[data-layout=bento] .frH{font-size:clamp(23px,min(2.16vw,3.55vh),39px);line-height:1.08;letter-spacing:-.04em}
.frSec[data-layout=bento] .frMsg p{font-size:clamp(16px,min(1.31vw,2.13vh),22px);line-height:1.46;color:#abaeb9}
.frSec[data-layout=bento] .frMsg:nth-child(1){grid-area:wide;background:radial-gradient(ellipse farthest-side at 84% 60%,#1a1b24 0%,transparent 90%),#0b0b10}
.frSec[data-layout=bento] .frMsg:nth-child(1) :is(p,.frH){max-width:50%}
.frSec[data-layout=bento] .frMsg:nth-child(2){grid-area:lowerA}
.frSec[data-layout=bento] .frMsg:nth-child(3){
  grid-area:tall;justify-content:flex-start;gap:clamp(18px,3vh,42px);
  background:linear-gradient(162deg,#101116 0%,#181b24 30%,#050507 68%,#030304);
}
.frSec[data-layout=bento] .frMsg:nth-child(4){grid-area:lowerB}
.frSec[data-layout=bento] .frMsg:nth-child(4) .frH{max-width:11ch}
.frSec[data-layout=bento] .frMsg img{
  position:absolute;pointer-events:none;object-fit:contain;z-index:-1;transition:transform 1.2s cubic-bezier(.25,.75,.28,1);
}
.frCoil{width:56%;height:auto;right:-2%;top:0;transform:rotate(-24deg)}
.frPlatform{height:67%;width:100%;left:0;bottom:0}
.frMsg:hover .frCoil{transform:rotate(-10deg) scale(1.04)}
.frMsg:hover .frPlatform{transform:translateY(-2.5%)}
@media(min-width:1101px) and (min-height:671px) and (prefers-reduced-motion:no-preference){
  #abSceneSec.frSec[data-layout]{height:185vh}
}
@media(max-width:1100px),(max-height:670px),(prefers-reduced-motion:reduce){
  .frSec[data-layout] .frCol{inset:auto}
  #abSceneSec[data-layout=orbit] .frPin{height:max(700px,100svh)!important;display:block!important}
  .frSec[data-layout=orbit] .frCol{position:absolute;inset:0}
  .frSec[data-layout=bento] .frCol{padding:calc(var(--nav-h) + 40px) var(--pad) 64px;gap:36px}
  .frSec[data-layout=bento] .frList{height:auto;grid-template-rows:auto auto}
  .frSec[data-layout=bento] .frMsg{gap:24px;min-height:244px}
  .frSec[data-layout=bento] .frMsg:nth-child(3){min-height:510px}
  .frSec[data-layout=bento] .frMsg:nth-child(3) img{height:59%}
}
@media(max-width:970px){
  .frSec[data-layout=bento] .frList{grid-template-columns:1fr 1fr;grid-template-areas:"wide wide" "lowerA lowerB" "tall tall"}
  .frSec[data-layout=bento] .frMsg:nth-child(3){min-height:244px}
  .frSec[data-layout=bento] .frMsg:nth-child(3) :is(p,.frH){width:55%}
  .frSec[data-layout=bento] .frMsg:nth-child(3) img{width:45%;left:auto;right:0;height:100%}
}
@media(min-width:768px) and (max-width:1100px){
  .frSec[data-layout=orbit] .frMsg{--size:clamp(18px,2.25vw,23px);--indent:48px}
  .frSec[data-layout=orbit] .frMsg p{font-size:15px;line-height:1.35;margin-top:8px}
}
@media(max-width:767px){
  #abSceneSec[data-layout]{--nav-h:64px;--pad:16px}
  #abSceneSec[data-layout=orbit] .frPin{height:max(770px,100svh)!important}
  .frSec[data-layout=orbit] .frT{top:96px;left:16px;translate:none;text-align:left;width:auto}
  .frSec[data-layout=orbit]:not([data-arc]) .frT{font-size:clamp(28px,7.4vw,42px)}
  .frSec[data-arc] .frT{left:0;width:100%;text-align:center}
  .frSec[data-layout=orbit] .frT .cu{display:inline}
  .frSec[data-layout=orbit] .frMsg{--size:clamp(19px,5vw,25px);--indent:32px}
  .frPoint{width:17px;height:17px}
  .frPoint circle{r:.41px}
  .frPoint::after{inset:4px}
  .frSec[data-layout=orbit] .frMsg p{font-size:15px;margin-top:7px;text-shadow:0 1px 3px black}
  .frSec[data-layout=orbit] .frChoice::before{inset:-13px -6px -13px -20px}
  .frSec[data-layout=orbit] .frMsg:first-child{--indent:36px}
  .frSec[data-layout=bento] .frT{font-size:clamp(29px,7.6vw,42px)}
}
@media(max-width:650px){
  .frSec[data-layout=bento] .frCol{gap:28px}
  .frSec[data-layout=bento] .frList{grid-template-columns:1fr;grid-template-areas:"wide" "lowerA" "tall" "lowerB"}
  .frSec[data-layout=bento] .frMsg{min-height:176px;gap:32px}
  .frSec[data-layout=bento] .frMsg:nth-child(1){min-height:322px;justify-content:flex-start;gap:16px}
  .frSec[data-layout=bento] .frMsg:nth-child(1) :is(p,.frH){max-width:100%}
  .frSec[data-layout=bento] .frMsg:nth-child(3){min-height:376px}
  .frSec[data-layout=bento] .frMsg:nth-child(3) :is(p,.frH){width:100%}
  .frSec[data-layout=bento] .frMsg:nth-child(3) img{width:100%;height:55%}
  .frCoil{width:min(78%,300px);top:auto;bottom:-22%;right:0}
}
@media(prefers-reduced-motion:reduce){
  .frSec[data-layout] :is(.frT,.frMsg,img,.frPoint,.frPoint svg){transition:none!important}
}
`;

const clamp = n => Math.min(1, Math.max(0,n));
function ease(n) { const v=clamp(n); return v*v*(3-2*v); }

function orbitLayout(pin,items,owner,arc){
  const w=pin.clientWidth,h=pin.clientHeight;
  const small=w<768;
  const half=arc && !small;
  const titleGap=half ? Math.min(36,h*.032) : 0;
  const cy=small?h*.548:(h+84)/2-12+titleGap;
  const r=small?Math.max(420,h*.6):half?Math.min(w*.365,(h-84)*.565):Math.min(w*.226,(h-84)*.376,470);
  const cx=small?Math.min(112,Math.max(w*.215,r*.10+26))-r:half?0:w*.261;
  const angles=small?[-.45,-.15,.15,.45]:half?[-.58,-.18,.18,.58]:w<1050?[-1.04,-.345,.345,1.04]:[-.90,-.27,.27,.90];
  const hole=small?22:Math.max(32,Math.min(63,r*.176,w*.038));
  const col=pin.querySelector('.frCol');
  for(const [prop,v] of Object.entries({cx,cy,radius:r,hole}))col.style.setProperty('--'+prop,v+'px');
  items.forEach((item,i)=>{
    const angle=angles[i],x=cx+Math.cos(angle)*r;
    item.angle=-angle;
    item.el.style.setProperty('--x',x+'px');
    item.el.style.setProperty('--y',cy+Math.sin(angle)*r+'px');
    if(half){
      const reach=Math.max(hole+32,w*(i===0 || i===3 ? .396 : .437)-x);
      item.el.style.setProperty('--reach',reach+'px');
    }
  });
  owner.frOrbit.set([2*cx/w-1,1-2*cy/h,2*r/h]);
  owner.frHole=2*hole/h;
  return {w,h,cx,cy,r,hole,small};
}

// Draw once per selection if motion is disabled or WebGL isn't available.
function drawStill(still,{w,h,cx,cy,r,hole,small},angle){
  const dpr=Math.min(2,devicePixelRatio||1);
  still.width=w*dpr;still.height=h*dpr;
  const ctx=still.getContext('2d');
  ctx.scale(dpr,dpr);
  const x=cx+Math.cos(angle)*r,y=cy-Math.sin(angle)*r;
  for(let i=0;i<9000;i++){
    const a=i*2.399963,rad=r*(1+(small ? .27 : 1)*(.05*Math.sin(3*a+i*.13)+.027*Math.cos(a*5+i*.26)));
    ctx.fillStyle=Math.sin(a)<0?'#ffad75':'#cdddf4';
    ctx.globalAlpha=.27+.2*Math.cos(i*.53);
    const dx=cx+Math.cos(a)*rad-x,dy=cy+Math.sin(a)*rad-y;
    const dist=Math.hypot(dx,dy)/hole;
    const turn=Math.atan2(dy,dx)+Math.exp(-.83*dist*dist)*(1.5+1.25*Math.sin(i));
    const length=Math.max(1.,dist)*hole;
    ctx.fillRect(x+Math.cos(turn)*length,y+Math.sin(turn)*length,1.4,1.4);
  }
}

// Small, flat dot matrices. Each row is one line of the icon, including the negative space.
const matrices = [
  [
    '...........####',
    '...........#..#',
    '...........#..#',
    '...........#..#',
    '.....#....#...#',
    '....##...##...#',
    '...#.#..#.#...#',
    '..#..#.#..#...#',
    '.#...##...#...#',
    '#.............#',
    '#.............#',
    '#..##..##..##.#',
    '#.............#',
    '#.............#',
    '###############'
  ],
  [
    '.......#.......',
    '....###.###....',
    '.###.......###.',
    '.#...........#.',
    '.#...........#.',
    '.#........#..#.',
    '.#.......#...#.',
    '.#..#...#....#.',
    '.#...#.#.....#.',
    '..#...#.....#..',
    '..#.........#..',
    '...#.......#...',
    '....#.....#....',
    '.....##.##.....',
    '.......#.......'
  ],
  [
    '.....#########.',
    '....#.........#',
    '....#.........#',
    '....#.........#',
    '.......#......#',
    '........#.....#',
    '.........#....#',
    '###########...#',
    '.........#....#',
    '........#.....#',
    '.......#......#',
    '....#.........#',
    '....#.........#',
    '....#.........#',
    '.....#########.'
  ],
  [
    '...............',
    '.........#.....',
    '.........#.....',
    '....#...#.#....',
    '...#....#..#...',
    '..#.....#...#..',
    '.#.....#.....#.',
    '#......#......#',
    '.#.....#.....#.',
    '..#...#.....#..',
    '...#..#....#...',
    '....#.#...#....',
    '.....#.........',
    '.....#.........',
    '...............'
  ]
];
function icon(index){
  const dots=matrices[index].map((row,y)=>Array.from(row,(cell,x)=>{
    if(cell!=='#')return '';
    // The vortex rim is 12 SVG units from the centre of the 16-unit viewBox.
    const id=y*15+x+index*225;
    const angle=Math.atan2(y-7,x-7);
    const dx=7+12*Math.cos(angle)-x, dy=7+12*Math.sin(angle)-y;
    const spin=-.65-(id*37%201)/100;
    const launch=135+id*73%224;
    const flight=565+id*41%155;
    return `<circle cx="${x+1}" cy="${y+1}" r=".355"
      style="--dx:${dx.toFixed(2)}px;--dy:${dy.toFixed(2)}px;--spin:${spin}rad;--launch:${launch}ms;--flight:${flight}ms"/>`;
  }).join('')).join('');
  return `<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false" fill="#ffdaac">${dots}</svg>`;
}

export function mountBenefits(owner,mode){
  const scene=document.getElementById('abSceneSec'),pin=scene.querySelector('.frPin');
  const cv=document.getElementById('fxCv'),home=cv.parentNode,next=cv.nextSibling;
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const arc=mode==='arc',orbit=mode!=='bento',fixed=reduced||owner.state.fxFail;
  const style=document.createElement('style');
  style.textContent=css;
  document.head.append(style);
  scene.dataset.layout=orbit?'orbit':'bento';
  scene.toggleAttribute('data-arc',arc);
  const still=fixed&&orbit?document.createElement('canvas'):null;
  if(still){
    still.className='fxCv';
    still.setAttribute('aria-hidden','true');
    pin.prepend(still);
  }
  const items=Array.from(pin.querySelectorAll('.frMsg'),(el,i)=>{
    el.style.setProperty('--delay',(160+i*85)+'ms');
    return {el,title:el.querySelector('.frH'),copy:el.querySelector('p')};
  });
  let chosen=-1,angle=0,geometry;
  function activate(i){
    if(i===chosen)return;
    const first=chosen===-1;
    chosen=i;
    if(still)drawStill(still,geometry,items[i].angle);
    items.forEach(({button,copy},j)=>{
      button.setAttribute('aria-pressed',String(j===i));
      copy.hidden=i!==j;
    });
    if(!first && !reduced){
      const copy=items[i].copy;
      copy.getAnimations().forEach(a=>a.cancel());
      copy.animate([{opacity:0,transform:'translateX(-14px)'},{opacity:1,transform:'none'}],
        {duration:440,easing:'cubic-bezier(.18,.7,.24,1)'});
    }
  }
  if(orbit){
    owner.frOrbit=new Float32Array(4);
    items.forEach((item,i)=>{
      const {title,copy}=item;
      const button=item.button=document.createElement('button');
      button.type='button';button.className='frChoice';
      const dot=document.createElement('span'),label=document.createElement('span');
      dot.className='frPoint';dot.setAttribute('aria-hidden','true');
      dot.innerHTML=icon(i);
      label.className='frName';label.textContent=title.textContent;
      copy.id='benefit-description-'+i;
      button.setAttribute('aria-controls',copy.id);
      button.setAttribute('aria-describedby',copy.id);
      button.append(dot,label);title.replaceChildren(button);
      button.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')activate(i)});
      button.addEventListener('focus',()=>activate(i));
      button.addEventListener('click',()=>activate(i));
      button.addEventListener('keydown',e=>{
        const index={ArrowUp:i-1,ArrowLeft:i-1,ArrowDown:i+1,ArrowRight:i+1,Home:0,End:items.length-1}[e.key];
        if(index==null)return;
        e.preventDefault();
        items[(index+items.length)%items.length].button.focus();
      });
    });
    const resize=()=>{
      geometry=orbitLayout(pin,items,owner,arc);
      if(chosen>=0){
        angle=owner.frActive=items[chosen].angle;
        if(still)drawStill(still,geometry,angle);
      }
    };
    owner.frObserver=new ResizeObserver(resize);
    owner.frObserver.observe(pin);
    resize();
    activate(0);
    angle=owner.frActive=items[0].angle;
  }else{
    for (const [i,name] of [[0,'coil'],[2,'platform']]){
      const image=new Image();
      image.className=i?'frPlatform':'frCoil';
      image.alt='';image.draggable=false;
      image.src='/assets/digital-'+name+'.webp';
      items[i].el.append(image);
    }
  }

  // Share the last viewport with the incoming catalogue, keeping its own scroll range intact.
  const seam=scene.parentElement;
  seam.toggleAttribute('data-assembly',arc && !fixed);
  const labels=pin.querySelector('.frCol');
  const products=document.getElementById('services');
  const productPin=products.querySelector('.hxPin');
  const hero=document.getElementById('hero');
  const mirror=cv.cloneNode(false);
  mirror.removeAttribute('id');
  let peak=scrollY, catalogueDone=false;
  let sampled, crossing=false;
  function clearTransfer(){
    if(!crossing)return;
    crossing=false;
    sampled=null;
    labels.inert=false;
    productPin.inert=false;
    scene.removeAttribute('data-transfer');
    products.removeAttribute('data-transfer');
    for(const key of ['--labels','--lift','--travel'])scene.style.removeProperty(key);
    for(const key of ['--glass','--copy','--rise'])products.style.removeProperty(key);
  }
  function transfer(rect,vh){
    if(catalogueDone){
      clearTransfer();
      owner.frTransfer=0;
      return rect.bottom>0?1:0;
    }
    if(!arc || !owner.frSample || !owner.frUpload || vh<=590){
      clearTransfer();
      owner.frTransfer=0;
      return null;
    }
    // Extra room below the pin slows only assembly. Keep the original arc exit speed.
    const travel=vh-rect.bottom;
    const extent=vh+seam.getBoundingClientRect().bottom-rect.bottom;
    const q=travel>=extent-.5 ? 1 : clamp(travel/extent);
    const particles=1-ease((q-.85)/.13);
    if(crossing && sampled===geometry && q===owner.frTransfer)return particles;
    owner.frTransfer=q;
    if(q===0 || q===1){
      clearTransfer();
      return 1-q;
    }
    if(!crossing){
      crossing=true;
      scene.setAttribute('data-transfer','');
      products.setAttribute('data-transfer','');
    }
    const fade=ease(travel/(vh*.26));
    const copy=ease((q-.84)/.15);
    scene.style.setProperty('--travel',travel+'px');
    scene.style.setProperty('--labels',1-fade);
    scene.style.setProperty('--lift',(-28*fade)+'px');
    products.style.setProperty('--glass',ease((q-.82)/.16));
    products.style.setProperty('--copy',copy);
    products.style.setProperty('--rise',((1-copy)*24)+'px');
    if(labels.inert!==(fade>.6))labels.inert=fade>.6;
    if(productPin.inert!==(q<.96))productPin.inert=q<.96;
    if(sampled!==geometry){
      if(owner.frSample(geometry.w,geometry.h,vh-geometry.h))sampled=geometry;
    }
    return particles;
  }

  // Retire the sticky scroll ranges on the first return. Keep the next block
  // at its current screen position even in browsers with scroll anchoring.
  function checkReturn(vh){
    if(owner.heroCompact&&!seam.hasAttribute('data-assembly'))return;
    const y=scrollY;
    peak=Math.max(peak,y);
    const productTop=products.getBoundingClientRect().top;
    if(productTop<=.5)catalogueDone=true;
    if(peak-y<=4||productTop<0)return;
    const prior=scene.getBoundingClientRect();
    const collapseArc=catalogueDone||crossing;
    if(owner.heroCompact&&!collapseArc)return;
    owner.onAutoStop?.();
    owner.heroCompact=true;
    hero.setAttribute('data-compact','');
    scene.setAttribute('data-compact','');
    if(collapseArc){
      catalogueDone=true;
      clearTransfer();
      seam.removeAttribute('data-assembly');
      owner.frTransfer=0;
    }
    const keepProducts=collapseArc&&productTop<=vh;
    const anchor=keepProducts?products:scene;
    const before=keepProducts?productTop:Math.max(0,prior.top);
    const after=anchor.getBoundingClientRect().top;
    if(Math.abs(after-before)>.5)window.scrollBy({top:after-before,behavior:'instant'});
    peak=scrollY;
    owner.onScroll();
  }

  let entered=null,lastTime=0;
  owner.frRestore=()=>{
    cv.style.position='';
    cv.style.opacity='';
    cv.style.display='';
    if(cv.parentNode!==home)home.insertBefore(cv,next);
  };
  if(fixed)scene.classList.add('frReady');
  owner.frUpdate=(now,hp)=>{
    if(fixed)return;
    const vh=innerHeight;
    checkReturn(vh);
    const compact=owner.heroCompact;
    if(!compact&&hp<.7 && entered===null){
      if(orbit)owner.frOrbit[3]=0;
      return;
    }
    const rect=scene.getBoundingClientRect();
    if(compact){
      const overlap=rect.top>0 && rect.top<vh-.5;
      if(overlap&&!owner.heroMirror){
        home.insertBefore(mirror,next);
        owner.heroMirror=mirror;
      }else if(!overlap&&owner.heroMirror){
        mirror.remove();
        owner.heroMirror=null;
      }
      if(rect.top>=vh-.5){
        if(cv.parentNode!==home)owner.frRestore();
        return 0;
      }
      if(cv.parentNode!==pin)pin.prepend(cv);
      hp=1;
    }
    const flow=innerWidth<=1100||vh<=670;
    const present=compact||(hp>=.999 && rect.top<vh*.99);
    if(orbit){
      const dt=Math.min(80,now-lastTime);lastTime=now;
      angle+=(items[chosen].angle-angle)*(1-Math.exp(-dt/78));
      owner.frActive=angle;
      // Keep the forming ring on the same particles as they leave the hero.
      const progress=compact?1:flow?ease(1-rect.top/vh):ease((hp-.72)/.28);
      const settle=compact?1:entered===null?0:ease((now-entered)/640);
      owner.frOrbit[3]=progress*(.84+.16*settle);
    }
    const transferOpacity=transfer(rect,vh);
    if(!present){
      if(entered!==null){
        owner.frRestore();entered=null;owner.frScatter=0;scene.classList.remove('frReady');
      }
      return;
    }
    if(entered===null){
      entered=now;pin.prepend(cv);
    }
    // Keep the cloud in the viewport until the mobile panel has reached the top.
    const position=!compact && flow && rect.top>0?'fixed':'';
    if(cv.style.position!==position)cv.style.position=position;
    const age=compact?900:now-entered;
    if(age>100 && !scene.classList.contains('frReady'))scene.classList.add('frReady');
    owner.frScatter=ease(age/900);
    const opacity=transferOpacity ?? ease(rect.bottom/(vh*.85))*(orbit?1:1-.88*ease(age/740));
    if(+cv.style.opacity!==opacity || !cv.style.opacity)cv.style.opacity=opacity;
    const display=opacity<.001?'none':'';
    if(cv.style.display!==display)cv.style.display=display;
    return hp;
  };
  if(location.hash==='#advantages'){
    requestAnimationFrame(()=>{
      if(location.hash==='#advantages')document.getElementById('advantages').scrollIntoView({behavior:'instant'});
    });
  }
  return ()=>{
    clearTransfer();
    mirror.remove();
    owner.heroMirror=null;
    owner.heroCompact=false;
    hero.removeAttribute('data-compact');
    scene.removeAttribute('data-compact');
    seam.removeAttribute('data-assembly');
    style.remove();
  };
}
