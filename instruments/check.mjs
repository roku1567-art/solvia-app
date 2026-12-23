// データの点検：node instruments/check.mjs
// メーカー資料の項目に出典ページがあるか、自社運用の項目に own がついているか、問題の答えが選択肢の範囲内か。
import {DEVICES} from './devices/index.js';
let bad=0;const fail=m=>{bad++;console.log('NG',m)};
const keys={parts:'name',display:'sym',modes:'title',leads:'text',precheck:'item',specs:'k',dont:'text',errors:'code'};
const ids=new Set();
for(const d of DEVICES){
  if(ids.has(d.id))fail(`${d.id}: id重複`);ids.add(d.id);
  for(const [k,label] of Object.entries(keys)) for(const x of d[k]||[]) if(!x.ref) fail(`${d.id}.${k}「${x[label]}」に出典がない`);
  if(!d.manual) for(const k of Object.keys(keys)) if(d[k]?.length) fail(`${d.id}: 取扱説明書なしで ${k} がある`);
  for(const x of d.usage||[]) if(!x.own) fail(`${d.id}.usage に own がない`);
  for(const x of d.dont||[]) if(!['危険','警告','注意'].includes(x.level)) fail(`${d.id}.dont level`);
  for(const q of d.quiz||[]){ if(!(q.a>=0&&q.a<q.choices.length)) fail(`${d.id}.quiz 答え範囲外「${q.q}」`); if(!q.ref) fail(`${d.id}.quiz 出典なし「${q.q}」`); }
}
console.log(bad?`${bad}件の問題`:`OK（${DEVICES.length}台）`);process.exit(bad?1:0);
