'use strict';
const $=s=>document.querySelector(s);
const canvas=$('#preview'), ctx=canvas.getContext('2d',{willReadFrequently:true}), W=1536,H=1024;
const cache=new Map(), state={exterior:{},kitchen:{}}, histories={exterior:[],kitchen:[]};
const palettePageSize=24, paletteFilters={family:'All',project:'All',style:'All',tone:'All',search:''};
let palettePage=0;
let template=templates.exterior, current=template.regions[0], display='design', split=50, highlighted=false, busy=false, mode='paint', sheen='Satin', opacity='semi';
const linLUT=Float32Array.from({length:256},(_,i)=>{const v=i/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});
const rgbLUT=Uint8ClampedArray.from({length:8193},(_,i)=>{const v=i/8192;return 255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055)});
const srgb=v=>rgbLUT[Math.round(Math.min(1,Math.max(0,v))*8192)];
const lum=(r,g,b)=>.2126*linLUT[r]+.7152*linLUT[g]+.0722*linLUT[b];
const lit=(base,shade,spec)=>{const v=shade<=1?base*shade:base*shade/(1+(shade-1)*base);return v+(1-v)*spec};
const rgb=hex=>Array.from(hex.match(/[0-9a-f]{2}/gi),s=>parseInt(s,16));
const validHex=value=>/^#[0-9A-F]{6}$/i.test(value);
const clone=x=>JSON.parse(JSON.stringify(x));
function element(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function button(text,cls,fn){const b=element('button',cls,text);b.type='button';b.onclick=fn;return b}
function cv(){const c=document.createElement('canvas');c.width=W;c.height=H;return c}
function fillPaths(c,paths){for(const p of paths)c.fill(new Path2D(p))}
function getMask(region){
 const maskCanvas=cv(),m=maskCanvas.getContext('2d',{willReadFrequently:true});
 m.fillStyle='white';fillPaths(m,region.paths);m.globalCompositeOperation='destination-out';fillPaths(m,region.holes);
 return m.getImageData(0,0,W,H).data;
}
async function loadTemplate(t){
 if(cache.has(t.id))return cache.get(t.id);
 const image=new Image(); image.src=t.image;await image.decode();
 if(image.naturalWidth!==W||image.naturalHeight!==H)throw Error('Unexpected template dimensions');
 const originalCanvas=cv(), originalContext=originalCanvas.getContext('2d',{willReadFrequently:true}); originalContext.drawImage(image,0,0);
 const source=originalContext.getImageData(0,0,W,H), masks=new Map(), used=new Uint8Array(W*H);
 // Regions don't intentionally overlap. Later-defined detail masks take priority.
 // Reserve protected geometry before assigning ownership. A hole in one region
 // can no longer expose a protected object to another region's color.
 const protectedPaths=getMask({paths:t.protected??[],holes:[]});
 const protectedMask=new Uint8Array(W*H);
 for(let i=0;i<used.length;i++){
  const idx=i*4,x=i%W,y=Math.floor(i/W),r=source.data[idx],g=source.data[idx+1],b=source.data[idx+2];
  let a=protectedPaths[idx+3];
  // Preserve foliage at the kitchen window, including where masks meet.
  if(t.id==='kitchen'&&x>=925&&x<=1125&&y>=470&&y<=580&&g>=r*.85&&b<r*.86&&lum(r,g,b)<.32)a=255;
  // Local color qualification at foreground foliage boundaries. Keep uncovered
  // neutral siding/trim and garage-door pixels editable instead of broad holes.
  if(t.id==='exterior'&&x>=105&&x<=285&&y>=620&&y<=660&&
   !(r-g>=4&&r-g<=17&&g-b>=3&&g-b<=17&&(y>=649||r<=205)))a=255;
  if(t.id==='exterior'&&x>=1055&&x<=1205&&y>=634&&y<=689&&
   !(r>=88&&r<=156&&Math.abs(r-g-9)<=6&&Math.abs(g-b-9)<=6))a=255;
  used[i]=a;protectedMask[i]=a;
 }
 const prepared=t.regions.map(region=>({region,raw:getMask(region)}));
 for(const {region,raw} of prepared.reverse()){
  const mask=new Uint8Array(W*H),hist=new Uint32Array(256);let total=0;
  for(let i=0;i<mask.length;i++){
   const idx=i*4;let a=Math.round(raw[idx+3]*(255-used[i])/255);
   if(a===0)continue;
   mask[i]=a;used[i]=Math.min(255,used[i]+a);
   if(a>200){const l=lum(source.data[idx],source.data[idx+1],source.data[idx+2]);hist[Math.min(255,Math.floor(l*255))]++;total++}
  }
  let median=0,acc=0;while(median<255&&(acc+=hist[median])<total*.5)median++;
  const ids=new Uint32Array(mask.reduce((sum,a)=>sum+(a>0),0));let j=0;
  for(let i=0;i<mask.length;i++)if(mask[i])ids[j++]=i;
  masks.set(region.id,{mask,ids,ref:Math.max(.025,median/255)});
 }
 const renderedCanvas=cv(),renderedCtx=renderedCanvas.getContext('2d');
 const activeCanvas=cv(),activeCtx=activeCanvas.getContext('2d');
 const entry={image,originalCanvas,source,masks,protectedMask,renderedCanvas,renderedCtx,activeCanvas,activeCtx};cache.set(t.id,entry);return entry;
}
// Mask-normalized low-frequency lighting for opaque paint on wood only.
 // Never sample outside the owned region (roof, glass, walls, hardware, etc.).
 // Transparent and solid stains retain the original luminance detail.
function paintedWoodLighting(data,m,region){
 if(m.paintLight)return m.paintLight;
 const ids=m.ids,s=data.source.data,mask=m.mask;
 let minX=W,minY=H,maxX=0,maxY=0;
 for(const p of ids){const x=p%W,y=Math.floor(p/W);minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y)}
 const w=maxX-minX+1,h=maxY-minY+1,stride=w+1;
 const weights=new Float64Array(stride*(h+1)),values=new Float64Array(weights.length);
 for(let y=0;y<h;y++){
  let rw=0,rv=0;
  for(let x=0;x<w;x++){
   const p=(y+minY)*W+x+minX,i=p*4,a=mask[p]/255;
   rw+=a;rv+=a*lum(s[i],s[i+1],s[i+2]);const q=(y+1)*stride+x+1;
   weights[q]=weights[q-stride]+rw;values[q]=values[q-stride]+rv;
  }
 }
 const sum=(a,x0,y0,x1,y1)=>a[y1*stride+x1]-a[y0*stride+x1]-a[y1*stride+x0]+a[y0*stride+x0];
 const result=new Float32Array(ids.length),radius=region.id==='door'?8:20,detail=region.id==='door'?.15:.01;
 for(let j=0;j<ids.length;j++){
  const p=ids[j],x=p%W-minX,y=Math.floor(p/W)-minY,i=p*4,L=lum(s[i],s[i+1],s[i+2]);
  const x0=Math.max(0,x-radius),y0=Math.max(0,y-radius),x1=Math.min(w,x+radius+1),y1=Math.min(h,y+radius+1);
  const total=sum(weights,x0,y0,x1,y1),average=total>0?sum(values,x0,y0,x1,y1)/total:L;
  result[j]=average*(1-detail)+L*detail;
 }
 m.paintLight=result;return result;
}
function renderSelection(data,t,selections,targetCtx){
 const out=new ImageData(new Uint8ClampedArray(data.source.data),W,H);
 for(const region of t.regions){
  const finish=selections[region.id];if(!finish||!validHex(finish.color))continue;
  const m=data.masks.get(region.id);const [red,green,blue]=rgb(finish.color).map(v=>linLUT[v]);
  const strength=finish.mode==='stain'?({transparent:.36,semi:.62,solid:1}[finish.opacity]??.62):1;
  const gloss=({Flat:0,Matte:.015,Eggshell:.035,Satin:.06,'Semi-gloss':.10,Gloss:.15}[finish.sheen]??.06);
  const d=out.data,s=data.source.data;
  const woodPaint=region.substrate==='Wood'&&finish.mode==='paint',light=woodPaint?paintedWoodLighting(data,m,region):null;
  for(let j=0;j<m.ids.length;j++){
   const p=m.ids[j],i=p*4,L=light?light[j]:lum(s[i],s[i+1],s[i+2]),ratio=Math.max(.055,Math.min(2.6,L/m.ref));
   // Paint on wood attenuates knots and grain but retains broad lighting.
   const shade=Math.pow(ratio,woodPaint?(region.id==='door'?.82:.68):.94);
   const spec=Math.max(0,Math.min(.25,(ratio-1.10)*gloss));
   const a=m.mask[p]/255*strength;
   // Blend in linear light, not a flat hue overlay. Sheen is an illustrative highlight cue.
   d[i]=srgb(linLUT[s[i]]*(1-a)+lit(red,shade,spec)*a);
   d[i+1]=srgb(linLUT[s[i+1]]*(1-a)+lit(green,shade,spec)*a);
   d[i+2]=srgb(linLUT[s[i+2]]*(1-a)+lit(blue,shade,spec)*a);
  }
 }
 targetCtx.putImageData(out,0,0);
}
function renderDesign(){const data=cache.get(template.id);if(data)renderSelection(data,template,state[template.id],data.renderedCtx)}
function draw(){
 const data=cache.get(template.id);if(!data)return;
 ctx.clearRect(0,0,W,H);
 ctx.drawImage(display==='original'?data.originalCanvas:data.renderedCanvas,0,0);
 if(display==='split'){
  const x=Math.round(split/100*W);if(x>0)ctx.drawImage(data.originalCanvas,0,0,x,H,0,0,x,H);
 }
 if(highlighted&&display!=='original'){
  const m=data.masks.get(current.id);const overlay=new ImageData(W,H);
  // Thin neutral contrast outline instead of tinting the selected finish.
  for(const p of m.ids){
   if(m.mask[p]<128)continue;const x=p%W,y=Math.floor(p/W),i=p*4;
   const edge=x<2||x>=W-2||y<2||y>=H-2||m.mask[p-2]<128||m.mask[p+2]<128||m.mask[p-2*W]<128||m.mask[p+2*W]<128;
   if(!edge)continue;
   const immediate=x===0||x===W-1||y===0||y===H-1||m.mask[p-1]<128||m.mask[p+1]<128||m.mask[p-W]<128||m.mask[p+W]<128;
   const v=immediate?35:255;overlay.data[i]=v;overlay.data[i+1]=v;overlay.data[i+2]=v;overlay.data[i+3]=225;
  }
  data.activeCtx.putImageData(overlay,0,0);if(display==='split'){const x=Math.round(split/100*W);if(x<W)ctx.drawImage(data.activeCanvas,x,0,W-x,H,x,0,W-x,H)}else ctx.drawImage(data.activeCanvas,0,0);
 }
 $('#split-marker').hidden=display!=='split';$('#split-marker').style.left=split+'%';$('#split-control').hidden=display!=='split';
}
function setDisplay(value){
 display=value;for(const b of document.querySelectorAll('[data-view]')){b.classList.toggle('active',b.dataset.view===value);b.setAttribute('aria-pressed',String(b.dataset.view===value))}draw();
}
function revealEdit(){setDisplay(display==='original'?'design':display)}
function snapshot(){histories[template.id].push(clone(state[template.id]));if(histories[template.id].length>40)histories[template.id].shift();if(typeof markProjectDirty==='function')markProjectDirty()}
function defaultMode(region){return region.substrate==='Wood'?'stain':'paint'}
function defaultSheen(region){if(region.id==='ceiling')return 'Flat';if(region.id==='walls')return 'Eggshell';return 'Satin'}
function syncControls(){
 const v=state[template.id][current.id];
 mode=v?.mode??defaultMode(current);sheen=v?.sheen??defaultSheen(current);opacity=v?.opacity??'semi';
 $('#surface-title').textContent=current.name;$('#surface-description').textContent=current.substrate==='Wood'?'Wood surface':'Painted surface';
 $('#mode-wrap').hidden=current.substrate!=='Wood';$('#opacity-wrap').hidden=mode!=='stain';$('#opacity').value=opacity;
 for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
 const color=v?.color??(mode==='stain'?'#94623C':'#82917C');$('#custom-color').value=color;$('#custom-hex').value=color.toUpperCase();$('#color-error').textContent='';
 $('#color-name').textContent=v?`${v.name} · ${v.color.toUpperCase()}`:'Original finish';
 $('#clear-surface').disabled=!v;$('#palette-title').textContent=mode==='stain'?'Wood stain colors':'Paint colors';
 renderPalette();renderSheenSamples();renderSurfaces();renderSummary();draw();
}
function selectSurface(id){const r=template.regions.find(r=>r.id===id);if(!r)return;current=r;syncControls()}
function assign(color,name){
 if(busy||!validHex(color))return;snapshot();
 state[template.id][current.id]={color:color.toUpperCase(),name,mode,sheen,opacity};renderDesign();revealEdit();syncControls();
}
function changeFinish(){
 const value=state[template.id][current.id];if(!value)return;snapshot();state[template.id][current.id]={...value,mode,sheen,opacity};renderDesign();revealEdit();syncControls();
}
function filteredColors(){
 const q=paletteFilters.search.trim().toLowerCase();
 return colorCatalog.filter(c=>(paletteFilters.family==='All'||c.family===paletteFilters.family)
 &&(paletteFilters.project==='All'||c.projects.includes(paletteFilters.project))
 &&(paletteFilters.style==='All'||c.styles.includes(paletteFilters.style))
 &&(paletteFilters.tone==='All'||c.tones.includes(paletteFilters.tone))
 &&(!q||c.name.toLowerCase().includes(q)||c.hex.toLowerCase().includes(q)));
}
function resetPaletteFilters(){
 for(const [key] of [['family'],['project'],['style'],['tone']]){paletteFilters[key]='All';$('#filter-'+key).value='All'}
 paletteFilters.search='';$('#color-search').value='';palettePage=0;renderPalette();
}
function setupPaletteFilters(){
 for(const [key,values] of [['family',colorFamilies],['project',projectFilters],['style',styleFilters],['tone',toneFilters]]){
  const select=$('#filter-'+key);select.replaceChildren();
  for(const value of ['All',...values]){const opt=element('option','',value);opt.value=value;select.append(opt)}
  select.value='All';select.onchange=()=>{paletteFilters[key]=select.value;palettePage=0;renderPalette()};
 }
 $('#color-search').oninput=()=>{paletteFilters.search=$('#color-search').value;palettePage=0;renderPalette()};
 $('#clear-filters').onclick=resetPaletteFilters;
 $('#palette-prev').onclick=()=>{palettePage=Math.max(0,palettePage-1);renderPalette()};
 $('#palette-next').onclick=()=>{palettePage++;renderPalette()};
}
function renderPalette(){
 const target=$('#palette');target.replaceChildren();
 const chosen=state[template.id][current.id],stain=mode==='stain';
 $('#color-discovery').hidden=stain;$('#palette-navigation').hidden=stain;
 const matches=stain?stainColors.map(([name,hex])=>({name,hex})):filteredColors();
 const pages=Math.max(1,Math.ceil(matches.length/palettePageSize));palettePage=Math.min(palettePage,pages-1);
 const begin=stain?0:palettePage*palettePageSize;
 const visible=stain?matches:matches.slice(begin,begin+palettePageSize);
 for(const {name,hex:color} of visible){
  const b=button('', 'swatch',()=>assign(color,name));b.style.backgroundColor=color;b.title=name+' '+color;b.setAttribute('aria-label',name+' '+color);b.setAttribute('aria-pressed',String(chosen?.color===color&&chosen?.mode===mode));target.append(b)
 }
 if(!stain){
  if(!matches.length)target.append(element('p','palette-empty','No matching colors. Try clearing a filter.'));
  $('#palette-results').textContent=matches.length?String(begin+1)+'–'+String(begin+visible.length)+' of '+matches.length:'0 colors';
  $('#palette-prev').disabled=palettePage===0;$('#palette-next').disabled=palettePage>=pages-1;
 }
}
// Illustrative comparison under the same notional light, not measured gloss data.
const sheenLevels=[['Flat',0,50],['Matte',.08,46],['Eggshell',.16,40],
 ['Satin',.27,31],['Semi-gloss',.45,22],['Gloss',.68,13]];
function renderSheenSamples(){
 const target=$('#sheen-samples');target.replaceChildren();
 const value=state[template.id][current.id],source=cache.get(template.id)?.source.data;
 const [x,y]=current.sample,index=(y*W+x)*4;
 const color=value?.color??(source?'#'+Array.from(source.slice(index,index+3),v=>v.toString(16).padStart(2,'0')).join('').toUpperCase():'#82917C');
 for(const [name,shine,width] of sheenLevels){
  const b=button('','sheen-option',()=>{if(sheen===name)return;sheen=name;if(state[template.id][current.id])changeFinish();else renderSheenSamples()});
  b.dataset.sheen=name;b.setAttribute('aria-pressed',String(sheen===name));b.setAttribute('aria-label',name+' sheen');
  const sample=element('span','sheen-sample');sample.style.backgroundColor=color;
  if(shine>0)sample.style.backgroundImage=`linear-gradient(115deg, transparent ${50-width/2}%, rgba(255,255,255,${shine}) 50%, transparent ${50+width/2}%)`;
  b.append(sample,element('span','sheen-label',name));target.append(b);
 }
}
function renderSurfaces(){
 const target=$('#surface-list');target.replaceChildren();
 for(const r of template.regions){const b=button('', 'surface-button',()=>selectSurface(r.id));b.setAttribute('aria-pressed',String(current.id===r.id));b.dataset.surface=r.id;const dot=element('span','dot');const v=state[template.id][r.id];if(v)dot.style.background=v.color;b.append(dot,element('span','name',r.name));target.append(b)}
}
function renderSummary(){
 const entries=Object.entries(state[template.id]),list=$('#summary-list');list.replaceChildren();
 $('#selected-count').textContent=entries.length+' / '+template.regions.length;$('#undo').disabled=!histories[template.id].length;$('#reset').disabled=!entries.length;
 if(!entries.length)list.append(element('p','summary-empty','No changes yet. Select colors to build a design.'));
 for(const r of template.regions){
  const v=state[template.id][r.id];if(!v)continue;
  const row=element('div','summary-item');const dot=element('span','dot');dot.style.background=v.color;const text=element('div');text.append(element('p','',r.name),element('small','',v.name+' · '+v.sheen+(v.mode==='stain'?' · '+v.opacity:'')));row.append(dot,text);list.append(row);
 }
}
function renderPresets(){
 const target=$('#preset-list');target.replaceChildren();
 for(const p of template.presets){const b=button('', 'preset',()=>{
  if(busy)return;snapshot();const next={};for(const [id,color] of Object.entries(p.values)){const r=template.regions.find(x=>x.id===id);const isWood=r.substrate==='Wood';const coating=isWood?'stain':'paint';next[id]={color,name:([...paintColors,...stainColors].find(v=>v[1]===color)?.[0]??'Custom combination'),mode:coating,sheen:defaultSheen(r),opacity:'semi'}}
  state[template.id]=next;renderDesign();revealEdit();syncControls()
 });const dots=element('div','preset-colors');for(const c of Object.values(p.values).slice(0,5)){const dot=element('i');dot.style.background=c;dots.append(dot)}b.append(dots,element('span','',p.name));target.append(b)}
}
function renderTemplates(){
 const target=$('#templates');target.replaceChildren();for(const t of Object.values(templates)){
  const b=button('','template',()=>switchTemplate(t.id));b.dataset.template=t.id;b.setAttribute('aria-pressed',String(t.id===template.id));const img=element('img');img.src=t.image;img.alt='';const text=element('span');text.append(element('strong','',t.name));b.append(img,text);target.append(b)
 }
}
async function switchTemplate(id){
 if(busy)return;
 template=templates[id];current=template.regions[0];busy=true;$('#loading').textContent='Loading local template…';$('#loading').hidden=false;
 $('#template-title').textContent=template.name;$('#template-subtitle').textContent=template.subtitle;renderTemplates();
 try{await loadTemplate(template);renderDesign();setDisplay('design');renderPresets();syncControls();$('#loading').hidden=true}
 catch(err){$('#loading').textContent='Template could not load. Reopen the standalone file.';console.error(err)}
 finally{busy=false}
}
canvas.addEventListener('click',ev=>{
 const data=cache.get(template.id);if(!data||busy)return;const b=canvas.getBoundingClientRect(),x=Math.floor((ev.clientX-b.left)/b.width*W),y=Math.floor((ev.clientY-b.top)/b.height*H);if(x<0||x>=W||y<0||y>=H)return;
 for(const r of [...template.regions].reverse())if(data.masks.get(r.id).mask[y*W+x]>90){selectSurface(r.id);break}
});
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>setDisplay(b.dataset.view)));
document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{
 if(current.substrate!=='Wood'||b.dataset.mode===mode)return;mode=b.dataset.mode;
 if(state[template.id][current.id])changeFinish();else{$('#opacity-wrap').hidden=mode!=='stain';for(const x of document.querySelectorAll('[data-mode]'))x.setAttribute('aria-pressed',String(x.dataset.mode===mode));$('#palette-title').textContent=mode==='stain'?'Wood stain colors':'Paint colors';renderPalette();renderSheenSamples()}
}));
$('#fit-view').onclick=()=>{const b=$('#fit-view'),active=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(active));$('#photo-wrap').classList.toggle('fit',active)};
$('#split').oninput=e=>{split=Number(e.target.value);draw()};$('#highlight').onchange=e=>{highlighted=e.target.checked;draw()};
$('#opacity').onchange=e=>{opacity=e.target.value;changeFinish()};
$('#custom-color').oninput=e=>{$('#custom-hex').value=e.target.value.toUpperCase();$('#color-error').textContent=''};
$('#custom-hex').oninput=e=>{if(validHex(e.target.value))$('#custom-color').value=e.target.value};
$('#apply-custom').onclick=()=>{const v=$('#custom-hex').value.trim();if(validHex(v))assign(v,'Custom');else $('#color-error').textContent='Enter a six-digit hex color, for example #82917C.'};
$('#clear-surface').onclick=()=>{if(state[template.id][current.id]){snapshot();delete state[template.id][current.id];renderDesign();syncControls()}};
$('#undo').onclick=()=>{if(histories[template.id].length){state[template.id]=histories[template.id].pop();if(typeof markProjectDirty==='function')markProjectDirty();renderDesign();syncControls()}};
$('#reset').onclick=()=>{if(Object.keys(state[template.id]).length){snapshot();state[template.id]={};renderDesign();setDisplay('design');syncControls()}};
$('#save-image').onclick=()=>{
 const data=cache.get(template.id);if(!data)return;
 data.renderedCanvas.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=element('a');a.href=url;a.download='BOP-Studio-'+template.id+'-design.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)},'image/png');
};
// Mobile first impression: move the real photo and split control before the
// surface/preset controls. Moving existing nodes preserves their state and
// keeps visual, keyboard and screen-reader reading order aligned.
function orderVisualForViewport(mobile){
 const visual=$('.visual'),before=mobile?$('.surface-panel'):$('.visual-foot');
 visual.insertBefore($('#photo-wrap'),before);
 visual.insertBefore($('#split-control'),before);
}
if(typeof window!=='undefined'&&typeof window.matchMedia==='function'){
 const phoneViewport=window.matchMedia('screen and (max-width: 760px)');
 const syncPhotoOrder=()=>orderVisualForViewport(phoneViewport.matches);
 syncPhotoOrder();
 if(typeof phoneViewport.addEventListener==='function')phoneViewport.addEventListener('change',syncPhotoOrder);
 else if(typeof phoneViewport.addListener==='function')phoneViewport.addListener(syncPhotoOrder);
}
setupPaletteFilters();
switchTemplate('exterior');
