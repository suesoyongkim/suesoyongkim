

const orbit = document.getElementById('orbit');
window.addEventListener('pointermove', event => {
  if (event.pointerType === 'touch' || !orbit) return;
  orbit.style.left = event.clientX + 'px';
  orbit.style.top = event.clientY + 'px';
  orbit.style.opacity = '1';
});

const asciiArts = [
`  
                                                                                                                                        (_)          (_)       
   _  _  _  _    _         _    _  _  _  _      _  _  _  _       _  _  _    _               _    _  _  _     _  _  _  _      _  _  _  _ (_)     _  _  _      _  _   _  _ 
 _(_)(_)(_)(_)  (_)       (_)  (_)(_)(_)(_)_  _(_)(_)(_)(_)   _ (_)(_)(_) _(_)_           _(_)_ (_)(_)(_) _ (_)(_)(_)(_)_  _(_)(_)(_)(_)(_)   _(_)(_)(_)    (_)(_)_(_)(_)
(_)_  _  _  _   (_)       (_) (_) _  _  _ (_)(_)_  _  _  _   (_)         (_) (_)_       _(_) (_)         (_)(_)        (_)(_)        (_)(_) _(_)     (_)   (_)   (_)   (_)
  (_)(_)(_)(_)_ (_)       (_) (_)(_)(_)(_)(_)  (_)(_)(_)(_)_ (_)         (_)   (_)_   _(_)   (_)         (_)(_)        (_)(_)        (_)(_)(_)_      (_)   (_)   (_)   (_)
   _  _  _  _(_)(_)_  _  _(_)_(_)_  _  _  _     _  _  _  _(_)(_) _  _  _ (_)     (_)_(_)     (_) _  _  _ (_)(_)        (_)(_)_  _  _ (_)(_)  (_)_  _ (_) _ (_)   (_)   (_)
  (_)(_)(_)(_)    (_)(_)(_) (_) (_)(_)(_)(_)   (_)(_)(_)(_)     (_)(_)(_)          (_)          (_)(_)(_)   (_)        (_)  (_)(_)(_)(_)(_)    (_)(_)(_)(_)(_)   (_)   (_)
                                                                               _  _(_)                                         _  _  _ (_)                               
                                                                              (_)(_)                                          (_)(_)(_)                                        
`,
`
                                                                               .::         
                                                                               .::      .: 
 .:::: .::  .::   .::     .::::    .::    .::   .::   .::    .:: .::     .::   .::  .::   .::: .:: .::
.::    .::  .:: .:   .:: .::     .::  .::  .:: .::  .::  .::  .::  .:: .::  .::.:: .:: .:: .::  .:  .::
  .::: .::  .::.::::: .::  .::: .::    .::   .:::  .::    .:: .::  .::.::   .::.:.::   .:: .::  .:  .::
    .::.::  .::.:            .:: .::  .::     .::   .::  .::  .::  .:: .::  .::.:: .:: .:: .::  .:  .::
.:: .::  .::.::  .::::   .:: .::   .::       .::      .::    .:::  .::     .:: .::  .::.::.:::  .:  .::
                                           .::                          .:: 
`
,
`
                                                                                       >=>    
                                                                                       >=>       >>
 >===>  >=>  >=>   >==>     >===>     >=>     >=>   >=>    >=>     >==>>==>     >=>    >=>  >=>     >===>>=>>==> 
>=>     >=>  >=> >>   >=>  >=>      >=>  >=>   >=> >=>   >=>  >=>   >=>  >=>  >=>  >=> >=> >=>  >=>  >=>  >>  >=>
  >==>  >=>  >=> >>===>>=>   >==>  >=>    >=>    >==>   >=>    >=>  >=>  >=> >=>   >=> >=>=>    >=>  >=>  >>  >=>
    >=> >=>  >=> >>            >=>  >=>  >=>      >=>    >=>  >=>   >=>  >=>  >=>  >=> >=> >=>  >=>  >=>  >>  >=>
>=> >=>   >==>=>  >====>   >=> >=>    >=>        >=>       >=>     >==>  >=>      >=>  >=>  >=> >=> >==>  >>  >=>
                                               >=>                             >=>                               
`,

`
                                                                                                   /                        
                                                                                                 #/         # 
                                                                                                 ##        ###           
                                                                                                 ##         #            
                                                                                                 ##                 
   /###   ##   ####      /##       /###      /###   ##   ####      /###   ###  /###     /###     ##  /##  ###   ### /### /###   
  / #### / ##    ###  / / ###     / #### /  / ###  / ##    ###  / / ###  / ###/ #### / /  ###  / ## / ###  ###   ##/ ###/ /##  /
 ##  ###/  ##     ###/ /   ###   ##  ###/  /   ###/  ##     ###/ /   ###/   ##   ###/ /    ###/  ##/   /    ##    ##  ###/ ###/ 
####       ##      ## ##    ### ####      ##    ##   ##      ## ##    ##    ##    ## ##     ##   ##   /     ##    ##   ##   ##  
  ###      ##      ## ########    ###     ##    ##   ##      ## ##    ##    ##    ## ##     ##   ##  /      ##    ##   ##   ##  
    ###    ##      ## #######       ###   ##    ##   ##      ## ##    ##    ##    ## ##     ##   ## ##      ##    ##   ##   ##  
      ###  ##      ## ##              ### ##    ##   ##      ## ##    ##    ##    ## ##     ##   ######     ##    ##   ##   ##  
 /###  ##  ##      /# ####    /  /###  ## ##    ##   ##      ## ##    ##    ##    ## ##     ##   ##  ###    ##    ##   ##   ##  
/ #### /    ######/ ## ######/  / #### /   ######     #########  ######     ###   ### ########   ##   ### / ### / ###  ###  ### 
   ###/      #####   ## #####      ###/     ####        #### ###  ####       ###   ###  ### ###   ##   ##/   ##/   ###  ###  ###
                                                              ###                            ###               
                                                       #####   ###                     ####   ###               
                                                     /#######  /#                    /######  /#                
                                                    /      ###/                     /     ###/                  
`
        ];

const artwork = document.getElementById('ascii-art');
const asciiTrigger = document.getElementById('ascii-trigger');
const asciiLayouts = asciiArts.map(art => {
  const lines = art.replace(/\r/g, '').split('\n');
  while (lines.length && !lines[0].trim()) lines.shift();
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  return lines.map(line => line.replace(/\s+$/, '')).join('\n');
});
const asciiDimensions = asciiLayouts.map(text => {
  const lines = text.split('\n');
  let minCol = Infinity, maxCol = -Infinity;
  let minRow = Infinity, maxRow = -Infinity;
  lines.forEach((line, row) => {
    for (let col = 0; col < line.length; col++) {
      if (/\s/.test(line[col])) continue;
      if (col < minCol) minCol = col;
      if (col > maxCol) maxCol = col;
      if (row < minRow) minRow = row;
      if (row > maxRow) maxRow = row;
    }
  });
  if (!Number.isFinite(minCol)) {
    minCol = minRow = 0;
    maxCol = maxRow = 0;
  }
  return {
    columns: Math.max(1,...lines.map(line => line.length)),
    rows: lines.length,
    minCol, maxCol, minRow, maxRow
  };
});
const asciiStage = document.getElementById('ascii-stage');
const asciiWidthProbe = document.createElement('canvas').getContext('2d');
asciiWidthProbe.font = '100px "Courier New", monospace';
const asciiCharWidthRatio = asciiWidthProbe.measureText('M').width / 100;
let current=-1;
let asciiHover=false;
let glyphs=[];
let cursorPoint=null;
let glyphFrame=0;
const canAnimateAscii=()=>!window.matchMedia('(prefers-reduced-motion: reduce), (hover: none), (pointer: coarse)').matches;

function measureGlyphs(){
  glyphs.forEach(g=>{
    const rect=g.el.getBoundingClientRect();
    g.cx=rect.left+rect.width/2;
    g.cy=rect.top+rect.height/2;
  });
}
function fitAsciiToScreen(){
  if (!artwork || !asciiTrigger || !asciiStage) return;
  const computed = getComputedStyle(asciiTrigger);
  const paddingX = (parseFloat(computed.paddingLeft) || 0) + (parseFloat(computed.paddingRight) || 0);
  const availableWidth = Math.max(100, asciiTrigger.clientWidth - paddingX - 12);
  const mobile = window.innerWidth <= 650;

  const stageWidth = Math.min(1180, availableWidth * (mobile ? .91 : .83));
  const baseStageHeight = mobile
    ? Math.min(145, Math.max(85, window.innerHeight * .19))
    : Math.min(265, Math.max(160, window.innerHeight * .30));
  const maxInkWidth = stageWidth * .94;
  const maxInkHeight = baseStageHeight * .92;
  const lineHeightRatio = 1.12;

  const targetInkWidth = Math.max(...asciiDimensions.map(dim => {
    const cols = Math.max(1, dim.maxCol - dim.minCol + 1);
    const rows = Math.max(1, dim.maxRow - dim.minRow + 1);
    const font = Math.min(
      maxInkWidth / (cols * asciiCharWidthRatio),
      maxInkHeight / (rows * lineHeightRatio)
    );
    return cols * asciiCharWidthRatio * font;
  }));

  const tallestInkHeight = Math.max(...asciiDimensions.map(dim => {
    const cols = Math.max(1, dim.maxCol - dim.minCol + 1);
    const rows = Math.max(1, dim.maxRow - dim.minRow + 1);
    return targetInkWidth / (cols * asciiCharWidthRatio) * rows * lineHeightRatio;
  }));
  const stageHeight = Math.max(baseStageHeight, tallestInkHeight + (mobile ? 12 : 24));
  asciiStage.style.width = stageWidth + 'px';
  asciiStage.style.height = stageHeight + 'px';

  const {columns,rows,minCol,maxCol,minRow,maxRow} = asciiDimensions[Math.max(0,current)];
  const visibleColumns = Math.max(1,maxCol-minCol+1);
  const visibleRows = Math.max(1,maxRow-minRow+1);
  const fontSize = targetInkWidth / (visibleColumns * asciiCharWidthRatio);
  const charWidth = asciiCharWidthRatio * fontSize;
  const rowHeight = fontSize * lineHeightRatio;
  artwork.style.fontSize = fontSize + 'px';
  artwork.style.width = (columns * charWidth) + 'px';
  artwork.style.height = (rows * rowHeight) + 'px';
  artwork.style.transform = 'none';
  artwork.style.left = (stageWidth / 2 - (minCol + visibleColumns / 2) * charWidth) + 'px';
  artwork.style.top = (stageHeight / 2 - (minRow + visibleRows / 2) * rowHeight) + 'px';
  requestAnimationFrame(measureGlyphs);
}
function renderAsciiCharacters(text){
  resetScatter();
  const frag=document.createDocumentFragment();
  glyphs=[];
  let whitespace='';
  const flush=()=>{if(whitespace){frag.append(document.createTextNode(whitespace));whitespace='';}};
  for(const ch of text){
    if(/\s/.test(ch)){whitespace+=ch;continue;}
    flush();
    const el=document.createElement('span');
    el.className='ascii-glyph';el.textContent=ch;
    glyphs.push({el,cx:0,cy:0,last:-Infinity});
    frag.append(el);
  }
  flush();
  artwork.replaceChildren(frag);
  cursorPoint=null;
  fitAsciiToScreen();
}
function nextArt(){
  if(!asciiArts.length||!artwork)return;
  current=(current+1)%asciiArts.length;
  renderAsciiCharacters(asciiLayouts[current]);
}

const scatteredGlyphs = new Set();
let scatterResetTimer = 0;
let lastScatterAt = 0;

function resetScatter(){
  clearTimeout(scatterResetTimer);
  scatterResetTimer = 0;
  for (const glyph of scatteredGlyphs) glyph.style.transform = '';
  scatteredGlyphs.clear();
}
function animateNearbyGlyphs(){
  glyphFrame = 0;
  if (!cursorPoint || !asciiHover || !canAnimateAscii()) {
    resetScatter();
    return;
  }
  const now = performance.now();
  if (now - lastScatterAt < 60) return;
  lastScatterAt = now;
  resetScatter();

  const {x, y} = cursorPoint;
  const radius = 58;
  const nearby = [];
  for (const g of glyphs) {
    const dx = g.cx - x;
    const dy = g.cy - y;
    if (Math.abs(dx) > radius || Math.abs(dy) > radius) continue;
    const distance = Math.hypot(dx, dy);
    if (distance > radius) continue;
    nearby.push({g, distance});
  }
  for (const {g, distance} of nearby) {
    if (Math.random() > 0.72) continue;
    const angle = Math.random() * Math.PI * 2;
    const amount = 12 + Math.random() * 25;
    const xJump = Math.round(Math.cos(angle) * amount);
    const yJump = Math.round(Math.sin(angle) * amount);
    g.el.style.transition = 'none';
    g.el.style.animation = 'none';
    g.el.style.transform = `translate(${xJump}px, ${yJump}px)`;
    scatteredGlyphs.add(g.el);
  }
  scatterResetTimer = setTimeout(resetScatter, 110);
}
function requestAsciiScatter(event){
  if ((event.pointerType !== 'mouse' && event.pointerType !== 'pen') || !canAnimateAscii()) return;
  asciiHover = true;
  cursorPoint = {x:event.clientX, y:event.clientY};
  if (!glyphFrame) glyphFrame = requestAnimationFrame(animateNearbyGlyphs);
}
let mobileTouchPointer = null;
let lastMobileTouch = -Infinity;
let mobileScatterTimer = 0;
let mobileScatterCleanupTimer = 0;
const mobileScatteredGlyphs = new Set();

function resetMobileScatter() {
  clearTimeout(mobileScatterTimer);
  mobileScatterTimer = 0;
  for (const glyph of mobileScatteredGlyphs) {
    glyph.style.transition = 'transform 240ms ease-out';
    glyph.style.transform = '';
  }
  const releasing = [...mobileScatteredGlyphs];
  mobileScatteredGlyphs.clear();
  clearTimeout(mobileScatterCleanupTimer);
  mobileScatterCleanupTimer = setTimeout(() => {
    for (const glyph of releasing) glyph.style.removeProperty('transition');
  }, 280);
}

function scatterMobileTouch(event) {
  if (event.pointerType !== 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  lastMobileTouch = performance.now();
  clearTimeout(mobileScatterTimer);
  clearTimeout(mobileScatterCleanupTimer);
  for (const glyph of mobileScatteredGlyphs) {
    glyph.style.removeProperty('transform');
    glyph.style.removeProperty('transition');
  }
  mobileScatteredGlyphs.clear();
  measureGlyphs();
  if (!glyphs.length) return;
  let centerX = event.clientX;
  let centerY = event.clientY;
  let shortest = Infinity;
  let closest = null;
  for (const glyph of glyphs) {
    const distance = Math.hypot(glyph.cx - centerX, glyph.cy - centerY);
    if (distance < shortest) { shortest = distance; closest = glyph; }
  }
  if (shortest > 65 && closest) {
    centerX = closest.cx;
    centerY = closest.cy;
  }
  for (const glyph of glyphs) {
    if (Math.hypot(glyph.cx - centerX, glyph.cy - centerY) > 65) continue;
    if (Math.random() > .88) continue;
    const angle = Math.random() * Math.PI * 2;
    const distance = 8 + Math.random() * 22;
    glyph.el.style.transition = 'none';
    glyph.el.style.transform = `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px)`;
    mobileScatteredGlyphs.add(glyph.el);
  }
  mobileScatterTimer = setTimeout(resetMobileScatter, 350);
}

asciiTrigger.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'touch') return;
  mobileTouchPointer = event.pointerId;
  lastMobileTouch = performance.now();
  scatterMobileTouch(event);
});
asciiTrigger.addEventListener('pointermove', event => {
  if (event.pointerType !== 'touch' || event.pointerId !== mobileTouchPointer) return;
  if (performance.now() - lastMobileTouch >= 80) scatterMobileTouch(event);
});
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  asciiTrigger.addEventListener(name, event => {
    if (event.pointerId === mobileTouchPointer) mobileTouchPointer = null;
  });
}

asciiTrigger.addEventListener('pointerenter', requestAsciiScatter);
asciiTrigger.addEventListener('pointermove', requestAsciiScatter);
asciiTrigger.addEventListener('pointerleave', () => {
  asciiHover = false;
  cursorPoint = null;
  resetScatter();
});
window.addEventListener('scroll', () => {
  resetScatter();
  if (asciiHover) requestAnimationFrame(measureGlyphs);
}, {passive:true});

asciiTrigger.addEventListener('click', event => {
  if (event.pointerType === 'touch' || window.matchMedia('(hover: none), (pointer: coarse)').matches) return;
  nextArt();
});
document.getElementById('page-home').addEventListener('click', event => {
  if (event.pointerType === 'touch' || window.matchMedia('(hover: none), (pointer: coarse)').matches) return;
  if (event.target.closest('#ascii-trigger, header, a, button')) return;
  nextArt();
});
window.addEventListener('resize',()=>{resetScatter();fitAsciiToScreen();});
document.addEventListener('keydown',event=>{
  const editing=event.target.closest?.('input,textarea,select,[contenteditable="true"]');
  if(editing||event.altKey||event.ctrlKey||event.metaKey)return;
  const artVisible=asciiTrigger.getBoundingClientRect().bottom>document.querySelector('header').offsetHeight;
  if(!artVisible)return;
  if(event.code==='Space'&&!event.repeat&&!event.shiftKey){
    if(document.activeElement!==document.body && document.activeElement!==asciiTrigger)return;
    if(!asciiHover && document.activeElement!==asciiTrigger && window.scrollY>window.innerHeight*.35)return;
    event.preventDefault();nextArt();
  }
});
nextArt();

window.setInterval(() => {
  if (document.hidden || !asciiTrigger) return;
  const rect = asciiTrigger.getBoundingClientRect();
  if (rect.bottom <= 0 || rect.top >= window.innerHeight) return;
  nextArt();
}, 1000);

