const valid = n=>Number.isSafeInteger(n)&&n>0;
const routes={me:'/auth/me', history:'/tasks/completions?limit=200', ledger:'/rewards/ledger?limit=500', family:'/family/members'};
function rows(x){
 const list=[x,x?.data,x?.items,x?.completions,x?.entries,x?.data?.items,x?.data?.completions,x?.data?.entries].find(Array.isArray);
 if(!list) throw Error('Unbekannte Listenstruktur. Bitte Yuvomi-Version prüfen.');
 return list;
}
// Parse standalone reward lines only. Never render task notes as HTML.
export function rewardSpec(task){
 const tags=Array.isArray(task?.tags)?task.tags.filter(x=>/^freigabe-/i.test(x)):[];
 const candidates=[];
 let fence=null,checkOnly=false;
 for(const raw of String(task?.description??'').split(/\r\n?|\n/)){
  const marker=raw.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
  if(fence){
   if(marker&&marker[1][0]===fence[0]&&marker[1].length>=fence.length&&!marker[2].trim())fence=null;
   continue;
  }
  if(marker){fence=marker[1];continue}
  if(/^(?: {4}| *\t)/.test(raw))continue;
  const line=raw.trim().replace(/^[-+*]\s+/,'').replace(/\uFE0F/g,'');
  if(/^(?:🔍 Freigabe|🔍 \*\*Freigabe\*\*|\*\*🔍 Freigabe\*\*)$/i.test(line))checkOnly=true;
  if(!/^(?:\*\*|__)?⭐/.test(line))continue;
  const plain=line.replace(/^(\*\*|__)(⭐.+)\1$/,'$2')
                  .replace(/^⭐\s*(\*\*|__)(.+)\1$/,'⭐ $2');
  const match=plain.match(/^⭐\s*([1-9]\d?)\s+Punkte?$/i);
  candidates.push(match?Number(match[1]):0);
 }
 const issue=reason=>({amount:0,reason});
 if(candidates.length>1)return issue('Mehrere Sterne-Zeilen. Nur eine Punktezeile verwenden.');
 if(candidates.length&&tags.length)return issue('Notiz und Freigabe-Tag vorhanden. Bitte nur eine Quelle verwenden.');
 if(candidates.length)return candidates[0]?{amount:candidates[0],source:'Notiz'}:issue('Punktezeile prüfen, z. B. ⭐ 2 Punkte (1–99).');
 if(!tags.length)return checkOnly?{amount:0,checkOnly:true,source:'Freigabe'}:{amount:0};
 if(tags.length!==1||!/^freigabe-[1-9]\d?$/i.test(tags[0]))return issue('Alten Freigabe-Tag prüfen.');
 return {amount:Number(tags[0].split('-')[1]),source:'Tag (0.4)'};
}
function reference(l){
 const reason=l?.reason;
 return typeof reason==='string'?reason.match(/(?:^| · )(FF#[1-9]\d*\/E[1-9]\d*)$/)?.[1]:undefined;
}
const flag='🎯 **Freiwillig**';
const berlinDay=at=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin'}).format(at);
const nightly=flag+'\n🌙 **Täglich um 02:00**';
const managed=t=>String(t?.description??'').replaceAll('\r','').split('\n').slice(0,2).join('\n')===nightly;
const expired=r=>r.voluntary&&r.due<berlinDay(Date.now());
const decline=r=>'Freiwillige Aufgabe vom '+r.due.split('-').reverse().join('.')+' abgelehnt.';
export function bookingText(r,showTitle){
 const name=showTitle?r.title.replace(/\s+/gu,' ').trim():'';
 if(name&&r.voluntary)return name.slice(0,187).replace(/[\uD800-\uDBFF]$/,'').trimEnd()+' · '+r.due.split('-').reverse().join('.');
 if(!name)return 'Aufgabe erledigt · '+new Intl.DateTimeFormat('de-DE',{dateStyle:'short',timeStyle:'medium',timeZone:'Europe/Berlin'}).format(r.at);
 return name.length<=200?name:name.slice(0,199).replace(/[\uD800-\uDBFF]$/,'').trimEnd()+'…';
}
function receipts(admin,add){
 try{
  const key='ff11:paid:'+admin;
  const list=JSON.parse(localStorage.getItem(key)||'[]');
  if(!Array.isArray(list))return [];
  if(add)localStorage.setItem(key,JSON.stringify([add,...list].slice(0,500)));
  return list;
 }catch{return []}
}
export function awardMessage(child,family,title,amount){
 const name=child?.display_name;
 if(typeof name!=='string'||!name.trim()||name.trim()!==name||!/^[\p{L}\p{M}\p{N} .'-]+$/u.test(name))return null;
 const matches=family.filter(m=>m.display_name?.toLowerCase()===name.toLowerCase());
 if(matches.length!==1||matches[0].id!==child.id)return null;
 // Only the reward recipient should trigger a mention, even if a title contains @.
 const clean=title.replace(/@/g,'＠').replace(/\s+/gu,' ').trim();
 const short=Array.from(clean).length>115?Array.from(clean).slice(0,114).join('')+'…':clean;
 const text='@'+name+', du hast für „'+short+'“ '+amount+(amount===1?' Punkt':' Punkte')+' verdient! ⭐';
 return family.some(m=>m.id!==child.id&&m.display_name&&text.slice(1).toLowerCase().startsWith(m.display_name.toLowerCase())&&m.display_name.length>name.length)?null:text;
}
export function review(c,t,ctx){
 const {user,family,ledger,history,now}=ctx;
 const child=family.find(m=>m.id===c.person_user_id);
 const actor=family.find(m=>m.id===c.user_id);
 const spec=rewardSpec(t);
 const amount=spec.amount;
 const base='FF#'+c.task_id;
 const ref=valid(c.id)?base+'/E'+c.id:base;
 const stamp=String(c.completed_at??'');
 const at=/^\d{4}-\d\d-\d\d[T ]\d\d:\d\d:\d\d(\.\d+)?Z?$/.test(stamp)?Date.parse(stamp.replace(' ','T').replace(/Z?$/,'Z')):NaN;
 const who=actor?.family_role==='child'?actor:child;
 const name=who?.display_name;
 const recipient=typeof name==='string'&&/^[\p{L}\p{M}\p{N} .'-]+$/u.test(name)&&family.filter(m=>m.display_name?.toLowerCase()===name.toLowerCase()).length===1?name:null;
 const voluntary=String(t?.description??'').split(/\r?\n/)[0]===flag;
 const result={night:managed(t),voluntary,due:t?.due_date,publicTitle:t?.visibility==='all',event:c.id,recurring:!!t?.is_recurring,recipient,child,actor,amount,ref,at,title:t?.title||'Aufgabe',id:c.task_id};
 const stop=(reason,state='check')=>({...result,reason,state});
 if(!valid(c.task_id)||!t||t.id!==c.task_id)return stop('Aufgabendetails fehlen.');
 if(!valid(c.id))return stop('Erledigungs-ID fehlt.');
 if((voluntary&&receipts(user.id).some(x=>String(x).startsWith(base+'/E')))||receipts(user.id).includes(ref)||ledger.some(l=>reference(l)===ref))return stop('Für diese Erledigung bereits gebucht','paid');
 if(ledger.some(l=>l?.task_id===t.id))return stop('Native Buchung gefunden · Verlauf prüfen','paid');
 const legacy=ledger.filter(l=>l?.reason===base);
 for(const l of legacy){
  const when=typeof l.created_at==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(l.created_at)?Date.parse(l.created_at):NaN;
  if(!Number.isFinite(when)||!Number.isFinite(at)||when===at)return stop('Alte Buchung zeitlich unklar · Verlauf prüfen');
  if(when>at)return stop('Frühere Freigabe gefunden · Verlauf prüfen','paid');
 }
 result.prior=legacy.length>0||ledger.some(l=>reference(l)?.startsWith(base+'/E'));
 if(c.source===null&&child&&valid(child.id)&&(child.role==='admin'&&child.family_role!=='child'||['mom','mum','dad','mother','father','parent','adult'].includes(child.family_role))&&(c.done_by_user_id??c.user_id)===child.id&&c.user_id===child.id)
  return {...stop('Von einem Erwachsenen erledigt · keine Freigabe nötig','other'),amount:0};
 if(spec.reason)return stop(spec.reason);
 if(!amount&&!spec.checkOnly)return stop('Ohne Punktezeile','other');
 if(t.points!==0)return stop('Native Punkte aktiv oder unbekannt. Doppelbuchung möglich.');
 if(t.created_by!==user.id||t.locked!==1)return stop('Nur eigene, gesperrte Aufgaben.');
 if(t.status!=='done'||t.archived_at!=null)return stop('Nicht abgeschlossen oder archiviert.');
 if(c.source!==null||!child||!valid(child.id)||child.family_role!=='child'||(c.done_by_user_id??c.user_id)!==child.id)return stop('Kein eindeutig erfasstes Kind.');
 if(history.filter(h=>h.task_id===t.id).length!==1)return stop('Mehrere Abschlüsse derselben Aufgabe.');
 if(!Number.isFinite(at)||!Number.isFinite(now)||now<at)return stop('Zeitpunkt unklar oder in der Zukunft.');
 let warning='';
 if(voluntary){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(result.due)||!Number.isFinite(Date.parse(result.due))||new Date(result.due).toISOString().slice(0,10)!==result.due)return stop('Freiwillig · Fälligkeit fehlt oder ist ungültig.');
  const day=berlinDay(at), fmt=d=>d.split('-').reverse().join('.');
  const issues=[];
  if(day!==result.due)issues.push('Fällig am '+fmt(result.due)+', abgehakt am '+fmt(day)+'.');
  if(result.night){
   if(result.recurring||t.recurrence_rule||t.recurrence_from_completion||t.start_date!==result.due)return stop('Tageswechsel · Startdatum und Wiederholung prüfen.');
   if(day<result.due)return stop('Vor dem geplanten Tag erledigt · keine Gutschrift.');
  }else if(!result.recurring||t.recurrence_rule!=='FREQ=DAILY')issues.push('Keine reguläre tägliche Serie.');
  else if(!t.recurrence_from_completion)issues.push('Wiederholung ab Erledigung ist aus.');
  warning=issues.join(' ');
  if(warning&&spec.checkOnly)return stop(warning);
 }
 if(spec.checkOnly)return {...result,checkOnly:true,state:'ready',reason:'Zur Prüfung · ohne Punkte'};
 if(ledger.length>=500||ledger.some(l=>!l||!Object.hasOwn(l,'reason')||!Object.hasOwn(l,'task_id')))return stop('Punkteverlauf möglicherweise unvollständig.');
 const title=bookingText(result,true),neutral=bookingText(result,false);
 for(const l of ledger){
  if(l.type!=='bonus'||l.user_id!==child.id||l.task_id!=null)continue;
  if(l.reason!==title&&l.reason!==neutral)continue;
  const time=Date.parse(l.created_at);
  if(!Number.isFinite(time))return stop('Buchungszeit unklar · Verlauf prüfen');
  if(!voluntary&&time<Math.floor(at/1000)*1000){result.prior=true;continue}
  if(l.delta!==amount||!voluntary&&history.some(h=>h.id!==c.id&&h.person_user_id===child.id&&h.title===t.title&&l.reason===title))
   return stop('Ähnliche Gutschrift vorhanden · Verlauf prüfen');
  return stop('Passende Gutschrift gefunden · Verlauf prüfen','paid');
 }
 if(warning)return {...stop(warning),manual:true,notice:awardMessage(child,family,result.title,amount)};
 return {...result,notice:awardMessage(child,family,result.title,amount),state:'ready',reason:'Zur Prüfung · '+spec.source};
}
async function request(path,options={}){
 const response=await fetch('/api/v1'+path,{credentials:'same-origin',cache:'no-store',redirect:'error',...options});
 if(!response.ok)throw Error('Yuvomi meldet HTTP '+response.status+'. Bitte Rechte und Verlauf prüfen.');
 return response;
}
async function get(path){return (await request(path)).json()}
const MODULE_ID='familienfreigaben';
export async function assertEnabled(){
 const list=(await get('/modules?admin=1')).data;
 const m=Array.isArray(list)&&list.find(x=>x?.id===MODULE_ID);
 if(m?.enabled!==true||m.status!=='enabled')throw Error('Modul inaktiv oder Status unklar. Bitte in Yuvomi unter „Eigene Module“ prüfen.');
}
export async function disableModule(expectedAdmin){
 const me=await get(routes.me);
 if(!valid(expectedAdmin)||me.user?.role!=='admin'||me.user.id!==expectedAdmin||!me.csrfToken)throw Error('Admin-Sitzung erforderlich.');
 const res=await request('/modules/'+MODULE_ID,{method:'PATCH',headers:{'Content-Type':'application/json','X-CSRF-Token':me.csrfToken},body:JSON.stringify({enabled:false})});
 const m=(await res.json()).data;
 if(m?.id!==MODULE_ID||m.enabled!==false)throw Error('Deaktivierung nicht bestätigt.');
}
async function snapshot(){
 const me=await get(routes.me);
 if(me.user?.role!=='admin'||!valid(me.user.id))throw Error('Diese Ansicht ist für Administratoren vorgesehen.');
 await assertEnabled();
 const [res,f,l]=await Promise.all([request(routes.history),get(routes.family),get(routes.ledger)]);
 const h=await res.json();
 return {user:me.user,csrf:me.csrfToken,history:rows(h),ledger:rows(l),family:rows(f),now:Date.parse(res.headers.get('Date'))+999};
}
async function detail(id){
 if(!valid(id))return null;
 return (await get('/tasks/'+id)).data;
}
function signoff(r){
 const when=new Date(r.at).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'medium',timeZone:'Europe/Berlin'});
 return '✓ Freigegeben · Erledigung vom '+when;
}
async function inspect(c,t,ctx,manual=false){
 const r=review(c,t,ctx);
 if(r.manual){
  const checked=await inspectDaily({...r,state:'ready'},ctx);
  if(checked.state!=='ready'){delete checked.manual;return checked}
  return manual?checked:r;
 }
 return inspectDaily(r,ctx);
}
async function inspectDaily(r,ctx){
 if(!r.checkOnly&&!(r.voluntary&&r.state==='ready'))return r;
 try{
  const comments=rows(await get('/tasks/'+r.id+'/comments'));
  if(r.voluntary){
   for(const m of comments){
    if(m.user_id!==ctx.user.id||m.task_id!==r.id)continue;
    if(m.comment?.startsWith('@')&&m.comment.includes(', '+decline(r)))return {...r,state:'other',reason:'Abgelehnt'};
    if(r.notice&&m.comment===r.notice)return {...r,state:'paid',reason:'Bereits gutgeschrieben'};
   }
   if(!r.checkOnly)return r;
  }
  if(comments.some(m=>m.user_id===ctx.user.id&&m.task_id===r.id&&m.comment===signoff(r)))return {...r,state:'other',reason:'Freigegeben · ohne Punkte'};
  return r;
 }catch{return {...r,state:'check',reason:'Freigabekommentare nicht abrufbar.'}}
}
async function approveOnly(old,admin){
 const {ctx,fresh:r}=await verified(old,admin);
 if(!r.checkOnly||r.amount!==0)throw Error('Aufgabe wurde verändert.');
 const comment=signoff(r);
 const response=await write('/tasks/'+r.id+'/comments','POST',{comment},ctx,'ff-approve-'+r.id+'-'+r.event);
 const row=(await response.json()).data;
 if(response.status!==201||row?.task_id!==r.id||row.comment!==comment)throw Error('Kommentar nicht bestätigt.');
}
async function verified(old,adminId){
 if(old.state!=='ready')throw Error('Keine offene Prüfung.');
 const ctx=await snapshot();
 const c=ctx.history.find(x=>x.task_id===old.id);
 if(!c||ctx.user.id!==adminId||!ctx.csrf)throw Error('Sitzung oder Verlauf geändert.');
 const task=await detail(old.id);
 const fresh=await inspect(c,task,ctx,!!old.manual);
 if(fresh.manual!==old.manual||old.manual&&fresh.reason!==old.reason)throw Error('Die Erledigung hat sich geändert.');
 if(fresh.night!==old.night||fresh.voluntary!==old.voluntary||fresh.due!==old.due||fresh.state!=='ready'||fresh.notice!==old.notice||fresh.child.id!==old.child.id||fresh.at!==old.at||fresh.amount!==old.amount||fresh.title!==old.title||fresh.actor?.id!==old.actor?.id||fresh.publicTitle!==old.publicTitle||fresh.prior!==old.prior||fresh.event!==old.event||fresh.recipient!==old.recipient||fresh.recurring!==old.recurring)throw Error('Die Erledigung hat sich geändert.');
 await assertEnabled();
 return {ctx,fresh};
}
function write(path,method,payload,ctx,key){
 const headers={'Content-Type':'application/json','X-CSRF-Token':ctx.csrf};
 if(key)headers['Idempotency-Key']=key;
 return request(path,{method,headers,body:JSON.stringify(payload)});
}
export async function pay(old,adminId,confirmed=false,showTitle=old.publicTitle){
 if(!confirmed)throw Error('Gutschrift gesperrt.');
 const {ctx,fresh:r}=await verified(old,adminId);
 if(!r.amount||r.checkOnly)throw Error('Keine Punkte vorgesehen.');
 const res=await write('/rewards/bonus','POST',{user_id:r.child.id,delta:r.amount,reason:bookingText(r,showTitle)},ctx,r.voluntary?'ff-daily-'+r.id:'familienfreigaben-task-'+r.id+'-event-'+r.event);
 if(res.status!==201)throw Error('Unklare Antwort.');
 const booked=(await res.json()).data;
 if(booked?.user_id!==r.child.id||!Number.isFinite(booked.balance))throw Error('Buchung nicht eindeutig bestätigt.');
 receipts(adminId,r.ref);
 if(res.headers.get('Idempotent-Replayed')==='true')return 'Bereits gebucht. Keine erneute Nachricht.';
 if(!r.notice)return 'Punkte gutgeschrieben. Kein Kommentar, weil der Name nicht eindeutig ist.';
 try{
  await assertEnabled();
  const response=await write('/tasks/'+r.id+'/comments','POST',{comment:r.notice},ctx,'familienfreigaben-notice-'+r.id+'-event-'+r.event);
  const row=(await response.json()).data;
  if(response.status===201&&row?.task_id===r.id&&row.comment===r.notice)return '';
 }catch{ /* The credit is final even when the comment fails. */ }
 return 'Punkte gutgeschrieben. Kommentar nicht bestätigt. Bitte nur den Kommentar prüfen.';
}
export function message(r,reason){
 const note=reason.trim()||'Bitte sieh dir die Aufgabe noch einmal an.';
 if(!r.recipient||/@/.test(note)||note.length>180)throw Error('Eindeutiger Name und höchstens 180 Zeichen ohne @ erforderlich.');
 if(expired(r))return '@'+r.recipient+', '+decline(r)+(reason.trim()?' '+reason.trim():'');
 return '@'+r.recipient+', bitte nachbessern. '+note;
}
export async function sendBack(old,adminId,reason,confirmed=false){
 if(!confirmed)throw Error('Rückgabe gesperrt.');
 const {ctx,fresh:r}=await verified(old,adminId);
 if(r.voluntary&&expired(r)!==(r.due<berlinDay(ctx.now)))throw Error('Tageswechsel. Bitte Uhrzeit prüfen und neu laden.');
 const comment=message(r,reason);
 const path='/tasks/'+r.id;
 if(expired(r)){
  const res=await write(path+'/comments','POST',{comment},ctx,'ff-decline-'+r.id);
  if(res.status!==201||(await res.json()).data?.comment!==comment)throw Error('Ablehnung nicht bestätigt.');
  return true;
 }
 const result=await (await write(path+'/status','PATCH',{status:'open'},ctx)).json();
 if(result?.data?.status!=='open'||result.data.id!==r.id)throw Error('Öffnung nicht bestätigt.');
 try{
  await assertEnabled();
  const task=await detail(r.id);
  if(task?.status!=='open'||task.id!==r.id)return false;
  const response=await write(path+'/comments','POST',{comment},ctx);
  return response.status===201;
 }catch{return false}
}
function repeatWhileVisible(root,context,fn){
 const stop=()=>{clearInterval(timer);document.removeEventListener('visibilitychange',wake)};
 const wake=()=>{
  if(!root.isConnected||context.signal?.aborted){stop();return}
  if(!document.hidden&&!root.querySelector('dialog[open]'))void fn();
 };
 const timer=setInterval(wake,30000);
 document.addEventListener('visibilitychange',wake);
 context.signal?.addEventListener('abort',stop,{once:true});
}
function seen(key){
 try{return localStorage.getItem(key)==='1'}catch{return false}
}
function remember(key){
 try{localStorage.setItem(key,'1')}catch{}
}
export function feedback(task,comments,user){
 const prefix='@'+user.display_name+', bitte nachbessern. ';
 const suffix=' [FF#'+task.id+']';
 const last=comments.filter(x=>x.user_id===task.created_by&&x.task_id===task.id&&/^@[^@]+?, bitte nachbessern\. /u.test(x.comment)).at(-1);
 if(last&&String(task.description||'').split(/\r?\n/)[0]===flag&&last.created_at){
  const at=Date.parse(String(last.created_at).replace(' ','T').replace(/^(.*\d\d:\d\d:\d\d(?:\.\d+)?)$/,'$1Z'));
  if(Number.isFinite(at)&&berlinDay(at)<task.due_date)return null;
 }
 if(!last||!last.comment.startsWith(prefix)||!valid(last.id))return null;
 return {text:last.comment.slice(prefix.length,last.comment.endsWith(suffix)?-suffix.length:undefined),title:task.title,id:task.id,key:'ff06:seen:'+user.id+':'+task.id+':'+last.id};
}
export function renderWidget(container,context={}){
 return mount(container,context,true);
}
export function render(container,context={}){
 return mount(container,context,false);
}
async function mount(container,context,widget){
 if(widget){
  container.innerHTML='<section class="ff-panel ff-tile"><a href="/m/familienfreigaben"><strong class="u-card-title">Rückmeldungen</strong></a></section>';
  if(!document.getElementById('ff230-css')){
   const css=document.createElement('link');
   css.id='ff230-css';css.rel='stylesheet';css.href=new URL('./style-2.3.0.css',import.meta.url).href;document.head.append(css);
  }
 }else
 container.innerHTML='<header class="page-toolbar page-toolbar--narrow"><h1 class="page-toolbar__title"><span class="ff-heading-icon" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 6 2 2 4-4M13 6h8M3 13l2 2 4-4M13 13h8M3 20l2 2 4-4M13 20h8"/></svg></span>Freigaben</h1></header><div class="app-page__body"><section class="page-section page-measure ff-panel"></section></div>';
 const root=container.querySelector('.ff-panel');
 function el(parent,tag,txt='',cls=''){
  const n=document.createElement(tag);n.className=[cls,({strong:'u-row-title',small:'u-meta',h2:'u-section-title',label:'u-meta',summary:'u-row-title',p:'u-meta'})[tag]].filter(Boolean).join(' ');n.textContent=txt;parent.append(n);return n;
 }
 function button(parent,title,fn,active=false){
  const b=el(parent,'button',title,'btn '+(active?'btn--primary':'btn--secondary')+(parent.closest('dialog')?'':' btn--sm'));b.type='button';b.onclick=fn;return b;
 }
 function dialog(title){
  const d=el(root,'dialog');d.setAttribute('aria-label',title);
  el(d,'h2',title);d.onclose=()=>d.remove();return d;
 }
 function taskLink(parent,item){
  const a=el(parent,'a','Aufgabe öffnen');a.href='/tasks?open='+item.id;return a;
 }
 const status=el(root,'p','Sitzung wird geprüft …');status.setAttribute('role','status');
 let me;
 try{me=(await get(routes.me)).user;if(!valid(me?.id))throw Error()}catch{status.textContent='Bitte erneut anmelden.';return}
 if(widget&&context.user?.id!=null&&context.user.id!==me.id){root.replaceChildren();return}
 if(widget&&me.role==='admin'){
  root.firstElementChild.textContent='Familienfreigaben';
  status.textContent='Aufgaben prüfen und zurückgeben';
  const a=el(root,'a','Freigaben öffnen');a.href='/m/familienfreigaben';return;
 }
 if(me.role!=='admin'){
  const list=el(root,'div','','ff-box');
  let reading=false;
  async function inbox(){
   if(reading||!root.isConnected||root.querySelector('dialog[open]'))return;reading=true;
   try{
    if((await get(routes.me)).user.id!==me.id)throw Error();
    const tasks=rows(await get('/tasks?status=open&include_future=1')).filter(t=>valid(t.id)&&t.status==='open'&&t.locked===1&&(rewardSpec(t).amount||rewardSpec(t).checkOnly));
    const messages=[];let failed=0;
    while(tasks.length){
     if(context.signal?.aborted)return;
     const batch=await Promise.all(tasks.splice(0,4).map(async t=>{
      try{return feedback(t,rows(await get('/tasks/'+t.id+'/comments')),me)}catch{failed++;return null}
     }));
     messages.push(...batch.filter(Boolean));
    }
    if(!root.isConnected||context.signal?.aborted)return;
    if(messages.length&&(await get(routes.me)).user.id!==me.id)throw Error();
    list.replaceChildren();
    status.textContent=(messages.length?'Noch einmal anschauen':'Keine offene Rückmeldung.')+(failed?' Einige Kommentare waren nicht abrufbar.':'');
    if(widget&&messages.length)status.textContent=messages.length+' offen · '+messages[0].title;
    for(const m of widget?[]:messages){
     const row=el(list,'div','','ff-row'),body=el(row,'div','','ff-main');
     el(body,'strong',m.title);el(body,'p',m.text);taskLink(row,m);
    }
    const unread=messages.filter(m=>!seen(m.key));
    if(unread.length&&!document.hidden&&root.isConnected&&!document.querySelector('dialog[open], [aria-modal="true"]')&&(!widget||root.getClientRects().length)){

     const d=dialog('Bitte noch einmal nachbessern');
     for(const m of unread){el(d,'strong',m.title);el(d,'p',m.text);taskLink(d,m).onclick=()=>remember(m.key)}
     button(el(d,'div','','ff-tabs'),'Verstanden',()=>{unread.forEach(m=>remember(m.key));d.close()},true);
     d.showModal();
    }
   }catch{list.replaceChildren();status.textContent='Rückmeldungen konnten nicht geladen werden. Bitte neu laden.'}
   finally{reading=false}
  }
  if(widget){list.hidden=true;const a=el(root,'a','Alle ansehen');a.href='/m/familienfreigaben'}
  else button(root,'Aktualisieren',inbox);
  repeatWhileVisible(root,context,inbox);
  if(widget){void inbox();return}
  await inbox();return;
 }
 let busy=false,items=[],view='ready',adminId=me.id;
 const create=button(el(container.querySelector('.page-toolbar'),'div','','page-toolbar__actions'),'+ Aufgabe',()=>{if(!root.querySelector('dialog[open]'))openCreator()},true);
 create.classList.add('ff-new');
 const tabs=el(root,'div','','ff-tabs'),box=el(root,'div','','ff-box');
 const help=el(root,'details');el(help,'summary','Einstellungen und Notizvorlage');
 el(help,'p','Über „+ Aufgabe“ wird die passende Zeile automatisch ergänzt. Im Yuvomi-Aufgabendialog die Bearbeitung sperren, das Punktefeld auf 0 setzen und für die Freigabe genau eine der folgenden Zeilen in die Notiz kopieren.');
 function template(label,value){
  const row=el(help,'div','','ff-template');
  const text=el(row,'div');el(text,'strong',label);
  const example=el(text,'code',value);example.tabIndex=0;
  const copy=button(row,'Kopieren',async()=>{
   try{await navigator.clipboard.writeText(value);copy.textContent='Kopiert'}
   catch{example.focus();const range=document.createRange();range.selectNodeContents(example);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);copy.textContent='Manuell kopieren'}
   setTimeout(()=>copy.textContent='Kopieren',2200);
  });
  copy.setAttribute('aria-label',label+' kopieren');
 }
 template('Freigabe mit einem Punkt','⭐ **1 Punkt**');
 template('Freigabe mit mehreren Punkten (2–99)','⭐ **2 Punkte**');
 template('Freigabe ohne Punkte','🔍 **Freigabe**');
 el(help,'p','Für getrennte Aufgaben pro Kind nutze „+ Aufgabe“ und „Jeder muss die Aufgabe erledigen“. Eine Notiz allein legt keine Einzelaufgaben an.');
 const formatting=el(help,'details');el(formatting,'summary','Markdown für den Aufgabentext');
 template('Fett','**Wichtig**');
 template('Kursiv','*Bitte auch unter dem Bett nachsehen.*');
 template('Überschrift','## Zimmer aufräumen');
 template('Liste','- Kleidung wegräumen\n- Boden saugen');
 template('Nummerierte Liste','1. Tisch abräumen\n2. Tisch abwischen');
 template('Link','[Anleitung](https://example.org)');
 template('Freiwillig · erste zwei Zeilen der Notiz',nightly);
 el(help,'p','Am einfachsten über „+ Aufgabe“ anlegen. Startdatum gleich Fälligkeit, keine Yuvomi-Wiederholung. Home Assistant legt ab 02:00 Uhr die nächste Aufgabe an. Zum Beenden beide Steuerzeilen der offenen Aufgabe entfernen.');
 el(help,'small','Aktualisierung alle 30 Sekunden bei sichtbarer Ansicht. Deaktivieren gilt für den ganzen Haushalt.');
 el(help,'p','Yuvomi-Kontonummer für den HA-Tageswechsel · '+me.id);
 const migration=el(help,'div');
 const candidates=el(migration,'div');
 const eligible=t=>t?.created_by===me.id&&t.locked===1&&t.points===0&&['open','in_progress'].includes(t.status)&&!t.archived_at&&!t.parent_task_id&&t.is_recurring===1&&t.recurrence_from_completion===1&&t.recurrence_rule==='FREQ=DAILY'&&t.start_date&&t.start_date===t.due_date&&!t.due_time&&!t.rotation_mode&&!t.target_caldav_account_id&&!t.subtasks?.length&&!t.subtask_total&&!t.document_count&&!t.documents?.length&&!t.has_reminder&&!t.countdown&&String(t.description).split(/\r?\n/)[0]===flag&&!managed(t);
 el(migration,'p','Bestehende freiwillige Serien einzeln umstellen. Erst Tageswechsel 2.3.0 installieren. Die aktuelle Aufgabe behält ihr Datum. Die nächste entsteht erst nachts. Verwende das Konto des HA-Tokens.');
 button(migration,'Freiwillige Serien suchen',async()=>{
  candidates.replaceChildren();
  try{
   const tasks=rows(await get('/tasks?status=open&status=in_progress&include_future=1')).filter(eligible);
   if(!tasks.length)el(candidates,'p','Keine passenden eigenen Serien gefunden.');
   for(const t of tasks){
    const row=el(candidates,'div','','ff-row');
    const names=(t.assigned_users||[]).map(u=>u.display_name).join(', ');
    el(row,'span',t.title+' · '+names+' · '+t.due_date);
    const change=button(row,'Auf 02:00 umstellen',async()=>{
     if(!window.confirm('„'+t.title+'“ auf den HA-Tageswechsel umstellen? Die automatische Wiederholung in Yuvomi wird ausgeschaltet.'))return;
     change.disabled=true;
     try{
      const auth=await get(routes.me);
      if(auth.user?.id!==me.id||auth.user.role!=='admin'||!auth.csrfToken)throw Error('Bitte neu anmelden.');
      await assertEnabled();
      const x=await detail(t.id);
      if(!eligible(x)||x.id!==t.id||x.title!==t.title||x.description!==t.description||x.due_date!==t.due_date||JSON.stringify(x.assigned_users?.map(a=>a.id))!==JSON.stringify(t.assigned_users?.map(a=>a.id)))throw Error('Aufgabe geändert oder ungeeignet.');
      const description=nightly+x.description.slice(flag.length);
      const data=(await (await write('/tasks/'+x.id,'PUT',{description,is_recurring:0,recurrence_rule:null,recurrence_from_completion:0},{csrf:auth.csrfToken})).json()).data;
      if(data?.id!==x.id||!managed(data)||data.is_recurring||data.recurrence_rule||data.recurrence_from_completion||data.status!==x.status)throw Error('Änderung nicht bestätigt.');
      change.textContent='Umgestellt';
     }catch(e){change.textContent=e.message+' Bitte erneut prüfen.'}
    });
   }
  }catch{el(candidates,'p','Aufgaben konnten nicht geladen werden.')}
 });
 migration.append(candidates);
 const controls=el(help,'div','','ff-tabs');
 const logKey='ff06:history:'+me.id;
 function log(){
  try{return JSON.parse(localStorage.getItem(logKey)||'[]').filter(x=>valid(x.id))}catch{return []}
 }
 function record(r,label){
  try{localStorage.setItem(logKey,JSON.stringify([{id:r.id,label,when:Date.now()},...log()].slice(0,100)))}catch{}
 }
 async function openCreator(){
  const d=dialog('Neue Aufgabe');d.classList.add('ff-editor');
  const head=el(d,'div','','ff-head');head.append(d.querySelector('h2'));
  let saving=false;
  d.oncancel=e=>{if(saving)e.preventDefault()};
  const close=button(head,'×',()=>{if(!saving)d.close()});close.setAttribute('aria-label','Schließen');
  const loading=el(d,'p','Personen und Kategorien werden geladen …');
  d.showModal();
  let meta,targets,family;
  try{
   const [m,sy,f]=await Promise.all([get('/tasks/meta/options'),get('/tasks/sync-targets').catch(()=>null),get(routes.family)]);
   meta=m.data??m;targets=sy?.data?.caldav??[];family=rows(f);
   if(!Array.isArray(meta.users)||!meta.categories?.length)throw Error();
  }catch{loading.textContent='Aufgabendaten fehlen. Bitte prüfe deine Aufgabenrechte und öffne das Fenster erneut.';return}
  if(!d.open||!root.isConnected)return;
  loading.remove();
  const form=el(d,'form'),pane=el(form,'div','','ff-pane'),foot=el(form,'footer');
  const msg=el(foot,'small');msg.setAttribute('role','alert');
  const actions=el(foot,'div','','ff-actions');
  const cancel=button(actions,'Abbrechen',()=>d.close()),submit=el(actions,'button','Hinzufügen','btn btn--primary');
  submit.type='submit';form.noValidate=true;
  const f={},people=new Map(),selected=new Set();
  function field(parent,name,label,type='text',opts){
   const wrap=el(parent,'div','','ff-field');
   const lab=el(wrap,'label',label,'label');lab.htmlFor='ff-'+name;
   const node=el(wrap,opts?'select':type==='textarea'?'textarea':'input','','input');
   node.id=lab.htmlFor;node.name=name;f[name]=node;
   if(opts)for(const [v,k] of opts)node.add(new Option(k,v));
   else if(type!=='textarea')node.type=type;
   return node;
  }
  function sw(parent,name,title){
   const row=el(parent,'label','','ff-switch');el(row,'span',title);
   const n=f[name]=el(row,'input');n.name=name;n.type='checkbox';n.setAttribute('role','switch');return n;
  }
  const grid=p=>el(p,'div','','ff-grid');
  const title=field(pane,'title','Titel');title.maxLength=200;title.placeholder='Was ist zu tun?';title.required=true;
  const dates=grid(pane);field(dates,'due','Fälligkeit','date');field(dates,'time','Uhrzeit','time');
  const members=el(pane,'div');el(members,'div','Zugewiesen an','label');
  const chips=el(members,'div','','ff-people');
  for(const u of meta.users.filter(x=>valid(x.id))){
   const chip=button(chips,'',()=>{
    if(selected.has(u.id))selected.delete(u.id);else selected.add(u.id);
    chip.setAttribute('aria-pressed',String(selected.has(u.id)));refresh();
   });chip.setAttribute('aria-pressed','false');chip.className='ff-chip';
   const dot=el(chip,'span',u.display_name.slice(0,1).toUpperCase(),'ff-avatar');dot.setAttribute('aria-hidden','true');
   if(/^#[a-f0-9]{6}$/i.test(u.avatar_color)){
    dot.style.backgroundColor=u.avatar_color;
    const [r,g,b]=u.avatar_color.slice(1).match(/../g).map(x=>parseInt(x,16));
    dot.style.color=r*.299+g*.587+b*.114>150?'#111':'white';
   }
   chip.append(u.display_name);people.set(u.id,u.display_name);
  }
  const cats={household:'Haushalt',school:'Schule',shopping:'Einkauf',repair:'Reparatur',health:'Gesundheit',finance:'Finanzen',leisure:'Freizeit',misc:'Sonstiges'};
  const pair=grid(pane);
  field(pair,'priority','Priorität','',[['none','Keine'],['low','Niedrig'],['medium','Mittel'],['high','Hoch'],['urgent','Dringend']]);
  const category=field(pair,'category','Kategorie','',meta.categories.map(c=>[c.key,c.label_key?(cats[c.key]||c.name||c.key):(c.name||cats[c.key]||c.key)]));
  if(meta.categories.some(c=>c.key==='misc'))category.value='misc';
  const options=el(pane,'section','','ff-options');
  const score=el(options,'div','','ff-score');const label=el(score,'label','Punkte','u-row-title');label.htmlFor='ff-score';
  const step=el(score,'div','','ff-step');
  const minus=button(step,'−',()=>bump(-1));minus.setAttribute('aria-label','Einen Punkt weniger');
  const points=f.score=el(step,'input');Object.assign(points,{id:'ff-score',name:'score',type:'number',min:'0',max:'99',step:'1',value:'0',required:true,inputMode:'numeric'});
  const plus=button(step,'+',()=>bump(1));plus.setAttribute('aria-label','Einen Punkt mehr');
  function bump(n){points.value=String(Math.max(0,Math.min(99,Math.trunc(+points.value)+n)));refresh()}
  sw(options,'each','Jeder muss die Aufgabe erledigen');
  sw(options,'voluntary','Freiwillige Aufgabe');
  sw(options,'check','Freigabe erforderlich');
  const hint=el(options,'small');hint.setAttribute('aria-live','polite');
  const note=field(pane,'note','Notiz','textarea');note.placeholder='Optionale Details …';note.rows=3;note.maxLength=5000;
  const preview=el(note.parentNode,'small','','ff-preview');
  const more=el(pane,'details');el(more,'summary','Weitere Angaben');
  const extra=el(more,'div','','ff-extra');
  const first=grid(extra);field(first,'start','Startdatum','date');field(first,'status','Status','',[['open','Offen'],['in_progress','In Bearbeitung']]);
  const tags=field(extra,'tags','Tags');tags.placeholder='Mit Komma trennen';const dl=el(extra,'datalist');dl.id='ff-tags-list';tags.setAttribute('list',dl.id);
  for(const entry of meta.tags||[])if(entry.tag)dl.append(new Option(entry.tag,entry.tag));
  const vis=field(extra,'visibility','Sichtbarkeit','',[['all','Alle Familienmitglieder'],['assignees','Nur Zugewiesene'],['private','Nur ich']]);
  const sync=field(extra,'sync','Erinnerungsliste','',[['','Nur lokal speichern'],...targets.map(x=>['caldav:'+x.accountId+'|'+x.listUrl,x.accountName+' · '+x.listName])]);
  sw(extra,'countdown','Auf der Übersicht herunterzählen');
  field(extra,'freq','Wiederholung','',[['','Keine'],['DAILY','Täglich'],['WEEKLY','Wöchentlich'],['MONTHLY','Monatlich'],['YEARLY','Jährlich']]);
  const repeat=el(extra,'div','','ff-extra'),cycle=grid(repeat);
  const number=field(cycle,'interval','Intervall','number');Object.assign(number,{min:'1',max:'999',value:'1',required:true});
  field(cycle,'until','Endet am (optional)','date');
  sw(repeat,'after','Ab Erledigung wiederholen');
  field(repeat,'rotate','Rotation','',[['','Ohne Rotation'],['round_robin','Ablösung']]);
  const order=el(repeat,'small');
  sw(extra,'remind','Erinnerung setzen');
  const reminder=field(extra,'offset','Erinnern','',[['15','15 Minuten vorher'],['30','30 Minuten vorher'],['60','1 Stunde vorher'],['180','3 Stunden vorher'],['1440','1 Tag vorher'],['morning','Am Fälligkeitstag um 09:00 Uhr']]);
  el(reminder.parentNode,'small','Für dein Konto, in der Zeitzone Europe/Berlin. Ohne Uhrzeit zählt der Vorlauf ab Tagesende.');
  el(extra,'small','Dokumente und Teilaufgaben kannst du nach dem Speichern in Yuvomi ergänzen.');
  let reviewWithPoints=true,reviewWithoutPoints=false,forced=false,oldVis='all';
  f.check.addEventListener('input',()=>{
   if(+points.value>0)reviewWithPoints=f.check.checked;
   else reviewWithoutPoints=f.check.checked;
  });
  function marker(){if(!f.check.checked)return '';return +points.value?'⭐ **'+(+points.value)+' Punkt'+(+points.value===1?'':'e')+'**':f.check.checked?'🔍 **Freigabe**':''}
  let saved=null;
  function refresh(){
   const daily=f.voluntary.checked;
   const controls=[f.freq,number,f.until,f.start,f.after,f.rotate,sync,f.remind,f.time,f.countdown];
   if(daily){
    if(!saved){
     saved=[...controls,f.due].map(x=>[x,x.value,x.checked]);
     if(!f.due.value)f.due.value=berlinDay(Date.now());
    }
    f.freq.value='';number.value='1';f.until.value=f.time.value=f.rotate.value=sync.value='';
    f.start.value=f.due.value;f.after.checked=false;f.countdown.checked=f.remind.checked=false;
   }else if(saved){
    for(const [x,v,k] of saved){x.value=v;if(x.type==='checkbox')x.checked=k}
    saved=null;
   }
   for(const x of controls)x.disabled=daily;
   const scored=+points.value>0;
   f.check.disabled=scored&&(daily||!f.each.checked&&selected.size>1);
   f.check.checked=f.check.disabled||(scored?reviewWithPoints:reviewWithoutPoints);
   if(f.each.checked!==forced){
    forced=f.each.checked;
    if(forced){oldVis=vis.value;vis.value='assignees';f.rotate.value='';sync.value=''}
    else vis.value=oldVis;
   }
   vis.disabled=forced;sync.disabled=f.rotate.disabled=forced||daily;if(forced)sync.value=f.rotate.value='';
   if(f.check.checked&&vis.value==='private')vis.value='assignees';
   vis.options[2].disabled=f.check.checked;
   minus.disabled=+points.value<=0;plus.disabled=+points.value>=99;
   const advice=[];
   if(forced)advice.push('Je Kind eine eigene Aufgabe, sichtbar für das jeweilige Kind und dich.');
   if(daily)advice.push('Nach dem Abhaken legt Home Assistant die nächste Aufgabe um 02:00 Uhr an. Ausgelassene Tage verfallen ohne Punkte. Erfordert Tageswechsel ab 2.3.0.');
   if(daily&&scored)advice.push('Punkte nur nach Freigabe.');
   else if(f.check.disabled)advice.push('Bei mehreren Zugewiesenen ist die Freigabe Pflicht. Nur das Kind, das die Aufgabe erledigt hat, erhält Punkte.');
   else if(f.check.checked)advice.push(scored?'Punkte gibt es erst nach deiner Freigabe.':'Du prüfst die Erledigung ohne Punktevergabe.');
   else if(scored){
    if(forced)advice.push('Yuvomi vergibt die Punkte beim Abhaken der jeweiligen Aufgabe.');
    else advice.push(selected.size?'Beim Abhaken erhält in der Regel die zugewiesene Person die Punkte.':'Beim Abhaken erhält die ausführende Person die Punkte, sofern sie am Punktesystem teilnimmt.');
   }
   hint.textContent=advice.join(' ');
   const lines=[daily?nightly:'',marker()].filter(Boolean).join(' · ');
   preview.textContent=lines?'Wird automatisch ergänzt: '+lines.replaceAll('**',''):'Markdown wird unterstützt.';
   submit.textContent=forced&&selected.size>1?selected.size+' Aufgaben anlegen':'Hinzufügen';
   repeat.hidden=!f.freq.value;reminder.parentNode.hidden=!f.remind.checked;
   number.previousElementSibling.textContent='Intervall in '+({DAILY:'Tagen',WEEKLY:'Wochen',MONTHLY:'Monaten',YEARLY:'Jahren'}[f.freq.value]||'Tagen');
   order.textContent=f.rotate.value?'Reihenfolge: '+[...selected].map(i=>people.get(i)).join(' → '):'';
  }
  form.addEventListener('input',refresh);form.addEventListener('change',refresh);refresh();title.focus();
  function fail(node,message){if(extra.contains(node))more.open=true;node.focus();throw Error(message)}
  function prepare(){
   refresh();
   const ids=[...selected],each=f.each.checked,repeat=!!f.freq.value,due=f.due.value,time=f.time.value;
   for(const node of [f.due,f.time,f.start,...(repeat?[f.until]:[])])if(!node.checkValidity())fail(node,'Bitte Datum oder Uhrzeit vervollständigen.');
   if(!title.value.trim())fail(title,'Bitte einen Titel eingeben.');
   if(!points.checkValidity())fail(points,'Bitte 0 bis 99 ganze Punkte eintragen.');
   if(each&&(!ids.length||ids.some(i=>!family.some(m=>m.id===i&&m.family_role==='child'))))fail(f.each,'Wähle für Einzelaufgaben ausschließlich Kinder aus.');
   if(vis.value==='assignees'&&!ids.length)fail(vis,'Für „Nur Zugewiesene“ bitte eine Person auswählen.');
   if(f.check.checked&&ids.length&&!ids.some(i=>family.some(m=>m.id===i&&m.family_role==='child')))fail(f.check,'Für die Freigabe muss ein Kind die Aufgabe erledigen können.');
   if(!due&&(repeat||f.remind.checked||f.countdown.checked||time))fail(f.due,'Bitte eine Fälligkeit auswählen.');
   if(due&&f.start.value>due)fail(f.start,'Das Startdatum liegt nach der Fälligkeit.');
   if(repeat&&!number.checkValidity())fail(number,'Bitte ein positives, ganzzahliges Intervall eingeben.');
   if(repeat&&f.until.value&&f.until.value<due)fail(f.until,'Das Ende liegt vor der ersten Fälligkeit.');
   if(repeat&&f.rotate.value&&ids.length<2)fail(f.rotate,'Für die Ablösung mindestens zwei Personen auswählen.');
   const labels=[...new Set(tags.value.split(',').map(s=>s.trim()).filter(Boolean))];
   if(labels.length>32||labels.some(x=>x.length>64||/^freigabe-/i.test(x)))fail(tags,'Maximal 32 Tags mit je 64 Zeichen. Alte Freigabe-Tags bitte entfernen.');
   if(f.voluntary.checked&&due<berlinDay(Date.now()))fail(f.due,'Bitte heute oder einen späteren Tag wählen.');
   const description=[f.voluntary.checked?nightly:'',note.value.trim(),marker()].filter(Boolean).join('\n\n');
   const parsed=rewardSpec({description});
   if(description.length>5000||parsed.reason||parsed.amount!==(f.check.checked?+points.value:0)||!!parsed.checkOnly!==(!+points.value&&f.check.checked)||/^(?:\s*[-+*]*\s*)(?:⭐|🔍|👥|🎯)/mu.test(note.value))fail(note,'Bitte Steuerzeilen entfernen, Markdown-Blöcke schließen und die Notiz unter 5000 Zeichen halten.');
   let rule=repeat?'FREQ='+f.freq.value:null;
   if(repeat&&+number.value>1)rule+=';INTERVAL='+Number(number.value);
   if(repeat&&f.until.value)rule+=';UNTIL='+f.until.value.replaceAll('-','');
   const body={title:title.value.trim(),description:description||null,category:category.value,priority:f.priority.value,tags:labels,status:f.status.value,points:f.check.checked?0:+points.value,locked:1,visibility:vis.value,start_date:f.start.value||null,due_date:due||null,due_time:time||null,countdown:+f.countdown.checked,is_recurring:+repeat,recurrence_rule:rule,recurrence_from_completion:+(repeat&&f.after.checked)};
   if(sync.value)body.sync_target=sync.value;
   if(repeat&&f.rotate.value){body.rotation_mode=f.rotate.value;body.rotation_pool=ids}
   const at=f.remind.checked?remindTime(due,time,reminder.value):null;
   return (each?ids.map(i=>[i]):[ids]).map(group=>({body:{...body,assigned_to:group},at,who:each?people.get(group[0]):''}));
  }
  function remindTime(due,time,value){
   if(value==='morning'&&time&&time<'09:00')fail(reminder,'09:00 Uhr liegt nach der Fälligkeit.');
   const wall=due+'T'+(value==='morning'?'09:00:00':time?time+':00':'23:59:59');
   const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin',dateStyle:'short',timeStyle:'medium',hourCycle:'h23'});
   const wanted=Date.parse(wall+'Z');let guess=wanted;
   for(let i=0;i<3;i++)guess+=wanted-Date.parse(fmt.format(guess).replace(' ','T')+'Z');
   if(fmt.format(guess).replace(' ','T')!==wall)fail(reminder,'Diese Uhrzeit gibt es wegen der Zeitumstellung nicht.');
   return new Date(guess-(value==='morning'?0:+value*60000)).toISOString().slice(0,19);
  }
  let jobs=null,index=0,key='',notices=[];
  const requestId=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
  const banner=el(root,'div','','ff-created');root.insertBefore(banner,tabs);banner.hidden=true;
  const results=el(foot,'div','','ff-created');results.hidden=true;
  d.addEventListener('close',()=>{if(banner.hidden)banner.remove()});
  form.onsubmit=async e=>{
   e.preventDefault();if(saving)return;
   msg.textContent='';
   if(!jobs)try{
    const planned=prepare();
    if(planned.some(({body})=>body.points>0&&(body.assigned_to.length>1||body.rotation_pool?.length>1)))throw Error('Gemeinsame Punkteaufgaben benötigen eine Freigabe.');
    key=requestId();jobs=planned;
   }catch(err){msg.textContent=err.message;return}
   saving=true;cancel.disabled=close.disabled=submit.disabled=true;pane.inert=true;
   try{
    while(index<jobs.length){
     const job=jobs[index];
     submit.textContent='Speichern …';
     const auth=await get(routes.me);
     if(auth.user?.id!==adminId||auth.user.role!=='admin'||!auth.csrfToken)throw Error('Bitte neu anmelden.');
     await assertEnabled();
     if(!d.isConnected||context.signal?.aborted)return;
     const ctx={csrf:auth.csrfToken};
     const req=await write('/tasks','POST',job.body,ctx,'ff-create-'+key+'-'+index);
     const task=(await req.json()).data;
     if(req.status!==201||!valid(task?.id))throw Error('Speichern nicht bestätigt.');
     index++;
     const link=taskLink(results,task);link.textContent=job.body.title+(job.who?' · '+job.who:'');results.hidden=false;
     if(job.at)try{
      const reminderResult=await write('/reminders','POST',{entity_type:'task',entity_id:task.id,remind_at:job.at},ctx,'ff-remind-'+key+'-'+index);
      if(!reminderResult.ok)throw Error();
     }catch{notices.push('Erinnerung'+(job.who?' für '+job.who:'')+' nicht bestätigt. Bitte in der Aufgabe prüfen.')}
    }
    banner.hidden=false;el(banner,'strong',index===1?'Aufgabe angelegt':index+' Aufgaben angelegt');
    for(const n of notices)el(banner,'p',n);
    banner.append(...results.children);button(banner,'Ausblenden',()=>banner.remove());d.close();
   }catch(err){
    msg.textContent=index+' von '+jobs.length+' bestätigt. '+err.message+' '+notices.join(' ')+' Vor neuem Anlegen die Aufgabenliste prüfen.';
    submit.textContent='Erneut versuchen';cancel.textContent='Schließen';
   }finally{saving=false;cancel.disabled=close.disabled=submit.disabled=false}
  };
 }
 function decision(r,back){
  if(busy)return;
  const late=back&&expired(r);
  const d=dialog(late?'Vergangenen Tag ablehnen':back?'Zur Nachbesserung zurückgeben':r.checkOnly?'Aufgabe freigeben':'Punkte freigeben');
  el(d,'strong',r.title);
  if(r.prior)el(d,'p','Diese Aufgabe wurde schon einmal vergütet. Bitte prüfe, ob sie erneut erledigt wurde.','ff-note');
  let input,share,confirmDay;
  if(r.manual){
   el(d,'p',r.reason,'ff-note');
   const label=el(d,'label');
   confirmDay=el(label,'input');confirmDay.type='checkbox';
   label.append(' Ich habe den Termin geprüft und möchte diese Erledigung trotzdem vergüten. Eine vorzeitig erledigte Wiederholung wird dadurch nicht wieder geöffnet.');
  }
  if(back){
   if(late)el(d,'p','Der Termin ist vorbei. Nur die Ablehnung wird kommentiert. Der aktuelle Tag bleibt unverändert.');
   else el(d,'p','Die ursprüngliche Zuweisung bleibt erhalten. Alle bisher Zugewiesenen können die Aufgabe wieder erledigen.');
   if(r.recurring&&!late)el(d,'p','Serienaufgabe: Yuvomi kann beim Öffnen die nächste offene Wiederholung entfernen. Prüfe vorher, ob dort schon Änderungen vorliegen.','ff-note');
   const label=el(d,'label','Hinweis für '+r.recipient+' (optional)');
   input=el(label,'textarea');input.maxLength=180;input.rows=3;input.placeholder='Bitte auch die Stuhlbeine abwischen.';
   el(d,'small','Alle mit Zugriff auf die Aufgabe sehen den Kommentar. Die Erwähnung richtet sich nur an '+r.recipient+'.');
   const preview=el(d,'p','','ff-note');
   input.oninput=()=>{try{preview.textContent=message(r,input.value)}catch(e){preview.textContent=e.message}};input.oninput();
  }else if(r.checkOnly){
   el(d,'p',r.child.display_name+' hat die Aufgabe erledigt. Die Freigabe wird als Kommentar gespeichert. Es werden keine Punkte gebucht.');
  }else{
   el(d,'p',r.child.display_name+' erhält '+r.amount+' P.');
   const label=el(d,'label');
   share=el(label,'input');share.type='checkbox';share.checked=r.publicTitle;
   label.append(' Aufgabentitel im Punkteverlauf der Familie anzeigen');
   if(!r.publicTitle)el(d,'small','Auch Personen ohne Zugriff auf diese Aufgabe können den Buchungstext lesen.');
   const preview=el(d,'p','','ff-note');
   share.onchange=()=>{preview.textContent=bookingText(r,share.checked)};share.onchange();
   el(d,'small','Aufgabenkommentar nach der Gutschrift · sichtbar für alle mit Zugriff auf die Aufgabe');
   el(d,'p',r.notice||'Keine Benachrichtigung möglich. Bitte den Anzeigenamen prüfen.','ff-note');
  }
  const buttons=el(d,'div','','ff-tabs');
  button(buttons,'Abbrechen',()=>d.close());
  const submit=button(buttons,late?'Ablehnen und kommentieren':back?'Öffnen und kommentieren':r.checkOnly?'Jetzt freigeben':'Jetzt gutschreiben',async()=>{
   if(busy)return;
   if(confirmDay&&!confirmDay.checked){confirmDay.focus();return}
   const note=input?.value||'';
   if(back&&expired(r)!==late){d.close();status.textContent='Tageswechsel. Bitte erneut öffnen.';return}
   if(back){try{message(r,note)}catch{input.focus();return}}
   d.close();
   busy=true;box.replaceChildren();status.textContent='Prüfe aktuellen Stand …';
   let text;
   try{
    if(back){
     const sent=await sendBack(r,adminId,note,true);
     text=sent?'':'Aufgabe offen. Kommentar unbestätigt, bitte in der Aufgabe prüfen.';
     record(r,sent?'Zurückgegeben':'Offen · Kommentar prüfen');
    }else{
     text=r.checkOnly?(await approveOnly(r,adminId),''):await pay(r,adminId,true,share.checked);record(r,'Freigegeben');
    }
   }catch(e){text='Aktion unbestätigt. '+e.message+' Vor Wiederholung Aufgabe und Verlauf prüfen.'}
   finally{busy=false}
   await load(text);
  },true);
  if(confirmDay){submit.disabled=true;confirmDay.onchange=()=>{submit.disabled=!confirmDay.checked}}
  d.showModal();
 }
 function showControls(id){
  adminId=id;
  controls.replaceChildren();
  const off=button(controls,'Modul deaktivieren',async()=>{
   if(busy)return;
   if(!confirm('Freigaben für den ganzen Haushalt deaktivieren? Aufgaben und bisherige Punkte bleiben erhalten. Aufgaben mit 0 Punkten bringen weiterhin keine automatischen Punkte. Wieder aktivieren kannst du das Modul in den Yuvomi-Einstellungen.'))return;
   busy=true;
   controls.replaceChildren();tabs.replaceChildren();box.replaceChildren();items=[];
   status.textContent='Modul wird deaktiviert …';
   try{
    await disableModule(id);
    create.remove();root.replaceChildren();
    el(root,'h2','Freigaben sind deaktiviert');
    el(root,'p','Die Änderung gilt für den ganzen Haushalt. Lade Yuvomi neu, um das Menü zu aktualisieren. In den Einstellungen kannst du das Modul wieder aktivieren.');
   }catch{
    status.textContent='Status unklar. Bitte in den Yuvomi-Einstellungen prüfen.';
    busy=false;button(controls,'Status prüfen',()=>load());
   }
  });
  off.className='btn btn--danger-outline btn--sm';
  off.disabled=busy;
 }
 function draw(){
  tabs.replaceChildren();box.replaceChildren();
  for(const [key,label] of Object.entries({ready:'Zur Prüfung',check:'Hinweise',paid:'Gebucht',other:'Übrige',local:'Verlauf hier'})){
   const filter=button(tabs,label+' · '+(key==='local'?log().length:items.filter(r=>r.state===key).length),()=>{view=key;draw()},key===view);
   filter.setAttribute('aria-pressed',String(key===view));
  }
  button(tabs,'Aktualisieren',()=>load()).className='btn btn--ghost btn--sm ff-refresh';
  if(view==='local'){
   el(box,'div','Letzte bestätigte Aktionen dieses Admins in diesem Browser.','ff-row');
   for(const entry of log())el(box,'div',entry.label+' · '+new Date(entry.when).toLocaleString('de-DE'),'ff-row');
   return;
  }
  for(const r of items.filter(r=>r.state===view)){
   const row=el(box,'div','','ff-row');
   const name=r.child?.display_name||'Unbekannt';
   const avatar=el(row,'span',name.slice(0,1).toUpperCase(),'ff-avatar');
   const color=r.child?.avatar_color;
   if(/^#[a-f0-9]{6}$/i.test(color)){
    avatar.style.backgroundColor=color;
    const [a,b,c]=color.slice(1).match(/../g).map(x=>parseInt(x,16));
    avatar.style.color=a*.299+b*.587+c*.114>150?'#111':'#fff';
   }
   const main=el(row,'div','','ff-main');
   el(main,'strong',r.title);
   el(main,'small',name+(r.actor&&r.actor.id!==r.child?.id?' · abgehakt von '+r.actor.display_name:'')+(Number.isFinite(r.at)?' · '+new Date(r.at).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'}):''));
   el(main,'small',r.reason);
   if(r.state==='ready'&&r.prior)el(main,'small','Erneut abgehakt · frühere Gutschrift vorhanden');
   if(r.amount)el(row,'span',r.amount+(r.amount===1?' Punkt':' Punkte'),'ff-points u-meta');
   if(r.manual){
    const actions=el(row,'div','','ff-actions');
    button(actions,'Manuell prüfen',()=>decision({...r,state:'ready'},false),true);
   }
   if(r.state==='ready'){
    const actions=el(row,'div','','ff-actions');
    if(r.recipient)button(actions,'Ablehnen',()=>decision(r,true)).className='btn btn--danger-outline btn--sm';
    else el(row,'small','Rückgabe gesperrt · Name unklar');
    button(actions,'Freigeben',()=>decision(r,false),true);
   }
  }
  if(!box.childElementCount)el(box,'div',view==='ready'?'Keine passenden Erledigungen. Prüfe auch die Hinweise.':'Keine Einträge.','ff-row');
 }
 let fingerprint='';
 async function load(prefix='',auto=false){
  if(busy||root.querySelector('dialog[open]'))return;
  busy=true;
  if(!auto)status.textContent=prefix;
  try{
   const ctx=await snapshot();
   if(ctx.user.id!==me.id)throw Error('Konto gewechselt. Bitte neu laden.');
   showControls(ctx.user.id);
   const next=JSON.stringify([ctx.history.map(c=>[c.id,c.completed_at,c.task_id,c.person_user_id]),ctx.ledger.map(l=>l.id),ctx.family.map(m=>[m.id,m.display_name,m.avatar_color])]);
   if(auto&&next===fingerprint)return;
   const pending=ctx.history.slice(0,200),fresh=[];
   while(pending.length){
    if(context.signal?.aborted)return;
    const batch=await Promise.all(pending.splice(0,4).map(async c=>inspect(c,await detail(c.task_id).catch(()=>null),ctx)));
    fresh.push(...batch);
   }
   items=fresh;fingerprint=next;
   if(!auto&&view==='ready'&&!items.some(x=>x.state==='ready')&&items.some(x=>x.state==='check'))view='check';
  }catch(e){items=[];controls.replaceChildren();fingerprint='';status.textContent=[prefix,e.message].filter(Boolean).join(' ')}
  finally{busy=false;controls.querySelectorAll('button').forEach(b=>b.disabled=false)}
  draw();
 }
 await load();
 repeatWhileVisible(root,context,()=>load('',true));
}
