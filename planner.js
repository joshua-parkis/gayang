/* Manual, local-first MVP. No AI, routes API or server storage. */
'use strict';
const STORE='gayang.mvp.v1';
const defaults=()=>({version:1,step:0,places:[],prefs:{title:'나의 여행',region:'',date:'',days:3,start:'09:00',end:'18:00',base:'',transport:'대중교통'},slots:[],savedAt:null});
let trip=defaults(),day=1,editing=null,booting=true,pendingImport=null;
const uid=()=>crypto.randomUUID();
const element=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const action=(text,fn,cls='secondary')=>{const b=element('button',cls,text);b.type='button';b.onclick=fn;return b;};
const msg=(id,text)=>$(id).textContent=text;
const time=t=>{if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(t))throw Error('시간을 확인해 주세요.');return +t.slice(0,2)*60+ +t.slice(3);};
function validDate(v){if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const d=new Date(v+'T12:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===v;}
function prefError(p){if(!p.title.trim()||!p.region.trim())return '여행 이름과 지역을 입력해 주세요.';if(!validDate(p.date))return '올바른 여행 시작일을 선택해 주세요.';if(!Number.isInteger(+p.days)||+p.days<1||+p.days>14)return '여행 기간은 1~14일로 설정해 주세요.';try{if(time(p.start)>=time(p.end))return '하루 종료 시간은 시작 시간보다 늦어야 해요.';}catch(e){return e.message;}return '';}
function validate(d){
 const text=(v,max=5000)=>{if(typeof v!=='string'||v.length>max)throw Error('일정 파일의 내용 형식이 올바르지 않아요.');return v;};
 if(!d||d.version!==1||!Array.isArray(d.places)||!Array.isArray(d.sources)||!Array.isArray(d.slots)||!d.prefs)throw Error('가냥 일정 파일이 아니에요.');
 if(d.places.length>60||d.sources.length>20||d.slots.length>60)throw Error('등록 수 제한을 초과했어요.');
 const t=defaults();
 t.sources=d.sources.map(s=>({id:text(s.id,100),kind:['file','url','text'].includes(s.kind)?s.kind:'text',name:text(s.name),value:text(s.value||''),ext:text(s.ext||'',10),file:s.kind==='file'?{name:text(s.name),size:Number.isFinite(s.file?.size)?Math.max(0,s.file.size):0,lastModified:Number(s.file?.lastModified)||0}:undefined}));
 t.places=d.places.map(p=>({id:text(p.id,100),name:text(p.name,120),address:text(p.address,300),sourceId:text(p.sourceId||'',100),duration:Number(p.duration),must:p.must===true,checked:p.checked===true}));
 if(new Set(t.places.map(p=>p.id)).size!==t.places.length||new Set(t.sources.map(s=>s.id)).size!==t.sources.length)throw Error('중복된 식별자가 있어요.');
 if(t.places.some(p=>!p.name.trim()||!p.address.trim()||!Number.isInteger(p.duration)||p.duration<5||p.duration>480))throw Error('장소 정보가 올바르지 않아요.');
 const p=d.prefs;t.prefs={title:text(p.title,120),region:text(p.region,120),date:text(p.date,10),days:Number(p.days),start:text(p.start,5),end:text(p.end,5),base:text(p.base||'',300),transport:['대중교통','도보','자동차'].includes(p.transport)?p.transport:'대중교통'};
 if(!Number.isInteger(t.prefs.days)||t.prefs.days<1||t.prefs.days>14)throw Error('여행 기간이 잘못되었어요.');
 const seen=new Set();t.slots=d.slots.map(s=>{if(!t.places.some(p=>p.id===s.placeId)||seen.has(s.placeId)||!Number.isInteger(s.day)||s.day<1||s.day>t.prefs.days)throw Error('일정에 잘못된 장소 또는 날짜가 있어요.');seen.add(s.placeId);time(s.time);return {placeId:s.placeId,day:s.day,time:s.time};});
 t.step=Number.isInteger(d.step)?Math.max(0,Math.min(3,d.step)):0;t.savedAt=typeof d.savedAt==='string'?d.savedAt:null;return t;
}
function snapshot(){sources.forEach(s=>{if(!s.id)s.id=uid();});return {...trip,sources:sources.map(s=>({id:s.id,kind:s.kind,name:s.name,value:s.value||'',ext:s.ext||'',file:s.file?{name:s.name,size:s.file.size,lastModified:s.file.lastModified}:undefined}))};}
function persist(){if(booting)return;trip.savedAt=new Date().toISOString();try{localStorage.setItem(STORE,JSON.stringify(snapshot()));msg('save-state','이 브라우저에 자동 저장됨');}catch(e){msg('save-state','자동 저장 불가 · 일정 파일로 저장해 주세요');}}
function mapLink(p){const a=element('a','map-link','지도에서 검색 ↗');a.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.name+' '+p.address);a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label',p.name+' 지도 검색 (새 창)');return a;}
function go(step){if(busy){msg('status','파일 확인이 끝난 뒤 이동해 주세요.');return;}
 if(step>=2&&(!trip.places.length||trip.places.some(p=>!p.checked))){step=1;msg('place-error','장소를 추가하고 각 장소의 이름·주소를 직접 확인해 주세요.');}
 if(step===3&&prefError(trip.prefs)){step=2;msg('prefs-error',prefError(trip.prefs));}
 trip.step=step;persist();paint();const h=$(['collect-title','places-title','prefs-title','plan-title'][step]);h.setAttribute('tabindex','-1');h.focus();window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});
}
function paint(){
 ['collect-panel','places-panel','prefs-panel','plan-panel'].forEach((id,i)=>$(id).hidden=trip.step!==i);
 document.querySelectorAll('[data-step]').forEach(b=>{if(+b.dataset.step===trip.step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
 document.querySelector('.workspace').setAttribute('aria-labelledby',['collect-title','places-title','prefs-title','plan-title'][trip.step]);
 msg('step-label',`0${trip.step+1} / ${['자료 모으기','장소 확인','여행 조건','일정 편집'][trip.step]}`);
 document.querySelector('.mcat-note').textContent=['모아둔 여행 자료,\n여기에 놓아봐냥.','가고 싶은 곳이\n맞는지 확인해냥.','무리하지 말고\n여유롭게 가보냥.','네가 정한 여행,\n이제 챙겨가냥.'][trip.step];
 render();paintPlaces();fillPrefs();paintPlan();
}
const firstRender=render;
render=function(){firstRender();$('finish').disabled=busy;msg('finish',busy?'파일 확인 중…':'장소 확인하기 →');$('choose').disabled=busy;document.querySelectorAll('#sources .file-meta').forEach((n,i)=>{const s=sources[i];if(s.file&&!(s.file instanceof File))n.textContent=`${(s.file.size/1024).toFixed(1)} KB · 원본 미보관`});persist();};
$('finish').onclick=()=>go(1);
function paintPlaces(){
 const select=$('place-source'),value=select.value;select.replaceChildren(element('option','','원본 연결 안 함'));select.firstChild.value='';sources.forEach(s=>{const o=element('option','',s.name.slice(0,100));o.value=s.id;select.append(o);});select.value=sources.some(s=>s.id===value)?value:'';
 const ref=$('source-reference');ref.replaceChildren();if(sources.length){const picker=element('select'),content=element('div','source-reference');picker.setAttribute('aria-label','참고할 원본 자료');sources.forEach(s=>{const o=element('option','',s.name.slice(0,100));o.value=s.id;picker.append(o);});const show=()=>{content.replaceChildren();const s=sources.find(s=>s.id===picker.value);if(!s)return;if(s.preview){const img=element('img');img.src=s.preview;img.alt=s.name;content.append(img);}else content.append(element('p','',s.value||'첨부 원본은 저장하지 않아요. 자료 모으기에서 파일을 다시 선택할 수 있어요.'));};picker.onchange=show;ref.append(element('label','','등록 자료 다시 보기'),picker,content);show();}
 $('place-list').replaceChildren();for(const p of trip.places){const li=element('li','place-card'),top=element('div','place-top'),tools=element('div','place-controls');top.append(element('strong','',p.name),element('span','tag'+(p.checked?'':' pending'),p.checked?'직접 확인함':'확인 필요'));
 tools.append(mapLink(p),action('수정',()=>edit(p),'mini'),action('삭제',()=>{trip.places=trip.places.filter(x=>x.id!==p.id);trip.slots=trip.slots.filter(s=>s.placeId!==p.id);if(editing===p.id)clearForm();persist();paintPlaces();},'mini'));
 li.append(top,element('p','place-address',p.address),element('p','file-meta',`${p.duration}분${p.must?' · 필수 방문':''}${p.sourceId?' · 원본: '+(sources.find(s=>s.id===p.sourceId)?.name||'삭제된 자료'):''}`),tools);$('place-list').append(li);}
 if(!trip.places.length)$('place-list').append(element('li','empty-day','위에서 첫 장소를 추가해 주세요.'));
}
function edit(p){editing=p.id;$('place-name').value=p.name;$('place-address').value=p.address;$('place-duration').value=p.duration;$('place-source').value=p.sourceId;$('place-must').checked=p.must;$('place-checked').checked=p.checked;$('place-cancel').hidden=false;msg('place-submit','변경 저장');$('place-name').focus();}
function clearForm(){editing=null;$('place-form').reset();$('place-cancel').hidden=true;msg('place-submit','장소 추가');}
$('place-cancel').onclick=clearForm;
$('place-form').onsubmit=e=>{e.preventDefault();msg('place-error','');const p={id:editing||uid(),name:$('place-name').value.trim(),address:$('place-address').value.trim(),duration:+$('place-duration').value,sourceId:$('place-source').value,must:$('place-must').checked,checked:$('place-checked').checked};
 if(!p.name||!p.address||p.name.length>120||p.address.length>300||!Number.isInteger(p.duration)||p.duration<5||p.duration>480){msg('place-error','장소명·주소와 5~480분의 체류시간을 입력해 주세요.');return;}
 if(trip.places.some(x=>x.id!==p.id&&x.name.toLowerCase()===p.name.toLowerCase()&&x.address.toLowerCase()===p.address.toLowerCase())){msg('place-error','같은 이름과 주소의 장소가 이미 있어요.');return;}
 if(!editing&&trip.places.length>=60){msg('place-error','장소는 최대 60개까지 추가할 수 있어요.');return;}
 if(editing)trip.places[trip.places.findIndex(x=>x.id===editing)]=p;else trip.places.push(p);clearForm();persist();paintPlaces();};
$('to-prefs').onclick=()=>go(2);
const fields={title:'trip-title',region:'destination',date:'start-date',days:'days',start:'start-time',end:'end-time',base:'base',transport:'transport'};
function fillPrefs(){for(const[k,id]of Object.entries(fields))$(id).value=trip.prefs[k];}
function readPrefs(){return Object.fromEntries(Object.entries(fields).map(([k,id])=>[k,k==='days'?+$(id).value:$(id).value.trim()]));}
for(const id of Object.values(fields))$(id).addEventListener('input',()=>{const p=readPrefs();if(p.days>=1&&p.days<=14&&Number.isInteger(p.days)){trip.slots.forEach(s=>{if(s.day>p.days)s.day=p.days;});trip.prefs=p;persist();}});
$('prefs-form').onsubmit=e=>{e.preventDefault();const p=readPrefs(),err=prefError(p);msg('prefs-error',err);if(err)return;trip.prefs=p;day=1;go(3);};
function dateLabel(n){if(!validDate(trip.prefs.date))return '';const d=new Date(trip.prefs.date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n-1);return d.toISOString().slice(0,10);}
function conflicts(){const out=[];for(let i=1;i<=trip.prefs.days;i++){const list=trip.slots.filter(s=>s.day===i).sort((a,b)=>time(a.time)-time(b.time));let lastEnd=-1;for(const s of list){const p=trip.places.find(p=>p.id===s.placeId),start=time(s.time),end=start+p.duration;if(start<lastEnd)out.push(`${i}일차 · ${p.name}: 체류시간이 겹쳐요.`);lastEnd=Math.max(lastEnd,end);if(start<time(trip.prefs.start)||end>time(trip.prefs.end))out.push(`${i}일차 · ${p.name}: 하루 여행 시간을 벗어나요.`);}}
 for(const p of trip.places)if(p.must&&!trip.slots.some(s=>s.placeId===p.id))out.push(`필수 장소 미배정: ${p.name}`);return out;}
function slotCard(s){const p=trip.places.find(p=>p.id===s.placeId),li=element('li','place-card'),top=element('div','place-top');top.append(element('strong','',p.name),element('span','time-badge',s.time));const controls=element('div','assignment'),date=element('label','','방문일'),select=element('select');select.setAttribute('aria-label',p.name+' 방문일');for(let i=1;i<=trip.prefs.days;i++){const o=element('option','',i+'일차');o.value=i;select.append(o);}select.value=s.day;select.onchange=()=>{s.day=+select.value;persist();paintPlan();};date.append(select);
 const timeLabelEl=element('label','','방문 시각'),input=element('input');input.type='time';input.value=s.time;input.required=true;input.setAttribute('aria-label',p.name+' 방문 시각');input.onchange=()=>{try{time(input.value);s.time=input.value;persist();paintPlan();}catch(e){input.value=s.time;msg('plan-error',e.message);}};timeLabelEl.append(input);controls.append(date,timeLabelEl);const tools=element('div','place-controls');tools.append(mapLink(p),action('배정 해제',()=>{trip.slots=trip.slots.filter(x=>x!==s);persist();paintPlan();},'mini'));li.append(top,element('p','place-address',p.address),element('p','file-meta',`체류 ${p.duration}분${p.must?' · 필수 방문':''}`),controls,tools);return li;}
function paintPlan(){
 day=Math.min(day,trip.prefs.days);msg('plan-title',trip.prefs.title||'나만의 여행 일정');msg('trip-meta',`${trip.prefs.region||'여행 지역 미정'} · ${trip.prefs.days}일 · ${trip.prefs.transport}`);$('day-tabs').replaceChildren();for(let i=1;i<=trip.prefs.days;i++){const b=action(i+'일차',()=>{day=i;paintPlan();},'day-tab');b.setAttribute('aria-pressed',String(i===day));$('day-tabs').append(b);}msg('day-info',`${dateLabel(day)} · ${trip.prefs.start}–${trip.prefs.end}${trip.prefs.base?' · 출발지: '+trip.prefs.base:''}`);
 $('timeline').replaceChildren();const today=trip.slots.filter(s=>s.day===day).sort((a,b)=>time(a.time)-time(b.time));today.forEach(s=>$('timeline').append(slotCard(s)));if(!today.length)$('timeline').append(element('li','empty-day','아래 장소를 오늘 일정에 배정해 보세요.'));
 $('unassigned').replaceChildren();for(const p of trip.places.filter(p=>!trip.slots.some(s=>s.placeId===p.id))){const li=element('li','place-card'),top=element('div','place-top');top.append(element('strong','',p.name),element('span','tag',p.must?'필수 방문':p.duration+'분'));li.append(top,element('p','place-address',p.address),action(day+'일차에 배정',()=>{if(!p.checked){msg('plan-error','장소 확인 화면에서 이름과 주소를 먼저 확인해 주세요.');return;}trip.slots.push({placeId:p.id,day,time:trip.prefs.start});persist();paintPlan();},'mini'));$('unassigned').append(li);}if(!$('unassigned').children.length)$('unassigned').append(element('li','empty-day','모든 장소를 배정했어요.'));
 msg('warnings',prefError(trip.prefs)?'여행 조건을 먼저 설정해 주세요.':conflicts().join('\n'));msg('plan-error','');
}
function download(data,name,type){const url=URL.createObjectURL(new Blob([data],{type})),a=element('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('export').onclick=()=>{persist();download(JSON.stringify(validate(snapshot()),null,2),'gayang-trip.json','application/json');msg('export-status','일정 파일 저장을 요청했어요. 다운로드 목록에서 확인해 주세요. 첨부 원본은 포함하지 않아요.');};
$('import').onclick=()=>$('import-file').click();
$('import-file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{if(f.size>1000000)throw Error('1MB 이하의 가냥 일정 파일을 선택해 주세요.');pendingImport=validate(JSON.parse(await f.text()));msg('import-title',`“${pendingImport.prefs.title}” 일정으로 현재 여행을 바꿀까요?`);$('import-confirm').hidden=false;}catch(e){pendingImport=null;$('import-confirm').hidden=true;msg('save-state','불러오기 실패: '+e.message);}};
$('import-backup').onclick=()=>download(JSON.stringify(snapshot(),null,2),'gayang-backup.json','application/json');
$('import-no').onclick=()=>{pendingImport=null;$('import-confirm').hidden=true;};
function release(){sources.forEach(s=>{if(s.preview)URL.revokeObjectURL(s.preview);});}
$('import-yes').onclick=()=>{if(!pendingImport)return;release();trip=pendingImport;sources.splice(0,sources.length,...trip.sources);delete trip.sources;pendingImport=null;$('import-confirm').hidden=true;clearForm();day=1;go(trip.step);};
$('reset').onclick=()=>$('reset-confirm').hidden=false;$('reset-no').onclick=()=>$('reset-confirm').hidden=true;$('reset-yes').onclick=()=>{release();sources.length=0;trip=defaults();clearForm();$('manual-form').reset();$('reset-confirm').hidden=true;msg('errors','');msg('status','');day=1;go(0);};
$('print').onclick=()=>{const list=$('print-view');list.replaceChildren();for(let n=1;n<=trip.prefs.days;n++){list.append(element('h3','',n+'일차 · '+dateLabel(n)));const slots=trip.slots.filter(s=>s.day===n).sort((a,b)=>time(a.time)-time(b.time));if(!slots.length)list.append(element('p','','등록된 일정 없음'));for(const s of slots){const p=trip.places.find(p=>p.id===s.placeId);list.append(element('p','',`${s.time} · ${p.name} · 체류 ${p.duration}분 · ${p.address}`));}}window.print();};
document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>go(+b.dataset.step));document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go));
try{const raw=localStorage.getItem(STORE);if(raw){const d=validate(JSON.parse(raw));trip=d;sources.push(...d.sources);delete trip.sources;}}catch(e){msg('save-state','저장 자료를 복원하지 못했어요. 파일 불러오기를 이용해 주세요.');}
if(trip.step>=2&&(!trip.places.length||trip.places.some(p=>!p.checked)))trip.step=1;if(trip.step===3&&prefError(trip.prefs))trip.step=2;
booting=false;paint();
