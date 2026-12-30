/* Offline engine test using the already-installed N-API Canvas implementation.
   DOM shim is deliberately minimal; this is NOT a real browser layout or interaction test. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const os=require('node:os');
const {createCanvas,Path2D,ImageData,Image}=require('@napi-rs/canvas');
process.chdir(__dirname);
class E{
 constructor(tag='div'){this.tagName=tag;this.hidden=false;this.style={};this.dataset={};this.children=[];this.value='';this.textContent='';this.disabled=false;this.attributes={};this.classList={toggle(){}};}
 setAttribute(k,v){this.attributes[k]=v}
 getAttribute(k){return this.attributes[k]}
 replaceChildren(){this.children=[]}
 append(...items){this.children.push(...items)}
 insertBefore(item,before){const old=this.children.indexOf(item);if(old>=0)this.children.splice(old,1);const i=this.children.indexOf(before);if(i<0)throw Error('Reference not found');this.children.splice(i,0,item)}
 addEventListener(){}
 focus(){}
 click(){this.onclick?.()}
}
const preview=createCanvas(1536,1024);preview.addEventListener=()=>{};
const elems=new Map([['#preview',preview]]);
const document={querySelector(s){if(!elems.has(s))elems.set(s,new E());return elems.get(s)},querySelectorAll(){return[]},createElement(tag){return tag==='canvas'?createCanvas(1,1):new E(tag)}};
const context=vm.createContext({console,document,Image,Path2D,ImageData,Uint8Array,Uint8ClampedArray,Uint32Array,Float32Array,Map,JSON,Math,Array,Object,String,Number,Promise,setTimeout,URL});
vm.runInContext(fs.readFileSync('templates.js','utf8'),context);
vm.runInContext(fs.readFileSync('studio.js','utf8'),context);
vm.runInContext(fs.readFileSync('planning.js','utf8'),context);
const evalCode=c=>vm.runInContext(c,context);
const wait=async()=>{for(let i=0;i<1000;i++){if(!evalCode('busy'))return;await new Promise(r=>setTimeout(r,20))}throw Error('Template timed out')};
const pixel=(x,y)=>Array.from(preview.getContext('2d').getImageData(x,y,1,1).data);
const sampleMasks=()=>evalCode('template.regions.map(r=>[r.id,...r.sample,cache.get(template.id).masks.get(r.id).mask[r.sample[1]*W+r.sample[0]]])');
const logSamples=()=>{const s=sampleMasks();console.log(JSON.stringify(s));assert.ok(s.every(v=>v[3]>100))};
const verifyProtected=()=>evalCode(`(()=>{
 const data=cache.get(template.id),source=data.source.data,design=data.renderedCtx.getImageData(0,0,W,H).data;
 let count=0,changed=0;
 for(let p=0;p<data.protectedMask.length;p++)if(data.protectedMask[p]===255){
  count++;const i=p*4;for(let j=0;j<4;j++)if(design[i+j]!==source[i+j]){changed++;break}
 }
 return {count,changed};
})()`);
const checkProtected=()=>{const r=verifyProtected();assert.equal(r.changed,0);assert.ok(r.count>0);console.log('Protected pixels unchanged:',r.count)};
(async()=>{
 await wait();assert.equal(elems.get('#loading').hidden,true);logSamples();
 // P0.2.2: responsive node moves preserve identity and exact desktop ordering.
 const visual=document.querySelector('.visual'),heading=document.querySelector('.visual-heading'),surfaces=document.querySelector('.surface-panel'),presets=document.querySelector('.presets'),photo=document.querySelector('#photo-wrap'),splitControl=document.querySelector('#split-control'),foot=document.querySelector('.visual-foot');
 const originalOrder=[heading,surfaces,presets,photo,splitControl,foot];visual.append(...originalOrder);
 evalCode('orderVisualForViewport(true)');assert.deepEqual(visual.children,[heading,photo,splitControl,surfaces,presets,foot]);
 evalCode('orderVisualForViewport(true)');assert.equal(visual.children.length,6);
 evalCode('orderVisualForViewport(false)');assert.deepEqual(visual.children,originalOrder);
 console.log('PASS: phone photograph and split slider first, desktop node ordering restored without duplicates.');

 // Discovery: every family, project, style and tone has at least one result.
 assert.equal(evalCode('colorCatalog.length'),120);
 assert.equal(evalCode('new Set(colorCatalog.map(c=>c.hex)).size'),120);
 assert.equal(evalCode('new Set(colorCatalog.map(c=>c.name)).size'),120);
 assert.equal(elems.get('#palette').children.length,24);
 for(const [key,values] of [['family','colorFamilies'],['project','projectFilters'],['style','styleFilters'],['tone','toneFilters']]){
  for(const v of evalCode(values)){
   evalCode('resetPaletteFilters()');const select=elems.get('#filter-'+key);
   select.value=v;select.onchange();
   assert.ok(evalCode('filteredColors().length')>0,key+' '+v);
  }
 }
 evalCode('resetPaletteFilters()');
 for(const [key,v] of [['family','Blue'],['style','Coastal'],['tone','Soft']]){
  const select=elems.get('#filter-'+key);select.value=v;select.onchange();
 }
 assert.ok(evalCode('filteredColors().length')>0);
 assert.ok(evalCode("filteredColors().every(c=>c.family==='Blue'&&c.styles.includes('Coastal')&&c.tones.includes('Soft'))"));
 const search=elems.get('#color-search');search.value='no-match';search.oninput();
 assert.equal(evalCode('filteredColors().length'),0);assert.equal(elems.get('#palette-next').disabled,true);
 evalCode('resetPaletteFilters()');elems.get('#palette-next').onclick();assert.equal(evalCode('palettePage'),1);assert.match(elems.get('#palette-results').textContent,/25–48 of 120/);
 search.value='#364E60';search.oninput();assert.equal(evalCode('filteredColors().length'),1);assert.equal(elems.get('#palette').children[0].attributes['aria-label'],'Midnight Blue #364E60');
 evalCode('resetPaletteFilters()');
 console.log('PASS: 120 unique illustrative colors; all filter options populated, intersection, search by HEX, empty state, paging and clear.');

 assert.equal(elems.get('#sheen-samples').children.length,6);
 const fit=elems.get('#fit-view');fit.setAttribute('aria-pressed','true');fit.onclick();assert.equal(fit.getAttribute('aria-pressed'),'false');fit.onclick();assert.equal(fit.getAttribute('aria-pressed'),'true');
 const flat=elems.get('#sheen-samples').children[0],gloss=elems.get('#sheen-samples').children[5];
 assert.equal(flat.children[0].style.backgroundImage,undefined);
 assert.ok(gloss.children[0].style.backgroundImage.includes('0.68'));
 gloss.onclick();assert.equal(evalCode('sheen'),'Gloss');
 const original=pixel(164,568),outside=pixel(1270,130);
 evalCode("assign('#82917C','Coastal Sage')");assert.notDeepEqual(pixel(164,568),original);assert.deepEqual(pixel(1270,130),outside);
 assert.equal(evalCode('state.exterior.body.sheen'),'Gloss');
 const glossPixel=pixel(164,568);
 elems.get('#sheen-samples').children[0].onclick();
 assert.equal(evalCode('state.exterior.body.sheen'),'Flat');
 assert.notDeepEqual(pixel(164,568),glossPixel);
 elems.get('#undo').onclick();assert.equal(evalCode('state.exterior.body.sheen'),'Gloss');
 evalCode("setDisplay('original')");assert.deepEqual(pixel(164,568),original);
 evalCode("setDisplay('split')");assert.deepEqual(pixel(164,568),original);
 evalCode("assign('#523C32','Espresso')");assert.equal(evalCode('display'),'split');assert.deepEqual(pixel(164,568),original);
 elems.get('#undo').onclick();assert.equal(evalCode('display'),'split');
 evalCode("setDisplay('design')");assert.notDeepEqual(pixel(164,568),original);
 elems.get('#undo').onclick();assert.deepEqual(pixel(164,568),original);
 elems.get('#preset-list').children[0].onclick();checkProtected();fs.writeFileSync(path.join(os.tmpdir(),'studio-p02-exterior-design.png'),preview.toBuffer('image/png'));
 evalCode("selectSurface('timber');assign('#684832','Walnut')");const beam=pixel(490,518);evalCode("opacity='solid';changeFinish()");assert.notDeepEqual(pixel(490,518),beam);
 // Coating changes preserve other surfaces and suppress paint-only grain detail.
 const texture=()=>evalCode(`(()=>{
  const d=cache.get(template.id),m=d.masks.get(current.id),p=d.renderedCtx.getImageData(0,0,W,H).data;
  let energy=0,n=0;
  for(const i of m.ids){if(m.mask[i]!==255||m.mask[i+1]!==255||m.mask[i+W]!==255)continue;
   const a=i*4;for(const j of [i+1,i+W]){const b=j*4;energy+=Math.abs(p[a]-p[b])+Math.abs(p[a+1]-p[b+1])+Math.abs(p[a+2]-p[b+2]);n+=3}
  }return energy/n;
 })()`);
 assert.equal(elems.get('#color-discovery').hidden,true);assert.equal(elems.get('#palette').children.length,8);
 const stainDetail=texture(),stainImage=preview.toBuffer('image/png'),siding=pixel(164,568);
 evalCode("mode='paint';changeFinish()");assert.equal(elems.get('#color-discovery').hidden,false);assert.equal(elems.get('#opacity-wrap').hidden,true);
 const paintDetail=texture();assert.ok(paintDetail<stainDetail*.55,'Wood texture should be attenuated on opaque paint');
 assert.deepEqual(pixel(164,568),siding);checkProtected();fs.writeFileSync(path.join(os.tmpdir(),'bop-painted-timber.png'),preview.toBuffer('image/png'));
 fs.writeFileSync(path.join(os.tmpdir(),'bop-stained-timber.png'),stainImage);
 elems.get('#undo').onclick();assert.equal(evalCode('state.exterior.timber.mode'),'stain');
 console.log('PASS: paint-only wood smoothing; stain detail '+stainDetail.toFixed(2)+', paint detail '+paintDetail.toFixed(2)+'; other surfaces unchanged, undo restores stain.');

 evalCode("switchTemplate('kitchen')");await wait();assert.equal(elems.get('#loading').hidden,true);logSamples();
 // Reproduce the reported defect: wall paint must not recolor cabinet hardware.
 const knobs=evalCode('[...kitchenKnobs,...kitchenPulls]').map(p=>[p[0],p[1],pixel(...p)]);
 const cabinet=pixel(430,370),wall=pixel(732,272);
 evalCode("selectSurface('walls');assign('#3F5148','Deep Forest')");
 assert.notDeepEqual(pixel(732,272),wall);
 assert.deepEqual(pixel(430,370),cabinet);
 for(const [x,y,original] of knobs){
  assert.deepEqual(pixel(x,y),original);
  assert.equal(evalCode(`Array.from(cache.get('kitchen').masks.values()).reduce((v,m)=>v+m.mask[${y}*W+${x}],0)`),0);
 }
 checkProtected();
 fs.writeFileSync(path.join(os.tmpdir(),'studio-p02-kitchen-wall.png'),preview.toBuffer('image/png'));
 elems.get('#clear-surface').onclick();
 const island=pixel(802,826),floor=pixel(1400,985);evalCode("selectSurface('island');assign('#364E60','Midnight Blue')");assert.notDeepEqual(pixel(802,826),island);assert.deepEqual(pixel(1400,985),floor);
 elems.get('#custom-hex').value='bad';elems.get('#apply-custom').onclick();assert.match(elems.get('#color-error').textContent,/six-digit/);
 elems.get('#custom-hex').value='#AB8965';elems.get('#apply-custom').onclick();assert.match(elems.get('#color-name').textContent,/#AB8965/);
 elems.get('#preset-list').children[1].onclick();checkProtected();fs.writeFileSync(path.join(os.tmpdir(),'studio-p02-kitchen-design.png'),preview.toBuffer('image/png'));
 evalCode("switchTemplate('exterior')");await wait();assert.equal(Object.keys(evalCode('state.exterior')).length,6);elems.get('#reset').onclick();assert.deepEqual(pixel(164,568),original);
 // P0.2: saved designs are snapshots; two alternative renders do not mutate the working design.
 evalCode("selectSurface('body');assign('#82917C','Coastal Sage');saveNamedDesign('Sage exterior')");
 evalCode("assign('#523C32','Espresso');saveNamedDesign('Espresso exterior')");
 assert.equal(evalCode('project.options[0].selections.body.color'),'#82917C');assert.equal(evalCode('project.options[1].selections.body.color'),'#523C32');
 const thumbs=await evalCode('Promise.all(project.options.map(optionPreview))');assert.equal(thumbs.length,2);assert.ok(thumbs.every(x=>x.startsWith('data:image/')));assert.notEqual(thumbs[0],thumbs[1]);
 assert.throws(()=>evalCode("saveNamedDesign('sage exterior')"),/different name/);
 // Outline changes boundary pixels only; interior color and actual saved render stay unchanged.
 const center=pixel(164,568);evalCode('highlighted=true;draw()');assert.deepEqual(pixel(164,568),center);evalCode('highlighted=false;draw()');
 evalCode("selectPlanDesign(project.options[0].id)");
 assert.equal(evalCode("planEntries()[0].rows[0].selection.color"),'#82917C');
 evalCode("updateSample(planEntries()[0].rows[0].key,'status','Sample prepared');updateSample(planEntries()[0].rows[0].key,'reference','Benjamin Moore — confirm product and code');updateSample(planEntries()[0].rows[0].key,'location','North-facing siding')");
 assert.equal(evalCode('planEntries()[0].rows[0].details.status'),'Sample prepared');
 // Seasonal and service-specific request information is represented in the review draft.
 evalCode("project.consult.services=['Exterior painting','Interior painting'];project.consult.answers.exteriorAreas='Whole exterior';setConsultField('flexible',true);setConsultField('incentives',true);setConsultField('timeframe','Winter / rainy season');setConsultField('notice','One week');setConsultField('relationship','Returning customer')");
 assert.match(evalCode('consultationText()'),/Winter \/ rainy season/);assert.match(evalCode('consultationText()'),/Whole exterior/);assert.match(evalCode('consultationText()'),/Returning customer/);assert.match(evalCode('consultationText()'),/North-facing siding/);
 const json=evalCode('serializeProject()');const checked=evalCode('validateProject(JSON.parse(serializeProject()))');assert.equal(checked.options.length,2);assert.equal(checked.consult.answers.exteriorAreas,'Whole exterior');
 assert.throws(()=>evalCode("validateProject({...JSON.parse(serializeProject()),version:99})"),/Unsupported/);
 assert.throws(()=>evalCode("(()=>{const p=JSON.parse(serializeProject());p.working.exterior.body.color='javascript:bad';return validateProject(p)})()"),/Invalid color/);
 assert.throws(()=>evalCode("(()=>{const p=JSON.parse(serializeProject());p.working.exterior.unknown={};return validateProject(p)})()"),/Unknown/);
 assert.throws(()=>evalCode("(()=>{const p=JSON.parse(serializeProject());p.planSources.kitchen=p.options[0].id;return validateProject(p)})()"),/Invalid sample plan/);
 evalCode("(()=>{const p=validateProject(JSON.parse(serializeProject()));project.title='Changed';restoreValidatedProject(p)})()");
 assert.equal(evalCode('serializeProject()'),json);
 assert.equal(evalCode('projectDirty'),false);
 assert.equal(evalCode('planEntries()[0].rows[0].details.reference'),'Benjamin Moore — confirm product and code');
 evalCode("removeNamedDesign(project.options[0].id)");
 assert.equal(evalCode('project.planSources.exterior'),'working');
 assert.ok(evalCode('project.options.length===1'));
 console.log('PASS: independent named alternatives, non-tinting outline interior, design-specific sample plan, seasonal draft, service detail, local JSON round-trip, rejection of malformed files and invalid selections, removal fallback.');
 console.log('PASS: 13 mask samples, exact protected-pixel preservation, 25 hardware reference points, targeted wall recolor and adjacent cabinet isolation, color and sheen comparison controls, fit toggle, preserved split while editing, original/split, undo, stain opacity, custom validation, presets, per-template state, reset.');
})().catch(e=>{console.error(e);process.exitCode=1})
