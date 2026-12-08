'use strict';
const $=id=>document.getElementById(id), sources=[];
// Keep the upload surface concise: one action, one supporting line, one format hint.
document.querySelector('#dropzone h3').textContent='여행 자료를 추가해 주세요';
document.querySelector('#dropzone p').textContent='파일을 끌어놓거나';
document.querySelector('#dropzone small').textContent='PNG · JPG · WEBP · PDF · Excel · CSV · TXT · 최대 10MB';
document.querySelector('#choose span')?.remove();
const extensions=new Set(['png','jpg','jpeg','webp','pdf','xlsx','xls','csv','txt']);
let busy=false,finished=false;
const error=t=>{$('errors').textContent=t;};
function render(){
 $('sources').replaceChildren();
 for(const item of sources){
  const li=document.createElement('li'),icon=document.createElement(item.preview?'img':'span');
  if(item.preview){icon.src=item.preview;icon.alt='';}else{icon.className='file-icon';icon.textContent=item.ext?.toUpperCase()||(item.kind==='url'?'LINK':'MEMO');}
  const info=document.createElement('div');info.className='file-info';
  const name=document.createElement('span');name.className='file-name';name.textContent=item.name;name.title=item.name;
  const meta=document.createElement('span');meta.className='file-meta';meta.textContent=item.file?`${(item.file.size/1024).toFixed(1)} KB`:(item.kind==='url'?'웹 링크':'직접 메모');
  const remove=document.createElement('button');remove.type='button';remove.className='remove';remove.textContent='×';remove.setAttribute('aria-label',`${item.name} 삭제`);
  remove.onclick=()=>{if(item.preview)URL.revokeObjectURL(item.preview);sources.splice(sources.indexOf(item),1);finished=false;error('');render();$('status').textContent='자료를 삭제했어요.';($('sources').querySelector('button')||$('choose')).focus();};
  info.append(name,meta);li.append(icon,info,remove);$('sources').append(li);
 }
 $('empty').hidden=sources.length>0;$('count').textContent=`${sources.length}개`;$('summary').textContent=sources.length?`${sources.length}개의 자료를 모았어요`:'아직 등록한 자료가 없어요';
 $('finish').disabled=!sources.length||busy||finished;$('finish').textContent=finished?'등록 완료':busy?'파일 확인 중…':'자료 등록 마치기 →';
}
async function validFile(file,ext){
 const bytes=new Uint8Array(await file.slice(0,512).arrayBuffer());
 const starts=(...v)=>v.every((x,i)=>bytes[i]===x);
 if(ext==='png')return starts(137,80,78,71,13,10,26,10);
 if(ext==='jpg'||ext==='jpeg')return starts(255,216,255);
 if(ext==='webp')return new TextDecoder().decode(bytes.slice(0,4))==='RIFF'&&new TextDecoder().decode(bytes.slice(8,12))==='WEBP';
 if(ext==='pdf')return starts(37,80,68,70,45);
 if(ext==='xlsx')return starts(80,75,3,4);
 if(ext==='xls')return starts(208,207,17,224,161,177,26,225);
 return !bytes.includes(0);
}
async function addFiles(files){
 if(busy)return;busy=true;finished=false;render();$('status').textContent='파일 형식과 용량을 확인하고 있어요.';error('');const errors=[];
 for(const file of files){
  const ext=file.name.split('.').pop().toLowerCase();
  const fail=reason=>errors.push(`${file.name}: ${reason}`);
  if(!extensions.has(ext)){fail('지원하지 않는 형식이에요.');continue;}
  if(!file.size){fail('빈 파일은 추가할 수 없어요.');continue;}
  if(file.size>10*1024*1024){fail('10MB 이하 파일을 선택해 주세요.');continue;}
  if(sources.length>=20){fail('자료는 최대 20개까지 추가할 수 있어요.');continue;}
  if(sources.some(s=>s.file instanceof File&&s.file.name===file.name&&s.file.size===file.size&&s.file.lastModified===file.lastModified)){fail('이미 등록한 파일이에요.');continue;}
  try{
   if(!await validFile(file,ext)){fail('확장자와 실제 파일 형식이 맞지 않거나 텍스트 파일이 아니에요.');continue;}
   let preview;
   if(['png','jpg','jpeg','webp'].includes(ext)){
    preview=URL.createObjectURL(file);
    try{const image=new Image();image.src=preview;await image.decode();}catch(e){URL.revokeObjectURL(preview);fail('이미지를 읽을 수 없어요. 다른 파일을 선택해 주세요.');continue;}
   }
   const restored=sources.find(s=>s.kind==='file'&&!(s.file instanceof File)&&s.name===file.name&&s.file.size===file.size);
   if(restored){restored.file=file;restored.ext=ext;restored.preview=preview;}else sources.push({kind:'file',file,ext,name:file.name,preview});
  }catch(e){fail('파일을 읽지 못했어요. 파일을 다시 선택해 주세요.');}
 }
 busy=false;render();error(errors.join('\n'));$('status').textContent=errors.length?'추가하지 못한 자료는 안내를 확인한 뒤 다시 선택해 주세요.':'자료를 추가했어요. 내용 분석은 아직 진행하지 않아요.';
}
$('choose').onclick=()=>$('files').click();$('files').onchange=async e=>{await addFiles([...e.target.files]);e.target.value='';};
let dragDepth=0;const zone=$('dropzone');
zone.addEventListener('dragenter',e=>{e.preventDefault();dragDepth++;zone.classList.add('dragging');});
zone.addEventListener('dragover',e=>{e.preventDefault();e.dataTransfer.dropEffect='copy';});
zone.addEventListener('dragleave',()=>{if(--dragDepth<=0){dragDepth=0;zone.classList.remove('dragging');}});
zone.addEventListener('drop',e=>{e.preventDefault();dragDepth=0;zone.classList.remove('dragging');addFiles([...e.dataTransfer.files]);});
window.addEventListener('dragover',e=>e.preventDefault());window.addEventListener('drop',e=>e.preventDefault());
$('kind').onchange=()=>{$('entry').placeholder=$('kind').value==='url'?'https:// 로 시작하는 여행 자료 링크':'가고 싶은 장소나 메모를 적어주세요';};
$('manual-form').onsubmit=e=>{
 e.preventDefault();error('');const value=$('entry').value.trim(),kind=$('kind').value;
 if(!value){error('링크나 텍스트를 입력해 주세요.');$('entry').focus();return;}
 if(sources.length>=20){error('자료는 최대 20개까지 추가할 수 있어요.');return;}
 if(kind==='url'){try{const u=new URL(value);if(!['https:','http:'].includes(u.protocol)||!u.hostname.includes('.')||u.username||u.password)throw Error();}catch(e){error('http:// 또는 https:// 로 시작하는 올바른 웹 링크를 입력해 주세요.');$('entry').focus();return;}}
 if(sources.some(s=>s.kind===kind&&s.value===value)){error('이미 등록한 자료예요.');return;}
 sources.push({kind,value,name:value});finished=false;render();$('entry').value='';$('status').textContent='자료를 추가했어요.';
};
$('finish').onclick=()=>{finished=true;render();$('status').textContent=`자료 ${sources.length}개를 현재 탭에 등록했어요. 장소 분석과 다음 단계는 아직 제공하지 않아요. 자료는 계속 추가하거나 삭제할 수 있어요.`;};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
reduced.addEventListener('change',()=>{if(reduced.matches)document.querySelectorAll('.mcat-pupil').forEach(p=>p.style.transform='');});
window.addEventListener('pointermove',e=>{
 if(reduced.matches)return;
 const r=document.querySelector('.mcat').getBoundingClientRect(),sc=r.width/794;
 document.querySelectorAll('.mcat-pupil').forEach(p=>{const dx=e.clientX-(r.left+Number(p.dataset.cx)*sc),dy=e.clientY-(r.top+Number(p.dataset.cy)*sc),d=Math.hypot(dx,dy)||1,k=Math.min(1,d/65);p.style.transform=`translate(${(dx/d*13*k).toFixed(2)}px,${(dy/d*4*k).toFixed(2)}px)`;});
 const z=zone.getBoundingClientRect();zone.style.setProperty('--x',`${e.clientX-z.left}px`);zone.style.setProperty('--y',`${e.clientY-z.top}px`);
},{passive:true});
render();

