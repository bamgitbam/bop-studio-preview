'use strict';
/* P0.2 planning state. All project data stays in memory until explicit local export.
   No customer submission, external services or persistent browser storage. */
const serviceCatalog=['Exterior painting','Interior painting','Cabinet refinishing','Deck and wood staining','Doors and trim','Other or professional guidance'];
const serviceQuestions={
 'Exterior painting':{id:'exteriorAreas',label:'Exterior surfaces',values:['Whole exterior','Siding / stucco','Fascia / trim','Doors / garage door','Repairs / maintenance','Need guidance']},
 'Interior painting':{id:'interiorAreas',label:'Interior project size',values:['One room','Several rooms','Whole interior','Walls / ceilings / trim','Need guidance']},
 'Cabinet refinishing':{id:'cabinetAreas',label:'Cabinet location',values:['Kitchen','Bathroom','Built-ins','Multiple areas','Need guidance']},
 'Deck and wood staining':{id:'woodAreas',label:'Wood surface',values:['Deck / railing','Fence','Siding','Beams / pergola','Doors','Multiple areas','Need guidance']},
 'Doors and trim':{id:'trimAreas',label:'Doors and trim',values:['Interior doors','Exterior doors','Baseboards / crown','Multiple areas','Need guidance']}
};
const consultEnums={
 stage:['Exploring options','Comparing colors and finishes','Ready for an estimate','Ready to schedule'],
 condition:['Not sure — need guidance','Existing coating in good condition','Peeling, cracking or weathering','New or unfinished surface','Mixed conditions'],
 timeframe:['Flexible — discuss availability','As soon as possible','Winter / rainy season','Spring','Summer','Fall','Specific timeframe'],
 notice:['24 hours','2–3 days','One week'],
 relationship:['Not specified','New customer','Returning customer'],
 contact:['Discuss during consultation','Email','Phone','On-site consultation']
};
const consultLengths={scope:1000,specific:120,name:80,city:80,email:120,phone:40};
const sampleStatuses=['Needs sample','Discuss with contractor','Sample prepared','Sample reviewed','No sample requested'];
const freshConsult=()=>({services:[],answers:{},stage:consultEnums.stage[0],condition:consultEnums.condition[0],scope:'',timeframe:consultEnums.timeframe[0],specific:'',flexible:false,notice:'2–3 days',relationship:consultEnums.relationship[0],incentives:false,name:'',city:'',email:'',phone:'',contact:consultEnums.contact[0]});
let project={title:'My project',options:[],planSources:{exterior:'working',kitchen:'working'},sampleDetails:{},consult:freshConsult()};
let projectDirty=false, activePage='studio', consultStep=0, comparePair=['',''], optionPreviews=new Map(), previewQueue=Promise.resolve(), designCounter=0;
const templateIds=Object.keys(templates);
const isObj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const boundedText=(v,max,fallback='')=>typeof v==='string'?v.slice(0,max):fallback;
const labelText=(v)=>v?.trim()||'Not specified';
function setProjectMessage(msg,isError=false){const e=$('#project-message');e.hidden=!msg;e.textContent=msg;e.classList.toggle('is-error',isError)}
function updateProjectStatus(){ $('#project-status').textContent=projectDirty?'Unsaved changes':'Export to keep your project';$('#design-count').textContent=String(project.options.length) }
function markProjectDirty(){projectDirty=true;updateProjectStatus()}
function findOption(id){return project.options.find(x=>x.id===id)}
function nextDesignId(){do{designCounter=designCounter>=999999?1:designCounter+1}while(findOption('D'+designCounter));return 'D'+designCounter}
function showPage(name){
 if(!['studio','designs','samples','consultation'].includes(name))return;
 activePage=name;
 for(const id of ['studio','designs','samples','consultation'])$('#page-'+id).hidden=id!==name;
 for(const b of document.querySelectorAll('.project-nav [data-page]'))b.setAttribute('aria-current',b.dataset.page===name?'page':'false');
 if(name==='designs')renderOptions();
 if(name==='samples')renderSamplePlan();
 if(name==='consultation')renderConsult();
 if(typeof window!=='undefined')window.scrollTo({top:0,behavior:'auto'});
}
function optionPreview(o){
 if(optionPreviews.has(o.id))return optionPreviews.get(o.id);
 const task=previewQueue.then(async()=>{const t=templates[o.templateId],data=await loadTemplate(t),c=cv();renderSelection(data,t,o.selections,c.getContext('2d'));return c.toDataURL('image/webp',.83)});previewQueue=task.catch(()=>{});
 optionPreviews.set(o.id,task);task.catch(()=>{if(optionPreviews.get(o.id)===task)optionPreviews.delete(o.id)});return task;
}
function addPreview(host,o){
 host.replaceChildren();const img=element('img');img.alt=o.name+' — '+templates[o.templateId].name;host.append(img);
 optionPreview(o).then(src=>{img.src=src}).catch(()=>{host.replaceChildren(element('p','muted','Preview unavailable. Load the design in the visualizer.'))});
}
function saveNamedDesign(name){
 const label=boundedText(name,64).trim();
 if(busy)throw Error('Wait for the template to finish loading.');
 if(!label)throw Error('Enter a design name.');
 if(!Object.keys(state[template.id]).length)throw Error('Apply at least one color or finish before saving an alternative.');
 if(project.options.length>=12)throw Error('This prototype supports 12 alternatives per project. Remove an unused design first.');
 if(project.options.some(o=>o.name.toLowerCase()===label.toLowerCase()))throw Error('Use a different name for this design.');
 const option={id:nextDesignId(),name:label,templateId:template.id,selections:clone(state[template.id])};
 project.options.push(option);
 // Immutable saved design: subsequent edits operate on separate working copies.
 comparePair=[comparePair[0]||option.id,comparePair[1]|| (comparePair[0]&&comparePair[0]!==option.id?option.id:'')];
 markProjectDirty();return option;
}
async function loadNamedDesign(id){
 const option=findOption(id);if(!option||busy)return false;
 const t=option.templateId;
 histories[t].push(clone(state[t]));if(histories[t].length>40)histories[t].shift();
 state[t]=clone(option.selections);markProjectDirty();showPage('studio');
 if(template.id!==t)await switchTemplate(t);else{renderDesign();setDisplay('design');syncControls()}
 setProjectMessage('Loaded “'+option.name+'” as an editable working copy. Undo restores the previous working design.');
 return true;
}
function selectPlanDesign(id){
 const o=findOption(id);if(!o)return;
 project.planSources[o.templateId]=id;markProjectDirty();showPage('samples');
}
function removeNamedDesign(id){
 if(!findOption(id))return false;
 project.options=project.options.filter(o=>o.id!==id);optionPreviews.delete(id);
 for(const t of templateIds)if(project.planSources[t]===id)project.planSources[t]='working';
 comparePair=comparePair.map(v=>v===id?'':v);
 pruneSampleDetails();markProjectDirty();return true;
}
function renderOptions(){
 const list=$('#option-list');list.replaceChildren();
 const name=$('#option-name');if(!name.value)name.placeholder=template.name+' · Option '+String(project.options.length+1);
 $('#option-context').textContent='Current: '+template.name+' · '+Object.keys(state[template.id]).length+' selected surfaces';
 if(!project.options.length)list.append(element('div','empty-state','No saved alternatives yet. Apply finishes in the visualizer, then save your first design.'));
 for(const o of project.options){
  const card=element('article','planning-card option-card'),preview=element('div','option-preview');addPreview(preview,o);
  const info=element('div','option-info');info.append(element('h3','',o.name),element('p','muted',templates[o.templateId].name+' · '+Object.keys(o.selections).length+' selections'));
  const actions=element('div','option-actions');actions.append(button('Edit copy','',()=>{void loadNamedDesign(o.id)}),button('Use for sample plan','',()=>selectPlanDesign(o.id)),button('Remove','text-button',()=>{
   if(typeof window!=='undefined'&&!window.confirm('Remove saved design “'+o.name+'”?'))return;
   removeNamedDesign(o.id);renderOptions();
  }));
  card.append(preview,info,actions);list.append(card);
 }
 const valid=project.options.map(o=>o.id);
 if(!valid.includes(comparePair[0]))comparePair[0]=valid[0]||'';
 if(!valid.includes(comparePair[1])||comparePair[1]===comparePair[0])comparePair[1]=valid.find(id=>id!==comparePair[0])||'';
 for(const [i,selector] of [[0,'#compare-left'],[1,'#compare-right']]){
  const select=$(selector);select.replaceChildren();const none=element('option','','Choose a design');none.value='';select.append(none);
  for(const o of project.options){const opt=element('option','',o.name);opt.value=o.id;select.append(opt)}
  select.value=comparePair[i];
 }
 renderComparison();updateProjectStatus();
}
function renderComparison(){
 const a=findOption(comparePair[0]),b=findOption(comparePair[1]);
 for(const [o,id] of [[a,'#compare-left-preview'],[b,'#compare-right-preview']]){const host=$(id);host.replaceChildren();if(o)addPreview(host,o);else host.append(element('p','muted','Save another design to compare.'))}
 const host=$('#comparison-details');host.replaceChildren();
 if(!a||!b)return;
 if(a.id===b.id){host.append(element('p','muted','Select two different alternatives.'));return}
 if(a.templateId!==b.templateId){host.append(element('p','muted','Different spaces — compare the overall styles. Choose two designs for the same template to see surface-level differences.'));return}
 const table=element('table','selection-table');const head=element('thead');const hr=element('tr');for(const s of ['Surface',a.name,b.name])hr.append(element('th','',s));head.append(hr);table.append(head);const body=element('tbody');
 for(const r of templates[a.templateId].regions){
  const row=element('tr');row.append(element('th','',r.name));for(const o of [a,b]){const td=element('td');td.append(finishBadge(o.selections[r.id]));row.append(td)}body.append(row)
 }
 table.append(body);host.append(table);
}
function finishBadge(v){
 if(!v)return element('span','muted','Original');
 const box=element('span','finish-badge'),dot=element('i','finish-chip');dot.style.backgroundColor=v.color;
 const labels=element('span');labels.append(element('strong','',v.name),element('small','',v.color+' · '+(v.mode==='stain'?'Stain · '+v.opacity+' · ':'Paint · ')+v.sheen));
 box.append(dot,labels);return box;
}
function signatureKey(t,source,r,v){return [t,source,r,v.color,v.mode,v.sheen,v.opacity].join('|')}
function planEntries(){
 const result=[];
 for(const t of templateIds){
  const source=project.planSources[t];if(source==='none')continue;
  const option=source==='working'?null:findOption(source);if(source!=='working'&&(!option||option.templateId!==t))continue;
  const selections=option?option.selections:state[t];
  const rows=[];
  for(const r of templates[t].regions){const v=selections[r.id];if(!v)continue;
   const key=signatureKey(t,source,r.id,v),details=project.sampleDetails[key]||{status:'Needs sample',reference:'',location:''};rows.push({key,regionId:r.id,region:r.name,selection:v,details});
  }
  if(rows.length)result.push({templateId:t,source,templateName:templates[t].name,designName:option?option.name:'Current design',rows});
 }
 return result;
}
function validSampleKeys(designs=state,options=project.options){
 const keys=new Set();
 for(const t of templateIds)for(const [r,v] of Object.entries(designs[t]))keys.add(signatureKey(t,'working',r,v));
 for(const o of options)for(const [r,v] of Object.entries(o.selections))keys.add(signatureKey(o.templateId,o.id,r,v));
 return keys;
}
function pruneSampleDetails(){const valid=validSampleKeys();for(const key of Object.keys(project.sampleDetails))if(!valid.has(key))delete project.sampleDetails[key]}
function updateSample(key,field,value){
 if(!validSampleKeys().has(key))return;
 const detail=project.sampleDetails[key]||{status:'Needs sample',reference:'',location:''};
 detail[field]=field==='status'?(sampleStatuses.includes(value)?value:'Needs sample'):boundedText(value,field==='reference'?150:250);
 project.sampleDetails[key]=detail;markProjectDirty();
}
function renderSamplePlan(){
 pruneSampleDetails();
 const choices=$('#plan-choices');choices.replaceChildren();
 for(const t of templateIds){
  const card=element('div','planning-card'),lab=element('label','',templates[t].name);lab.htmlFor='plan-'+t;
  const select=element('select');select.id='plan-'+t;
  for(const [value,title] of [['working','Current design'],...project.options.filter(o=>o.templateId===t).map(o=>[o.id,o.name]),['none','Exclude this space']]){
   const op=element('option','',title);op.value=value;select.append(op)
  }
  select.value=project.planSources[t];select.onchange=()=>{project.planSources[t]=select.value;markProjectDirty();renderSamplePlan()};
  card.append(lab,select);choices.append(card);
 }
 const host=$('#sample-rows');host.replaceChildren();const groups=planEntries();
 if(!groups.length)host.append(element('div','empty-state','No selected finishes in this plan. Apply colors in the visualizer or choose a saved design above.'));
 for(const group of groups){
  const card=element('section','planning-card sample-group');card.append(element('h2','',group.templateName+' — '+group.designName));
  const table=element('table','selection-table sample-table'),head=element('thead'),hr=element('tr');
  for(const label of ['Surface & finish','Physical sample','Product / color reference','Sample area or notes'])hr.append(element('th','',label));head.append(hr);table.append(head);
  const body=element('tbody');
  for(const row of group.rows){
   const tr=element('tr');const surface=element('td');surface.append(element('strong','row-label',row.region),finishBadge(row.selection));tr.append(surface);
   const statusCell=element('td'),status=element('select');status.setAttribute('aria-label',row.region+' sample status');for(const name of sampleStatuses){const opt=element('option','',name);opt.value=name;status.append(opt)}status.value=row.details.status;status.onchange=()=>updateSample(row.key,'status',status.value);statusCell.append(status);tr.append(statusCell);
   for(const [field,placeholder,max] of [['reference','Optional product / verified code',150],['location','e.g. north wall test area',250]]){
    const td=element('td'),input=element('textarea');input.rows=2;input.maxLength=max;input.placeholder=placeholder;input.value=row.details[field];input.setAttribute('aria-label',row.region+' '+placeholder);input.oninput=()=>updateSample(row.key,field,input.value);td.append(input);tr.append(td);
   }
   body.append(tr);
  }
  table.append(body);const wrap=element('div','table-wrap');wrap.append(table);card.append(wrap);host.append(card);
 }
}
function setConsultField(field,value){
 if(own(consultEnums,field)){if(!consultEnums[field].includes(value))return;project.consult[field]=value}
 else if(own(consultLengths,field))project.consult[field]=boundedText(value,consultLengths[field]);
 else if(['flexible','incentives'].includes(field))project.consult[field]=!!value;
 else return;
 markProjectDirty();syncConsultConditional();renderConsultSide();
}
function syncConsultConditional(){
 $('#notice-wrap').hidden=!project.consult.flexible;$('#schedule-specific-wrap').hidden=project.consult.timeframe!=='Specific timeframe';$('#incentives').checked=project.consult.incentives;
}
function renderServiceQuestions(){
 const host=$('#service-questions');host.replaceChildren();
 for(const service of project.consult.services){
  const q=serviceQuestions[service];if(!q)continue;
  const box=element('div'),label=element('label','',q.label);label.htmlFor='scope-'+q.id;const select=element('select');select.id='scope-'+q.id;select.setAttribute('aria-label',q.label);
  const blank=element('option','','Choose if known');blank.value='';select.append(blank);
  for(const value of q.values){const op=element('option','',value);op.value=value;select.append(op)}
  select.value=project.consult.answers[q.id]||'';select.onchange=()=>{if(select.value)project.consult.answers[q.id]=select.value;else delete project.consult.answers[q.id];markProjectDirty()};box.append(label,select);host.append(box);
 }
}
function renderConsult(){
 for(const field of document.querySelectorAll('[data-field]')){const value=project.consult[field.dataset.field];if(field.type==='checkbox')field.checked=!!value;else field.value=value}
 const host=$('#service-options');host.replaceChildren();for(const service of serviceCatalog){const lab=element('label','service-choice'),check=element('input');check.type='checkbox';check.checked=project.consult.services.includes(service);check.onchange=()=>{project.consult.services=serviceCatalog.filter(s=>s===service?check.checked:project.consult.services.includes(s));if(!check.checked&&serviceQuestions[service])delete project.consult.answers[serviceQuestions[service].id];markProjectDirty();renderServiceQuestions();renderConsultSide()};lab.append(check,element('span','',service));host.append(lab)}
 renderServiceQuestions();syncConsultConditional();
 for(let i=0;i<4;i++)$('#consult-step-'+i).hidden=i!==consultStep;
 for(const b of document.querySelectorAll('[data-step]'))b.setAttribute('aria-current',Number(b.dataset.step)===consultStep?'step':'false');
 $('#consult-back').disabled=consultStep===0;$('#consult-next').hidden=consultStep===3;$('#consult-next').textContent=consultStep===2?'Review request':'Next';
 if(consultStep===3)renderConsultReview();
 renderConsultSide();
}
function consultationFacts(){
 const c=project.consult;
 const facts=[['Services',c.services.join(', ')||'Professional guidance requested'],...c.services.flatMap(service=>{const q=serviceQuestions[service];return q&&c.answers[q.id]?[[q.label,c.answers[q.id]]]:[]}),['Planning stage',c.stage],['Surface condition',c.condition],['Scope and questions',labelText(c.scope)],['Preferred timeframe',c.timeframe+(c.timeframe==='Specific timeframe'&&c.specific?' · '+c.specific:'')],['Flexible scheduling',c.flexible?'Yes · '+c.notice+' notice':'Not requested'],['Customer relationship',c.relationship],['Seasonal incentives',c.incentives?'Interested · subject to contractor approval':'Not requested'],['Name',labelText(c.name)],['City / service area',labelText(c.city)],['Email',labelText(c.email)],['Phone',labelText(c.phone)],['Preferred contact',c.contact]];
 return facts;
}
function factList(facts){
 const dl=element('dl','fact-list');for(const [label,value] of facts){dl.append(element('dt','',label),element('dd','',value))}return dl;
}
function renderConsultSide(){
 const groups=planEntries(),host=$('#consult-side-summary');host.replaceChildren();
 host.append(factList([['Project',project.title||'My project'],['Requested services',project.consult.services.join(', ')||'Not selected'],['Planned spaces',String(groups.length)],['Finish selections',String(groups.reduce((n,g)=>n+g.rows.length,0))],['Saved alternatives',String(project.options.length)],['Timing',project.consult.timeframe]]));
 for(const group of groups)host.append(element('p','muted',group.templateName+' · '+group.designName));
}
function renderConsultReview(){
 const host=$('#consult-review');host.replaceChildren();host.append(factList(consultationFacts()));
 const groups=planEntries();host.append(element('h3','','Selected finish plans'));
 if(!groups.length)host.append(element('p','muted','No finish selections attached. Professional guidance can be requested.'));
 for(const group of groups){host.append(element('h4','',group.templateName+' — '+group.designName));for(const row of group.rows){const line=element('div','review-finish');line.append(element('strong','',row.region),finishBadge(row.selection),element('span','muted',row.details.status));host.append(line)}}
}
function planText(){
 const out=[];
 for(const group of planEntries()){out.push('',group.templateName+' — '+group.designName);for(const r of group.rows){
  const v=r.selection,d=r.details;out.push('• '+r.region+': '+v.name+' ('+v.color+'), '+v.mode+(v.mode==='stain'?' '+v.opacity:'')+', '+v.sheen+' · '+d.status);
  if(d.reference)out.push('  Product / color reference: '+d.reference);if(d.location)out.push('  Sample area / notes: '+d.location);
 }}
 return out.length?out.join('\n'):'No finish selections attached.';
}
function consultationText(){
 return ['BOP STUDIO — CONSULTATION DRAFT','Bruce Owens Painting',(project.title.trim()||'My project'),'For professional review only. Not submitted, quoted or approved.','',...consultationFacts().map(([k,v])=>k+': '+v),'','FINISH AND SAMPLE PLAN',planText(),'','Digital colors and sheen are illustrative. Verify exact products, physical samples, scope and availability with the contractor.'].join('\n');
}
function downloadLocal(name,text,type){
 const blob=new Blob([text],{type}),url=URL.createObjectURL(blob),a=element('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
async function printDocument(kind){
 const groups=clone(planEntries()),facts=clone(consultationFacts()),title=project.title||'My project';
 const sheet=$('#print-sheet');sheet.replaceChildren();
 sheet.append(element('h1','',kind==='consultation'?'Project consultation draft':'Color, finish & sample plan'),element('p','print-subtitle','Bruce Owens Painting · '+title),element('p','muted','Professional review only. No quote, submission or approval.'));
 if(kind==='consultation')sheet.append(factList(facts));
 for(const group of groups){
  const section=element('section','print-group');section.append(element('h2','',group.templateName+' — '+group.designName));
  const table=element('table','selection-table');const head=element('thead'),hr=element('tr');for(const title of ['Surface','Selected finish','Sample status','Reference & notes'])hr.append(element('th','',title));head.append(hr);table.append(head);const body=element('tbody');
  for(const r of group.rows){const row=element('tr');row.append(element('td','',r.region));const detail=element('td');detail.append(finishBadge(r.selection));row.append(detail,element('td','',r.details.status),element('td','',(r.details.reference||'—')+(r.details.location?' · '+r.details.location:'')));body.append(row)}
  table.append(body);
  try{
   const data=await loadTemplate(templates[group.templateId]),c=cv();
   const selections=Object.fromEntries(group.rows.map(r=>[r.regionId,r.selection]));
   renderSelection(data,templates[group.templateId],selections,c.getContext('2d'));
   const im=element('img','print-preview');im.alt=group.templateName+' · '+group.designName;im.src=c.toDataURL('image/webp',.85);await im.decode();section.append(im);
  }catch(err){section.append(element('p','muted','Visual preview unavailable; finish selections remain below.'))}
  section.append(table);sheet.append(section);
 }
 if(!groups.length)sheet.append(element('p','muted','No selected finishes.'));
 sheet.append(element('p','disclaimer','Digital colors, stain and sheen are illustrative. Confirm exact product, substrate, physical samples and preparation requirements with the contractor.'));
 window.print();
}
function serializeProject(){
 pruneSampleDetails();
 return JSON.stringify({kind:'project-studio-project',version:1,title:project.title,working:state,options:project.options,planSources:project.planSources,sampleDetails:project.sampleDetails,consult:project.consult},null,2);
}
// Validate and reconstruct every allowed field; never merge arbitrary imported objects.
function validateProject(raw){
 const require=(test,message)=>{if(!test)throw Error(message)};
 const text=(v,max)=>{require(typeof v==='string'&&v.length<=max,'Invalid text field.');return v};
 require(isObj(raw)&&raw.kind==='project-studio-project'&&raw.version===1,'Unsupported project file format.');
 const title=text(raw.title,80)||'My project';
 const validateSelections=(obj,t)=>{
  require(isObj(obj),'Invalid surface selections.');const result={};
  for(const [id,value] of Object.entries(obj)){
   const region=templates[t].regions.find(r=>r.id===id);require(!!region&&isObj(value),'Unknown or invalid surface.');
   require(typeof value.color==='string'&&validHex(value.color),'Invalid color value.');
   require(value.mode==='paint'||(value.mode==='stain'&&region.substrate==='Wood'),'Invalid coating mode.');
   require(sheenLevels.some(v=>v[0]===value.sheen)&&['transparent','semi','solid'].includes(value.opacity),'Invalid finish.');
   result[id]={color:value.color.toUpperCase(),name:text(value.name,80),mode:value.mode,sheen:value.sheen,opacity:value.opacity};
  }return result;
 };
 require(isObj(raw.working)&&Object.keys(raw.working).length===2&&templateIds.every(t=>own(raw.working,t)),'Both working templates must be present.');
 const working={};for(const t of templateIds)working[t]=validateSelections(raw.working[t],t);
 require(Array.isArray(raw.options)&&raw.options.length<=12,'Invalid design alternatives.');const ids=new Set(),names=new Set(),options=[];
 for(const o of raw.options){
  require(isObj(o)&&typeof o.id==='string'&&/^D[1-9][0-9]{0,5}$/.test(o.id)&&!ids.has(o.id)&&templateIds.includes(o.templateId),'Invalid design identity.');
  const name=text(o.name,64);require(!!name.trim()&&!names.has(name.toLowerCase()),'Invalid or duplicate design name.');ids.add(o.id);names.add(name.toLowerCase());
  options.push({id:o.id,name,templateId:o.templateId,selections:validateSelections(o.selections,o.templateId)});
 }
 require(isObj(raw.planSources),'Invalid sample plan choices.');const planSources={};
 for(const t of templateIds){const source=raw.planSources[t];require(source==='none'||source==='working'||options.some(o=>o.id===source&&o.templateId===t),'Invalid sample plan design.');planSources[t]=source}
 require(isObj(raw.sampleDetails)&&Object.keys(raw.sampleDetails).length<=200,'Invalid sample details.');const allowed=validSampleKeys(working,options),sampleDetails={};
 for(const [key,v] of Object.entries(raw.sampleDetails)){require(allowed.has(key)&&isObj(v)&&sampleStatuses.includes(v.status),'Invalid sample record.');sampleDetails[key]={status:v.status,reference:text(v.reference,150),location:text(v.location,250)}}
 require(isObj(raw.consult),'Invalid consultation details.');const c=raw.consult,consult=freshConsult();
 require(Array.isArray(c.services)&&c.services.length<=serviceCatalog.length&&c.services.every(s=>serviceCatalog.includes(s))&&new Set(c.services).size===c.services.length,'Invalid service list.');consult.services=serviceCatalog.filter(s=>c.services.includes(s));
 require(isObj(c.answers),'Invalid service details.');for(const [id,value] of Object.entries(c.answers)){const q=consult.services.map(s=>serviceQuestions[s]).find(v=>v?.id===id);require(q&&q.values.includes(value),'Invalid service-specific detail.');consult.answers[id]=value}
 for(const [field,values] of Object.entries(consultEnums)){require(values.includes(c[field]),'Invalid consultation preference.');consult[field]=c[field]}
 for(const [field,max] of Object.entries(consultLengths))consult[field]=text(c[field],max);
 for(const field of ['flexible','incentives']){require(typeof c[field]==='boolean','Invalid scheduling choice.');consult[field]=c[field]}
 return {title,working,options,planSources,sampleDetails,consult};
}
function restoreValidatedProject(value){
 for(const t of templateIds){state[t]=clone(value.working[t]);histories[t]=[]}
 project={title:value.title,options:clone(value.options),planSources:clone(value.planSources),sampleDetails:clone(value.sampleDetails),consult:clone(value.consult)};
 optionPreviews.clear();designCounter=Math.max(0,...project.options.map(o=>Number(o.id.slice(1))));comparePair=['',''];consultStep=0;projectDirty=false;$('#project-title').value=project.title;$('#option-name').value='';renderDesign();setDisplay('design');syncControls();updateProjectStatus();showPage('studio');
}
document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.page)));
$('#project-title').oninput=e=>{project.title=boundedText(e.target.value,80);markProjectDirty()};
$('#save-option-short').onclick=()=>{showPage('designs');$('#option-name').focus()};
$('#save-option').onclick=()=>{try{const o=saveNamedDesign($('#option-name').value);$('#option-name').value='';$('#option-message').textContent='Saved “'+o.name+'”. The working copy remains editable.';renderOptions()}catch(e){$('#option-message').textContent=e.message}};
$('#compare-left').onchange=e=>{comparePair[0]=e.target.value;renderComparison()};
$('#compare-right').onchange=e=>{comparePair[1]=e.target.value;renderComparison()};
document.querySelectorAll('[data-field]').forEach(e=>e.addEventListener(e.type==='checkbox'||e.tagName==='SELECT'?'change':'input',()=>setConsultField(e.dataset.field,e.type==='checkbox'?e.checked:e.value)));
document.querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>{consultStep=Number(b.dataset.step);renderConsult()}));
$('#consult-back').onclick=()=>{consultStep=Math.max(0,consultStep-1);renderConsult()};
$('#consult-next').onclick=()=>{consultStep=Math.min(3,consultStep+1);renderConsult()};
$('#print-samples').onclick=()=>{void printDocument('samples')};$('#print-consult').onclick=()=>{void printDocument('consultation')};
$('#download-consult').onclick=()=>downloadLocal('BOP-Studio-consultation-draft.txt',consultationText(),'text/plain;charset=utf-8');
$('#export-project').onclick=()=>{
 downloadLocal('BOP-Studio-project.json',serializeProject(),'application/json');projectDirty=false;updateProjectStatus();
 setProjectMessage('Project export requested. The JSON includes all saved designs, finish plans and any contact details you entered. Keep it somewhere you control.');
};
$('#open-project').onclick=()=>$('#project-file').click();
$('#project-file').onchange=async e=>{
 const file=e.target.files?.[0];e.target.value='';if(!file)return;
 try{
  if(busy)throw Error('Wait for the current template to load.');
  if(file.size>512*1024)throw Error('Project file exceeds the 512 KiB prototype limit.');
  const value=validateProject(JSON.parse(await file.text()));
  if(projectDirty&&typeof window!=='undefined'&&!window.confirm('Replace the current unsaved local project with this opened file?'))return;
  restoreValidatedProject(value);setProjectMessage('Local project reopened successfully.');
 }catch(err){setProjectMessage('Unable to open project: '+err.message,true)}
};
if(typeof window!=='undefined')window.addEventListener('beforeunload',e=>{if(projectDirty){e.preventDefault();e.returnValue=''}});
updateProjectStatus();
