(() => {
'use strict';
const people=['Aina','Bru','Cora','Dídac','Èlia','Fèlix','Gal·la','Iu','Joana','Lluc','Mar','Nil'];
const avatars=['🦊','🐻','🐰','🦦','🐼','🦉','🐸','🐯','🐱','🐶','🐨','🦁'];
const subjects={'Entrada':'👋','Llengua':'💬','Lectura':'📚','Matemàtiques':'🔢','Pati':'🛝','Música':'🎵','Educació física':'⚽','Medi':'🌱','Art':'🎨','Anglès':'🗣️','Racons':'🧩','Dinar':'🍽️','Projecte':'🔎','Sortida':'🎒'};
const weather={'Sol':'☀️','Núvols':'☁️','Pluja':'🌧️','Vent':'🌬️','Boira':'🌫️','Neu':'❄️'};
const grades={i3:'I3',i4:'I4',i5:'I5','1r':'1r','2n':'2n','3r':'3r','4t':'4t','5e':'5è','6e':'6è'};
const levelOf=g=>g.startsWith('i')?'ei':(['1r','2n'].includes(g)?'ci':['3r','4t'].includes(g)?'cm':'cs');
const states=['p','a','t','f'], words={p:'Pendent',a:'Ha vingut',t:'Ha fet tard',f:'Ha faltat'}, icons={p:'○',a:'✓',t:'◷',f:'×'};
const base={ei:['Entrada','Racons','Pati','Música','Sortida'],ci:['Entrada','Lectura','Pati','Matemàtiques','Medi'],cm:['Entrada','Llengua','Pati','Matemàtiques','Art'],cs:['Entrada','Matemàtiques','Pati','Projecte','Anglès']};
const times=['09:00','09:20','10:30','11:00','12:00'];
const themes={aula:'#e9ecda',hort:'#e1ebd3',musica:'#f5e2cf'};
const facts={'04-23':['Diada de Sant Jordi','Quina història recomanaries a una altra classe?'],'04-22':['Dia de la Terra','Quin gest podem fer per cuidar el pati?'],'11-22':['Santa Cecília','Quin so ens agradaria afegir avui a l’escola?'],'12-10':['Dia dels Drets Humans','Què necessita tothom per sentir-se bé a l’escola?']};
const prop=['Quin detall t’ha sorprès aquest matí?','Podem reconèixer tres sons amb els ulls tancats?','Quin color hauria de tenir un bon dia?','Quina pregunta t’agradaria investigar aquesta setmana?'];
function iso(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function dateOf(s){return new Date(s+'T12:00:00')}
function nextStatus(s){return states[(states.indexOf(s)+1)%states.length]}
function dayKey(date,level){return date+'-'+level}
function dinerCount(statuses,replies,count){const r={yes:[],no:[],pending:[],absent:[]};for(const i of Array.isArray(count)?count:Array.from({length:count},(_,i)=>i)){const label=statuses[i]==='f'?'absent':(replies[i]==='yes'||replies[i]==='no'?replies[i]:'pending');r[label].push(i)}return r}
const toMinutes=t=>typeof t==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t)?Number(t.slice(0,2))*60+Number(t.slice(3)):null;
function insertionTime(before,after){
 const a=toMinutes(before), b=toMinutes(after);let n=null;
 if(a!==null&&b!==null){if(b-a<2)return '';n=Math.floor((a+b)/2)}
 else if(a!==null){if(a===1439)return '';n=Math.min(a+15,1439)}
 else if(b!==null){if(b===0)return '';n=Math.max(0,b-15)}
 else n=9*60;
 return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
}
function movePeriod(rows,from,gap,adjust=false){
 if(from<0||from>=rows.length||gap<0||gap>rows.length)return -1;
 const at=gap>from?gap-1:gap;
 if(at===from)return at;
 const [row]=rows.splice(from,1);
 if(adjust)row.time=insertionTime(rows[at-1]?.time,rows[at]?.time);
 rows.splice(at,0,row);return at;
}
function initialSchedule(level){return (base[level]||base.cm).map((name,i)=>({name,time:times[i]}))}
function factOf(s,note){if(note)return ['Nota de la classe',note];return facts[s.slice(5)]||['Proposta per parlar-ne',prop[dateOf(s).getDate()%prop.length]]}
function lunchMail(data,withEI=false){
 const label=new Intl.DateTimeFormat('ca',{day:'numeric',month:'long',year:'numeric'}).format(dateOf(data.date));
 const lines=[];let total=0;
 for(const [grade,name] of Object.entries(grades)){
  if(grade.startsWith('i')&&!withEI)continue;
  const d=data.days[dayKey(data.date,grade)], pupils=data.rosters[grade];
  if(!d||!pupils){lines.push(name+': sense dades en aquest navegador.');continue}
  const r=dinerCount(d.people,d.diner??{},pupils.map(x=>x.id));
  if(!(r.yes.length+r.no.length+r.absent.length)){lines.push(name+': sense respostes; '+r.pending.length+' pendents.');continue}
  total+=r.yes.length;const names=r.yes.map(id=>pupils.find(x=>x.id===id).name).join(', ');
  lines.push(name+': '+r.yes.length+' es queden'+(names?' ('+names+')':'')+' · '+r.no.length+' no es queden · '+r.pending.length+' pendents.');
 }
 return {subject:'Menjador · '+label,body:['Bon dia,','','Us passo el recompte de menjador del '+label+'.','Només s’hi inclouen els registres confirmats des d’aquest navegador.','',...lines,'','Total confirmat: '+total+' es queden.','','Gràcies!'].join('\n')};
}

const validDate=s=>typeof s==='string'&&/^20\d{2}-\d\d-\d\d$/.test(s)&&Number.isFinite(+dateOf(s))&&iso(dateOf(s))===s;
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const monthCells=(y,m)=>{const first=new Date(y,m,1,12),skip=(first.getDay()+6)%7;return Array.from({length:skip+new Date(y,m+1,0).getDate()},(_,i)=>i<skip?null:iso(new Date(y,m,1+i-skip,12)))};
function validateBackup(packet){
 const err=()=>{throw Error('La còpia té un format, una data o un límit incorrectes.')};
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
 const check=(x,limit)=>typeof x==='string'&&x.length<=limit?x:err();
 const limit=(x,n)=>obj(x)&&Object.keys(x).length<=n?Object.entries(x):err();
 const map=(o,fn)=>Object.fromEntries(limit(o,35).map(([k,v])=>[/^(0|[1-9]\d{0,5})$/.test(k)?k:err(),fn(v)]));
 const enumOf=(x,a)=>a.includes(x)?x:err();
 const clock=x=>x===''||typeof x==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(x)?x:err();
 if(!obj(packet)||packet.format!=='bon-dia/1'||!obj(packet.data))err();
 const src=packet.data;
 if(!validDate(src.date)||!own(grades,src.level))err();
 const result={date:src.date,level:src.level,groups:{},themes:{},rosters:{},days:{}};
 for(const [g,v] of limit(src.groups,9)){if(!own(grades,g))err(); result.groups[g]=check(v,50)}
 for(const [g,v] of limit(src.themes,9)){if(!own(grades,g)||!own(themes,v))err(); result.themes[g]=v}
 for(const [g,v] of limit(src.rosters,9)){
  if(!own(grades,g)||!Array.isArray(v)||v.length>35)err();
  const seen=new Set();
  result.rosters[g]=v.map(r=>{
   if(!obj(r)||!Number.isInteger(r.id)||r.id<0||r.id>999999||seen.has(r.id))err();
   seen.add(r.id);
   const photo=check(r.photo,180000);
   if(photo&&!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]*={0,2}$/.test(photo))err();
   return {id:r.id,name:check(r.name,45),photo};
  });
 }
 for(const [k,v] of limit(src.days,2700)){
  const date=k.slice(0,10),g=k.slice(11);if(k!==dayKey(date,g)||!validDate(date)||!own(grades,g)||!obj(v)||!Array.isArray(v.schedule)||v.schedule.length>14)err();
  const d={people:map(v.people,x=>enumOf(x,states)),schedule:v.schedule.map(x=>{if(!obj(x)||!x.name)err();return {name:check(x.name,60),time:clock(x.time)}}),weather:enumOf(v.weather,['',...Object.keys(weather)]),note:check(v.note,220),diner:map(v.diner??{},x=>enumOf(x,['yes','no'])),moods:map(v.moods??{},x=>enumOf(x,['bé','trist','nerviós','cansat'])),early:map(v.early??{},x=>obj(x)?{time:clock(x.time)}:err())};
  for(const [f,n] of [['birthday',80],['outing',120],['tutor',320]])if(v[f]!==undefined)d[f]=check(v[f],n);
  result.days[k]=d;
 }
 return result;
}

if(typeof module!=='undefined')module.exports={iso,dateOf,nextStatus,initialSchedule,factOf,dayKey,dinerCount,lunchMail,monthCells,validateBackup,insertionTime,movePeriod};
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id); function node(tag,txt){const el=document.createElement(tag);el.textContent=txt||'';return el}
const key='bon-dia-pilot-v2';let data={level:'1r',date:iso(),groups:{},themes:{},rosters:{},days:{}};
try{const old=JSON.parse(localStorage.getItem(key));if(old&&old.days&&Object.hasOwn(grades,old.level))data={...data,...old,date:iso()};}catch{}
let calMonth=dateOf(data.date),calDate=null;
let sessionOnly=false,dinerMode=false,dinerStudent=null,entryId=null;
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{sessionOnly=true;$('feedback').textContent='El navegador només permet conservar dades en aquesta pestanya.'}}
function roster(){return data.rosters[data.level]??=people.map((name,id)=>({id,name,photo:''}))}
function day(){return data.days[dayKey(data.date,data.level)]??={people:{},schedule:initialSchedule(levelOf(data.level)),weather:'',note:'',diner:{}}}
const fmt=new Intl.DateTimeFormat('ca',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
function render(){
 let d=day();d.diner??={};document.body.dataset.plan=levelOf(data.level);$('level').value=data.level;$('group').textContent=data.groups[data.level]||grades[data.level];$('dateText').textContent=fmt.format(dateOf(data.date));
 const theme=data.themes[data.level]||'aula';document.body.style.setProperty('--accent',themes[theme]);let art=window.BON_ART?.[theme];if(art)$('scene').src=art;
 const pupils=roster();const tally={p:0,a:0,t:0,f:0};$('roster').replaceChildren();
 pupils.forEach(({name,id:i,photo},position)=>{let state=d.people[i]||'p';tally[state]++;let b=node('button');b.className='student';b.dataset.state=state;b.setAttribute('aria-label',name+': '+words[state]+'. Canvia l’estat');let av=photo?node('img'):node('span',avatars[position%avatars.length]);if(photo){av.src=photo;av.alt=''}av.setAttribute('aria-hidden','true');b.append(av,node('strong',name),node('span',icons[state]+' '+words[state]));if(dinerMode){const answer=d.diner[i]||'pending';const label=state==='f'?'Absència':({yes:'Es queda',no:'No es queda',pending:'Pendent'}[answer]);b.lastChild.textContent=label;b.setAttribute('aria-label',name+': '+label);b.dataset.state=state==='f'?'f':({yes:'a',no:'f',pending:'p'}[answer]);b.disabled=state==='f';b.onclick=()=>{dinerStudent=i;$('dinerTitle').textContent=name+' · Menjador';$('dinerChoice').showModal()}}else b.onclick=()=>openEntry(i,name);$('roster').append(b)});
 const m=dinerCount(d.people,d.diner,pupils.map(p=>p.id));
 $('dinerMode').setAttribute('aria-pressed',dinerMode);$('dinerMode').textContent=dinerMode?'↩ Torna a l’assistència':'🍽 Mode menjador';
 $('dinerSummary').textContent=dinerMode?m.yes.length+' es queden · '+m.no.length+' no es queden · '+m.pending.length+' pendents · '+m.absent.length+' absents (no compten)':'';
 $('dinerList').textContent=dinerMode?'Es queden: '+(m.yes.map(i=>pupils.find(p=>p.id===i).name).join(', ')||'—')+' · Pendents: '+(m.pending.map(i=>pupils.find(p=>p.id===i).name).join(', ')||'—'):'';
 $('attendance').textContent=tally.a+' a l’hora · '+tally.t+' tard · '+tally.f+' absències · '+tally.p+' pendents';
 $('timeline').replaceChildren(...d.schedule.map(({name,time})=>{let li=node('li'),symbol=node('span',own(subjects,name)?subjects[name]:'📌');symbol.className='symbol';symbol.setAttribute('aria-hidden','true');li.append(symbol,node('span',time),node('strong',name));return li}));
 if(!d.schedule.length)$('timeline').append(node('li','Encara no hi ha franges.'));
 $('weatherNow').textContent=d.weather?(weather[d.weather]+' '+d.weather):'Encara no l’hem observat.';
 $('weatherOptions').replaceChildren(...Object.entries(weather).map(([name,picto])=>{let b=node('button',picto+' '+name);b.setAttribute('aria-pressed',d.weather===name);b.onclick=()=>{d.weather=d.weather===name?'':name;save();render();Array.from($('weatherOptions').children).find(x=>x.textContent===b.textContent)?.focus()};return b}));
 renderCalendar();
 const [title,text]=factOf(data.date,d.note);$('factTitle').textContent=title;$('factBody').textContent=text;
}
function setup(){const d=day();$('dateEdit').value=data.date;$('groupEdit').value=data.groups[data.level]||'';$('theme').value=data.themes[data.level]||'aula';$('factEdit').value=d.note;editor();rosterEditor();teacherSummary();prepareMail()}
function editor(focusAt=-1){
 const d=day(), box=$('scheduleEdit');box.replaceChildren();let drag=null;
 function outcome(i,text){save();render();editor(i);$('scheduleStatus').textContent=text}
 function insert(i){if(d.schedule.length>=14)return;const time=insertionTime(d.schedule[i-1]?.time,d.schedule[i]?.time);d.schedule.splice(i,0,{time,name:'Projecte'});outcome(i,time?'Franja afegida a les '+time+'.':'Franja afegida. No hi ha cap minut lliure entre les hores veïnes: indica’n una manualment.')}
 function move(i,slot){const to=movePeriod(d.schedule,i,slot,true);if(to<0||to===i)return;const time=d.schedule[to].time;outcome(to,time?'Franja moguda. Hora suggerida: '+time+'.':'Franja moguda. Indica’n l’hora manualment.')}
 function target(ev){
  const pointed=document.elementFromPoint(ev.clientX,ev.clientY);
  const seam=pointed?.closest('.sInsert');if(seam&&box.contains(seam))return {row:seam,after:false,slot:Number(seam.dataset.slot)};
  const targetRow=pointed?.closest('.sRow');
  if(!targetRow||!box.contains(targetRow))return null;
  const r=targetRow.getBoundingClientRect(), after=ev.clientY>=(r.top+r.bottom)/2;
  return {row:targetRow,after,slot:Number(targetRow.dataset.row)+(after?1:0)};
 }
 function clear(){for(const old of box.querySelectorAll('[data-drop]'))delete old.dataset.drop}
 function gap(i){
  if(d.schedule.length>=14)return;
  const slot=node('div'),add=node('button','+');slot.className='sInsert';slot.dataset.slot=i;add.type='button';add.setAttribute('aria-label','Afegeix una franja '+(i===0?'al principi':i===d.schedule.length?'al final':'entre '+i+' i '+(i+1)));add.onclick=()=>insert(i);slot.append(add);box.append(slot);
 }
 for(let i=0;i<d.schedule.length;i++){
   gap(i);
   const x=d.schedule[i],r=node('div');r.className='sRow';r.dataset.row=i;
   const grip=node('button','⋮⋮');grip.type='button';grip.className='sGrip';grip.setAttribute('aria-label','Mou la franja '+(i+1)+' amb ↑ o ↓ o arrossega-la');grip.title='Arrossega per moure';
   grip.onkeydown=ev=>{if(ev.key==='ArrowUp'||ev.key==='ArrowDown'){ev.preventDefault();move(i,ev.key==='ArrowUp'?i-1:i+2)}};
   grip.onpointerdown=ev=>{if(ev.button!==0)return;drag=ev.pointerId;grip.setPointerCapture(drag)};
   grip.onpointermove=ev=>{if(drag!==ev.pointerId)return;clear();const hit=target(ev);if(hit)hit.row.dataset.drop=hit.after?'after':'before'};
   grip.onpointerup=ev=>{if(drag!==ev.pointerId)return;drag=null;clear();const hit=target(ev);if(hit)move(i,hit.slot)};
   grip.onpointercancel=()=>{drag=null;clear()};
   const t=node('input');t.type='time';t.step='60';t.value=x.time;t.setAttribute('aria-label','Hora de la franja '+(i+1));t.onchange=()=>{x.time=t.value;save();render()};
   const s=node('select');s.setAttribute('aria-label','Activitat de la franja '+(i+1));
   for(const y of [...Object.keys(subjects),'Altres…']){const o=node('option',y);o.value=y;s.append(o)}
   s.value=own(subjects,x.name)?x.name:'Altres…';
   const custom=node('input');custom.className='sExtra';custom.maxLength=60;custom.placeholder='Nom de l’activitat';custom.setAttribute('aria-label','Activitat personalitzada');custom.hidden=own(subjects,x.name);custom.value=custom.hidden?'':x.name;
   custom.onchange=()=>{x.name=custom.value.trim()||'Activitat';save();render()};
   s.onchange=()=>{if(s.value==='Altres…'){x.name=custom.value.trim()||'Activitat';custom.hidden=false;custom.focus()}else{x.name=s.value;custom.hidden=true}save();render()};
   const actions=node('div');actions.className='sActions';
   for(const [label,desc,at] of [['↑','Puja',i-1],['↓','Baixa',i+2],['×','Elimina',null]]){
     const b=node('button',label);b.type='button';b.setAttribute('aria-label',desc+' la franja '+(i+1));b.disabled=at!==null&&(at<0||at>d.schedule.length);
     b.onclick=()=>{if(at===null){d.schedule.splice(i,1);outcome(Math.min(i,d.schedule.length-1),'Franja eliminada.')}else move(i,at)};actions.append(b);
   }
   r.append(grip,t,s,actions,custom);box.append(r);if(i===focusAt)grip.focus();
 }
 gap(d.schedule.length);
 $('addPeriod').disabled=d.schedule.length>=14;$('addPeriod').onclick=()=>insert(d.schedule.length);
}
async function localPhoto(file){
 if(file.size>5*1024*1024)throw Error('La foto supera els 5 MB.');
 const sig=new Uint8Array(await file.slice(0,12).arrayBuffer());
 if(!(sig[0]===255&&sig[1]===216&&sig[2]===255)&&!(sig[0]===137&&sig[1]===80&&sig[2]===78&&sig[3]===71)&&!(String.fromCharCode(...sig.slice(0,4))==='RIFF'&&String.fromCharCode(...sig.slice(8,12))==='WEBP'))throw Error('La foto ha de ser JPG, PNG o WebP.');
 const url=URL.createObjectURL(file);
 try{const img=new Image();img.src=url;await img.decode();if(img.naturalWidth*img.naturalHeight>30000000)throw Error('La foto té massa píxels.');const c=node('canvas');c.width=144;c.height=144;const size=Math.min(img.naturalWidth,img.naturalHeight);const ctx=c.getContext('2d');ctx.fillStyle='#f8f4e9';ctx.fillRect(0,0,144,144);ctx.drawImage(img,(img.naturalWidth-size)/2,(img.naturalHeight-size)/2,size,size,0,0,144,144);return c.toDataURL('image/jpeg',.77)}
 finally{URL.revokeObjectURL(url)}
}
function rosterEditor(){
 $('rosterEdit').replaceChildren(...roster().map((p,i)=>{const row=node('div');row.className='rRow';const n=node('input');n.value=p.name;n.maxLength=45;n.setAttribute('aria-label','Nom de la fitxa '+(i+1));n.onchange=()=>{p.name=n.value.trim()||'Fitxa '+(i+1);n.value=p.name;save();render()};
 const file=node('input');file.type='file';file.accept='image/png,image/jpeg,image/webp';file.setAttribute('aria-label','Foto de '+p.name);file.onchange=async()=>{if(!file.files[0])return;try{p.photo=await localPhoto(file.files[0]);$('feedback').textContent='Foto incorporada.';save();render();rosterEditor()}catch(e){$('feedback').textContent=e.message}};
 const actions=node('div'),del=node('button','Esborra');del.type='button';del.setAttribute('aria-label','Esborra la fitxa de '+p.name);del.onclick=()=>{if(confirm('Vols esborrar aquesta fitxa i els seus registres?')){roster().splice(i,1);Object.entries(data.days).filter(([k])=>k.endsWith('-'+data.level)).forEach(([,d])=>{delete d.people[p.id];if(d.diner)delete d.diner[p.id];if(d.moods)delete d.moods[p.id];if(d.early)delete d.early[p.id]});save();render();rosterEditor()}};actions.append(del);
 if(p.photo){const clear=node('button','Treu la foto');clear.type='button';clear.onclick=()=>{p.photo='';save();render();rosterEditor()};actions.append(clear)}
 row.append(n,file,actions);return row}));
 $('addStudent').disabled=roster().length>=35;
}
$('addStudent').onclick=()=>{const rows=roster();if(rows.length>=35)return;const id=Math.max(-1,...rows.map(x=>x.id))+1;rows.push({id,name:'Fitxa '+(rows.length+1),photo:''});save();render();rosterEditor();$('rosterEdit').lastChild.firstChild.focus()};

function openEntry(id,name){entryId=id;$('entryTitle').textContent=name+' · Fes la teva entrada';$('privateEntry').hidden=document.body.classList.contains('present');$('earlyTime').value=day().early?.[id]?.time||'';$('entryStatus').textContent='';$('checkIn').showModal()}
function teacherSummary(){let d=day();$('teacherSummary').replaceChildren(...roster().map(p=>{let row=node('p');row.className='quiet';let mark=node('button',d.people[p.id]==='f'?'Treu absència':'Marca absència');mark.type='button';mark.onclick=()=>{if(d.people[p.id]==='f')delete d.people[p.id];else d.people[p.id]='f';save();render();teacherSummary()};let early=d.early?.[p.id];row.append(node('strong',p.name+' · '),node('span',words[d.people[p.id]||'p']+(d.moods?.[p.id]?' · '+d.moods[p.id]:'')+(early?' · Marxa abans'+(early.time?' a les '+early.time:''):'')+' '),mark);return row}))}
function entryChange(text,update){if(entryId===null)return;update(day(),entryId);save();render();$('entryStatus').textContent=text}
document.querySelectorAll('[data-arrival]').forEach(b=>b.onclick=()=>entryChange('Arribada registrada.',(d,id)=>{d.people[id]=b.dataset.arrival}));
document.querySelectorAll('[data-mood]').forEach(b=>b.onclick=()=>entryChange('Opció desada.',(d,id)=>{if(document.body.classList.contains('present'))return;d.moods??={};if(b.dataset.mood)d.moods[id]=b.dataset.mood;else delete d.moods[id]}));
document.querySelectorAll('[data-early]').forEach(b=>b.onclick=()=>entryChange('Opció desada.',(d,id)=>{if(document.body.classList.contains('present'))return;d.early??={};if(b.dataset.early==='yes')d.early[id]={time:$('earlyTime').value};else delete d.early[id]}));
document.querySelectorAll('[data-entry-diner]').forEach(b=>b.onclick=()=>{if(day().people[entryId]==='f'){$('entryStatus').textContent='Marca que has arribat primer.';return}entryChange('Menjador actualitzat.',(d,id)=>{d.diner??={};if(b.dataset.entryDiner==='pending')delete d.diner[id];else d.diner[id]=b.dataset.entryDiner})});
function prepareMail(){const message=lunchMail(data,$('includeEI').checked);$('mailSubject').value=message.subject;$('mailBody').value=message.body;$('mailStatus').textContent=''}
$('includeEI').onchange=prepareMail;
$('copyMail').onclick=async()=>{prepareMail();const txt=$('mailSubject').value+'\n\n'+$('mailBody').value;try{if(!navigator.clipboard?.writeText)throw Error();await navigator.clipboard.writeText(txt);$('mailStatus').textContent='Esborrany copiat.';return}catch{}const box=document.createElement('textarea');box.value=txt;$('copyMail').after(box);box.focus();box.select();try{if(document.execCommand('copy')){box.remove();$('mailStatus').textContent='Esborrany copiat.';return}}catch{}box.readOnly=true;box.onblur=()=>box.remove();$('mailStatus').textContent='Text seleccionat. Prem Ctrl+C o ⌘C per copiar-lo.'};
function open(){setup();$('setup').showModal()}
$('settings').onclick=open;document.querySelector('[data-edit]').onclick=open;
$('level').onchange=()=>{data.level=$('level').value;save();render()};
$('theme').onchange=()=>{data.themes[data.level]=$('theme').value;save();render()};
$('groupEdit').oninput=()=>{data.groups[data.level]=$('groupEdit').value;save();render()};
$('factEdit').oninput=()=>{day().note=$('factEdit').value.trim();save();render()};
$('dateEdit').onchange=()=>{const v=$('dateEdit').value;if(v&&Number.isFinite(+dateOf(v))){data.date=v;calMonth=dateOf(v);save();render();setup()}};
$('today').onclick=()=>{data.date=iso();calMonth=dateOf(data.date);save();render();setup()};
$('addPeriod').onclick=()=>{if(day().schedule.length<14){day().schedule.push({time:'12:30',name:'Projecte'});save();render();editor()}};
$('resetAttendance').onclick=()=>{if(confirm('Vols deixar totes les fitxes pendents per a aquest dia i aquest grup?')){day().people={};save();render()}};
$('present').onclick=()=>{const on=document.body.classList.toggle('present');$('present').setAttribute('aria-pressed',on);$('present').textContent=on?'Surt del mode pissarra':'Mode pissarra';renderCalendar()};
$('dinerMode').onclick=()=>{dinerMode=!dinerMode;render()};
document.querySelectorAll('[data-diner]').forEach(b=>b.onclick=()=>{const d=day();d.diner??={};if(dinerStudent!==null&&d.people[dinerStudent]!=='f'){const reply=b.dataset.diner;if(reply==='pending')delete d.diner[dinerStudent];else d.diner[dinerStudent]=reply;save()}$('dinerChoice').close();render();$('roster').children[roster().findIndex(x=>x.id===dinerStudent)]?.focus()});

const formatMonth=new Intl.DateTimeFormat('ca',{month:'long',year:'numeric'});
function fresh(date){return data.days[dayKey(date,data.level)]??={people:{},schedule:initialSchedule(levelOf(data.level)),weather:'',note:'',diner:{}}}
function renderCalendar(){
 const publicOnly=document.body.classList.contains('present'), today=iso();
 $('calMonth').textContent=formatMonth.format(calMonth);
 const bounds=iso(calMonth);
 $('calPrev').disabled=bounds.startsWith('2000-01');$('calNext').disabled=bounds.startsWith('2099-12');
 const grid=$('calGrid');
 grid.replaceChildren(...['Dl','Dt','Dc','Dj','Dv','Ds','Dg'].map(x=>node('span',x)));
 for(const s of monthCells(calMonth.getFullYear(),calMonth.getMonth())){
  if(!s){grid.append(node('span'));continue}
  const d=data.days[dayKey(s,data.level)],b=node('button');b.type='button';b.dataset.selected=String(s===data.date);
  if(s===today)b.setAttribute('aria-current','date');
  const marks=[], labels=[];
  if(d?.weather){marks.push(weather[d.weather]);labels.push(d.weather)}
  if(facts[s.slice(5)]){marks.push('★');labels.push('Efemèride')}
  if(d?.birthday){marks.push('♡');labels.push('Aniversari')}
  if(d?.outing){marks.push('↗');labels.push('Sortida')}
  if(d?.tutor&&!publicOnly){marks.push('●');labels.push('Nota docent')}
  const mark=node('small',marks.join(' '));mark.className='markers';mark.setAttribute('aria-hidden','true');
  b.append(node('span',String(dateOf(s).getDate())),mark);b.setAttribute('aria-label',fmt.format(dateOf(s))+(labels.length?', '+labels.join(', '):''));
  b.onclick=()=>openCalDate(s);grid.append(b);
 }
}
function openCalDate(s){
 calDate=s;const d=data.days[dayKey(s,data.level)]||{};const [a,b]=factOf(s,'');
 $('calTitle').textContent=fmt.format(dateOf(s));$('calFact').replaceChildren(node('strong',a),node('p',b));
 $('calWeather').value=d.weather||'';$('calBirthday').value=d.birthday||'';$('calOuting').value=d.outing||'';
 $('calTutor').value=document.body.classList.contains('present')?'':d.tutor||'';
 $('calPublic').textContent=[d.weather&&weather[d.weather]+' '+d.weather,d.birthday&&'♡ Aniversari',d.outing&&'↗ Sortida prevista'].filter(Boolean).join(' · ');
 $('calDetail').showModal();
}
$('calWeather').replaceChildren(...Object.entries({'':'Sense observació',...weather}).map(([k,v])=>{const o=node('option',k?v+' '+k:v);o.value=k;return o}));
for(const [id,k] of [['calWeather','weather'],['calBirthday','birthday'],['calOuting','outing'],['calTutor','tutor']])$(id).onchange=()=>{if(!document.body.classList.contains('present')){fresh(calDate)[k]=$(id).value.trim();save();render()}};
for(const [id,n] of [['calPrev',-1],['calNext',1]])$(id).onclick=()=>{calMonth=new Date(calMonth.getFullYear(),calMonth.getMonth()+n,1,12);renderCalendar()};
$('calToday').onclick=()=>{calMonth=dateOf(iso());renderCalendar();openCalDate(iso())};
$('calUse').onclick=()=>{data.date=calDate;save();render();$('calDetail').close()};
$('backupExport').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({format:'bon-dia/1',data})],{type:'application/json'}));const a=node('a');a.href=url;a.download='bon-dia-copia-'+iso()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)};
$('backupImport').onchange=async()=>{
 const input=$('backupImport'),file=input.files[0],status=$('backupStatus');if(!file)return;
 try{
  if(file.size>8*1024*1024)throw Error('La còpia supera els 8 MB.');
  const next=validateBackup(JSON.parse(await file.text()));
  if(!confirm('Vols substituir totes les dades per aquesta còpia?'))return;
  try{localStorage.setItem(key,JSON.stringify(next))}catch{throw Error('No hi ha prou espai al navegador. Les dades anteriors no s’han canviat.')}
  data=next;calMonth=dateOf(data.date);setup();render();status.textContent='Còpia recuperada.';
 }catch(e){status.textContent=e instanceof SyntaxError?'El fitxer no és un JSON vàlid.':e.message}
 finally{input.value=''}
};

render();
})();
