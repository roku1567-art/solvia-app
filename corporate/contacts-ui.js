// やりとりの記録の画面。入口：メニュー「やりとりの記録」、タスクの詳細「＋ やりとりを記録」。
import {PARTIES,DIRS,SOURCES,contactRows,partyCounts,saveContact,removeContact,contactsOf} from './contacts-model.js';
import {TASK_STATES,WAIT_STATES} from './schema.js';
import {uid,day,record} from './model.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const md=s=>s?Number(s.slice(5,7))+'/'+Number(s.slice(8)):'';
const sel=(name,opts,v,blank='')=>`<select name="${name}">${blank?`<option value="">${blank}</option>`:''}${opts.map(o=>`<option ${v===o?'selected':''}>${esc(o)}</option>`).join('')}</select>`;
const f=(label,html,cls='')=>`<label class="qm-f ${cls}">${label}${html}</label>`;
let view={party:''},api=null,confirmDel='';

export function contactsPage(d){const n=partyCounts(d),rows=contactRows(d,{party:view.party}),tasks=new Map((d.tasks||[]).map(t=>[t.id,t]));
 return `<div class="td gm qm ct"><section class="gw qm-top"><div class="gt">やりとりの記録<small>監督部・社内・業者との連絡</small></div>
  <div class="cm-tabs" role="tablist">${[['','全部',contactsOf(d).length],...PARTIES.map(p=>[p,p,n[p]])].map(([k,l,c])=>`<button type="button" role="tab" data-contact-party="${esc(k)}" aria-selected="${k===view.party}">${esc(l)} ${c}</button>`).join('')}</div>
  <button type="button" class="td-btn td-main" data-contact-new="">＋ やりとり</button></section>
  <section class="gw td-list">${rows.map(c=>`<button type="button" class="td-row qm-row" data-contact="${esc(c.id)}"><span class="td-tok">${esc(md(c.date))}</span><span class="td-nm"><b>${esc(c.subject)}</b><small>${esc(c.party)}${c.who?'・'+esc(c.who):''}・${c.source&&c.source!=='メール・文書'?esc(c.dir==='電話'?c.source:c.dir+'・'+c.source):esc(c.dir)}${(c.taskIds||[]).length?'・タスク '+(c.taskIds||[]).map(id=>esc(tasks.get(id)?.name||'不明')).join('、'):''}</small></span></button>`).join('')||'<p class="td-note">まだありません。「＋ やりとり」から入れてください。</p>'}</section>
  <p class="td-note">電話や口頭は「記憶」と分けて残します。会社の資料そのものは入れず、要点だけを書きます。</p></div>`;}

// タスクの詳細に出す：つないだやりとり（新しい順・5件まで）と入口
export function taskContactsHtml(d,taskId){const rows=contactRows(d,{taskId});return `<section class="panel body-pad"><h3>やりとり ${rows.length}件</h3>${rows.slice(0,5).map(c=>`<p><button class="link-like" data-contact="${esc(c.id)}">${esc(md(c.date))} ${esc(c.party)}・${esc(c.dir)}：${esc(c.subject)}</button></p>`).join('')||'<p class="small-note">まだありません。</p>'}<button data-contact-new="${esc(taskId)}">＋ やりとりを記録</button></section>`;}

function form(d,id,taskId=''){const c=id?contactsOf(d).find(x=>x.id===id):{date:day(),party:'監督部',dir:'送った',source:'メール・文書',taskIds:taskId?[taskId]:[]};if(!c)return '';
 const open=(d.tasks||[]).filter(t=>!['完了','不要'].includes(t.status)||(c.taskIds||[]).includes(t.id));
 return `<div id="modal-error" class="modal-error" hidden></div><form id="contact-form" data-id="${esc(id||'')}" class="qm-form">
 <div class="qm-2">${f('日付',`<input type="date" name="date" required value="${esc(c.date||'')}">`)}${f('相手',sel('party',PARTIES,c.party))}</div>
 <div class="qm-2">${f('向き',sel('dir',DIRS,c.dir))}${f('記録のもと',sel('source',SOURCES,c.source||''))}</div>
 ${f('相手の名前・会社',`<input name="who" maxlength="200" value="${esc(c.who||'')}" placeholder="例：東北支部 担当者">`)}
 ${f('件名',`<input name="subject" maxlength="300" required value="${esc(c.subject||'')}">`)}
 ${f('要点',`<textarea name="summary" maxlength="5000" rows="5">${esc(c.summary||'')}</textarea>`)}
 <fieldset class="qm-ppl"><legend>つなぐタスク</legend>${open.map(t=>`<label><input type="checkbox" name="taskIds" value="${esc(t.id)}" ${(c.taskIds||[]).includes(t.id)?'checked':''}> ${esc(t.name||'名前未入力')}<small>（${esc(t.status||'未入力')}）</small></label>`).join('')||'<small>開いているタスクはありません</small>'}</fieldset>
 ${f('つないだタスクの状態を変える',sel('taskStatus',TASK_STATES,'','変えない'))}
 <div class="qm-2">${f('次の対応（空なら作りません）',`<input name="next" maxlength="300" placeholder="例：取決書を社内で確認">`)}${f('次の対応の期限',`<input type="date" name="nextDue">`)}</div>
 <div class="form-footer">${id?`<button type="button" data-contact-del="${esc(id)}">${confirmDel===id?'もう一度押すと削除':'削除'}</button>`:''}<button class="primary" type="submit">保存</button></div></form>`;}

function openForm(id,taskId=''){confirmDel='';api.modal(id?'やりとり':'やりとりを記録',form(api.data(),id,taskId));}

export function initContacts(a){api=a;
 document.addEventListener('click',e=>{const b=e.target.closest('[data-contact-party],[data-contact-new],[data-contact],[data-contact-del],[data-contacts-go]');if(!b)return;
  if(b.dataset.contactsGo!==undefined){document.getElementById('dialog')?.close();api.go('contacts');return;}
  if(b.dataset.contactParty!==undefined){view.party=b.dataset.contactParty;api.render();return;}
  if(b.dataset.contactNew!==undefined){openForm('',b.dataset.contactNew);return;}
  if(b.dataset.contact){openForm(b.dataset.contact);return;}
  if(b.dataset.contactDel){const id=b.dataset.contactDel;if(confirmDel!==id){confirmDel=id;b.textContent='もう一度押すと削除';return;}
   api.change(d=>removeContact(d,id),'やりとりを削除').then(()=>{confirmDel='';api.close();api.render();api.toast('削除しました');}).catch(err=>api.toast(err.message));}});
 document.addEventListener('submit',e=>{if(e.target.id!=='contact-form')return;e.preventDefault();const form=e.target,fd=new FormData(form),v=k=>String(fd.get(k)||'').trim(),btn=form.querySelector('[type=submit]');if(btn)btn.disabled=true;
  const c={id:form.dataset.id||uid(),date:v('date'),party:v('party'),dir:v('dir'),source:v('source'),who:v('who'),subject:v('subject'),summary:v('summary'),taskIds:fd.getAll('taskIds').map(String)};if(!form.dataset.id)c.createdAt=new Date().toISOString();
  const taskStatus=v('taskStatus'),next=v('next'),nextDue=v('nextDue');let made=null;
  if(taskStatus&&!TASK_STATES.includes(taskStatus)){api.toast('選べない値です');if(btn)btn.disabled=false;return;}
  api.change(d=>{const today=day();const r=saveContact(d,c,{taskStatus,next,nextDue,today,makeTask:{wait:WAIT_STATES}});if(next){const base=(d.tasks||[]).find(t=>c.taskIds.includes(t.id));const no=Math.max(0,...d.tasks.map(x=>Number(x.no)||0))+1;const t=record('tasks',{no,name:next,group:base?.group||'',category:base?.category||'',status:'未着手',due:/^\d{4}-\d{2}-\d{2}$/.test(nextDue)?nextDue:'',memo:`やりとり「${c.subject}」（${c.date}）から作成`});d.tasks.push(t);d.contacts.find(x=>x.id===c.id).taskIds.push(t.id);made=t;}},'やりとりを記録',c.subject)
   .then(()=>{api.close();api.render();api.toast(made?'記録し、次の対応を作りました':'記録しました');}).catch(err=>{api.toast(err.message);if(btn)btn.disabled=false;});});}
