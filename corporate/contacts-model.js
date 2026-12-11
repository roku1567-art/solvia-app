// やりとりの記録（監督部・社内・業者との連絡の履歴）。d.contacts に持ち、タスクと id でつなぐ。
// 1件＝1回の連絡（メール・電話・面談など）。電話や口頭は「記憶に基づく」と分けて残す。
export const PARTIES=['監督部','社内','業者','その他'];
export const DIRS=['送った','受け取った','電話','面談'];
export const SOURCES=['メール・文書','電話・口頭（記憶）','電話・口頭（メモあり）'];
const DAY=/^\d{4}-\d{2}-\d{2}$/;
const str=(v,n)=>typeof v==='string'&&v.length<=n;

export const contactsOf=d=>Array.isArray(d?.contacts)?d.contacts:[];
export function validContacts(list){return list===undefined||Array.isArray(list)&&list.length<=5000&&new Set(list.map(c=>c?.id)).size===list.length&&list.every(c=>c&&typeof c==='object'&&str(c.id,80)&&c.id&&DAY.test(c.date||'')&&PARTIES.includes(c.party)&&DIRS.includes(c.dir)&&(c.source===undefined||c.source===''||SOURCES.includes(c.source))&&str(c.who??'',200)&&str(c.subject??'',300)&&str(c.summary??'',5000)&&(c.taskIds===undefined||Array.isArray(c.taskIds)&&c.taskIds.length<=20&&c.taskIds.every(x=>str(x,80))));}

// 新しい順。条件：party（空なら全部）、taskId（そのタスクにつないだ物だけ）
export function contactRows(d,{party='',taskId=''}={}){return contactsOf(d).filter(c=>(!party||c.party===party)&&(!taskId||(c.taskIds||[]).includes(taskId))).slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))||String(b.createdAt||'').localeCompare(String(a.createdAt||'')));}
export function partyCounts(d){const out=Object.fromEntries(PARTIES.map(p=>[p,0]));for(const c of contactsOf(d))out[c.party]=(out[c.party]||0)+1;return out;}

// 保存：既存なら置きかえ、無ければ足す。つないだタスクの状態を変える・次の対応を作るのも同じ1回の変更で行う。
export function saveContact(d,c,{taskStatus='',next='',nextDue='',today='',makeTask=null}={}){if(!DAY.test(c.date||''))throw Error('日付を入れてください');if(!PARTIES.includes(c.party)||!DIRS.includes(c.dir))throw Error('選べない値です');if(!String(c.subject||'').trim())throw Error('件名を入れてください');
  d.contacts??=[];const ids=(c.taskIds||[]).filter(id=>(d.tasks||[]).some(t=>t.id===id));const row={...c,taskIds:ids};const i=d.contacts.findIndex(x=>x.id===c.id);if(i<0)d.contacts.push(row);else d.contacts[i]={...d.contacts[i],...row};
  if(taskStatus)for(const id of ids){const t=d.tasks.find(x=>x.id===id);if(!t||t.status===taskStatus)continue;t.status=taskStatus;t.touched??={};t.touched.status=true;if(makeTask?.wait?.includes(taskStatus))t.waitingSince=today;else delete t.waitingSince;}
  let made=null;if(next&&typeof makeTask==='function'){made=makeTask(next,nextDue,ids);d.tasks.push(made);row.taskIds=[...row.taskIds,made.id];if(i>=0)d.contacts[i].taskIds=row.taskIds;}
  return {row,made};}
export function removeContact(d,id){const i=contactsOf(d).findIndex(c=>c.id===id);if(i<0)throw Error('記録がありません');d.contacts.splice(i,1);}
