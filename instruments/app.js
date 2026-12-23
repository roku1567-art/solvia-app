// 測定器の使い方：画面。機器ごとの分岐は持たず、devices/*.js のデータだけで描く。
import {DEVICES} from './devices/index.js';

const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ref=r=>r?` <span class="b ref">${/^(p\.|付)/.test(r)?'取説 ':''}${esc(r)}</span>`:'';
const ownTag='<span class="b own">自社運用（案）</span>';
const store={get(k,d){try{return JSON.parse(localStorage.getItem('inst:'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('inst:'+k,JSON.stringify(v))}catch{}}};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

const TABS=[
  ['parts','各部の名称','parts'],['display','表示・記号','display'],['modes','測定の手順','modes'],['leads','リード線の接続','leads'],
  ['precheck','使用前点検','precheck'],['specs','測定範囲・使用条件','specs'],['dont','禁止・注意','dont'],['errors','エラー表示','errors'],
  ['usage','保安業務での使い方','usage'],['practice','練習・確認','quiz']];
const empty=d=>`<p class="note warn">${d.manual?'この項目は取扱説明書に記載がないか、まだ入力していません。':'取扱説明書が未入手のため、まだ載せていません（推測で補いません）。'}</p>`;

function listPage(){
  const best=store.get('best',{});
  return `<h1>測定器を選ぶ</h1><p class="muted">メーカー取扱説明書をもとに、操作・注意事項・練習をまとめています。</p>
  <div class="grid">${DEVICES.map(d=>`<a class="card" href="#/${d.id}"><div class="kind">${esc(d.kind)}</div><div class="model">${esc(d.model)}</div><div class="kind">${esc(d.maker)}</div>
  <div class="row" style="margin-top:8px">${d.partial?'<span class="b own">仕様表のみ</span>':d.manual?'<span class="b ok">取扱説明書あり</span>':'<span class="b no">取扱説明書 未入手</span>'}${best[d.id]!=null?`<span class="b ref">確認 ${best[d.id]}%</span>`:''}</div></a>`).join('')}</div>
  <h2>全機器のまとめ確認</h2><p><a href="#/all/practice">4台まとめて理解度確認をする ›</a></p>`;
}

function section(d,key){
  const v=d[key];
  if(key==='usage') return `<p class="note warn">この節はメーカー資料ではありません。当社の保安業務での使い方の案で、規程・細則で決まるまでは確定扱いにしません。</p><ul class="list">${(v||[]).map(x=>`<li class="own">${ownTag} ${esc(x.text)}</li>`).join('')}</ul>`;
  if(!v?.length) return empty(d);
  switch(key){
    case 'parts': return `<table>${v.map(x=>`<tr><th>${esc(x.name)}</th><td>${esc(x.role)}${ref(x.ref)}</td></tr>`).join('')}</table>`;
    case 'display': return `<table>${v.map(x=>`<tr><th>${esc(x.sym)}</th><td>${esc(x.meaning)}${ref(x.ref)}</td></tr>`).join('')}</table>`;
    case 'modes': return `<ul class="list">${v.map(m=>`<li><h3>${esc(m.title)}${ref(m.ref)}</h3>${m.purpose?`<div class="muted">${esc(m.purpose)}</div>`:''}<ol class="steps">${m.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>${m.notes?.length?`<ul class="notes">${m.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`:''}</li>`).join('')}</ul>`;
    case 'leads': return `<ul class="list">${v.map(x=>`<li>${esc(x.text)}${ref(x.ref)}</li>`).join('')}</ul>`;
    case 'precheck': return `<ul class="list">${v.map(x=>`<li><h3>${esc(x.item)}${ref(x.ref)}</h3><div>確認：${esc(x.how)}</div><div class="muted">異常のとき：${esc(x.ng)}</div></li>`).join('')}</ul>`;
    case 'specs': return `<table>${v.map(x=>`<tr><th>${esc(x.k)}</th><td>${esc(x.v)}${ref(x.ref)}</td></tr>`).join('')}</table>`;
    case 'dont': return `<ul class="list">${['危険','警告','注意'].flatMap(l=>v.filter(x=>x.level===l)).map(x=>`<li class="${esc(x.level)}"><span class="lv ${esc(x.level)}">${esc(x.level)}</span>${esc(x.text)}${ref(x.ref)}</li>`).join('')}</ul>`;
    case 'errors': return `<table>${v.map(x=>`<tr><th class="code">${esc(x.code)}</th><td>${esc(x.meaning)}<div class="muted">対処：${esc(x.action)}</div>${ref(x.ref)}</td></tr>`).join('')}</table>`;
  }
  return empty(d);
}

function devicePage(d,tab){
  const head=`<p><a href="#/">‹ 一覧</a></p><div class="kind">${esc(d.maker)}・${esc(d.kind)}</div><h1>${esc(d.model)}</h1>
  <p class="muted">${d.manual?`出典：${esc(d.manual.title)}（${esc(d.manual.code)}、${esc(d.manual.edition)}）`:'取扱説明書：未入手'}</p>
  ${d.note?`<p class="note">${esc(d.note)}</p>`:''}
  ${d.facts?.length?`<h2>確認済みの事実（取扱説明書以外の公式資料）</h2><ul class="list">${d.facts.map(f=>`<li>${esc(f.text)}${ref(f.ref)}</li>`).join('')}</ul>`:''}
  <nav class="tabs" aria-label="項目">${TABS.map(([k,label])=>`<a href="#/${d.id}/${k}" ${k===tab?'aria-current="page"':''}>${label}</a>`).join('')}</nav>`;
  if(tab==='practice') return head+practiceHome(d);
  const t=TABS.find(x=>x[0]===tab)||TABS[0];
  return head+`<h2>${t[1]}</h2>`+section(d,t[2]);
}

// ---- 練習・確認 ----
let run=null;
function practiceHome(d){
  const withSteps=(d.modes||[]).filter(m=>m.steps.length>=3);
  return `<h2>理解度確認</h2><p class="muted">取扱説明書の記載から作った問題です（${(d.quiz||[]).length}問）。答えのあとに出典ページを出します。</p>
  <button class="pri" data-quiz="${d.id}" ${(d.quiz||[]).length?'':'disabled'}>理解度確認を始める</button>
  <h2>操作手順の練習</h2>${withSteps.length?`<p class="muted">バラバラにした手順を、正しい順に選びます。</p><div class="row"><select id="mode-pick">${withSteps.map(m=>`<option value="${esc(m.id)}">${esc(m.title)}</option>`).join('')}</select><button class="pri" data-order="${d.id}">練習する</button></div>`:empty(d)}`;
}
function startQuiz(ids){
  const qs=DEVICES.filter(d=>ids.includes(d.id)).flatMap(d=>(d.quiz||[]).map(q=>({...q,dev:d})));
  run={kind:'quiz',ids,qs:shuffle(qs),i:0,ok:0,answered:false};drawQuiz();
}
function drawQuiz(){
  const r=run;
  if(r.i>=r.qs.length){
    const pct=Math.round(r.ok/r.qs.length*100);
    if(r.ids.length===1){const best=store.get('best',{});best[r.ids[0]]=Math.max(best[r.ids[0]]??0,pct);store.set('best',best);}
    $('#app').innerHTML=`<p><a href="${r.ids.length===1?`#/${r.ids[0]}/practice`:'#/'}">‹ 戻る</a></p><h1>結果</h1><p class="score">${r.ok} / ${r.qs.length}（${pct}%）</p>
    <p class="muted">間違えた問題は、出典ページの取扱説明書で確認してください。</p><button class="pri" id="again">もう一度</button>`;
    $('#again').onclick=()=>startQuiz(r.ids);return;
  }
  const q=r.qs[r.i], order=shuffle(q.choices.map((c,i)=>i));
  $('#app').innerHTML=`<p><a href="${r.ids.length===1?`#/${r.ids[0]}/practice`:'#/'}">‹ やめる</a></p>
  <div class="kind">${esc(q.dev.model)}　${r.i+1} / ${r.qs.length}</div><h1 style="font-size:19px">${esc(q.q)}</h1>
  <div class="choices">${order.map(i=>`<button data-c="${i}">${esc(q.choices[i])}</button>`).join('')}</div><div id="why"></div>`;
  document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{
    if(r.answered) return; r.answered=true;
    const c=+b.dataset.c, right=c===q.a; if(right) r.ok++;
    document.querySelectorAll('[data-c]').forEach(x=>{const i=+x.dataset.c;if(i===q.a)x.classList.add('right');else if(i===c)x.classList.add('wrong');x.disabled=true});
    $('#why').innerHTML=`<p class="note ${right?'':'warn'}"><b>${right?'正解':'不正解'}</b>　${esc(q.why)}${ref(q.ref)}</p><button class="pri" id="next">次へ</button>`;
    $('#next').onclick=()=>{r.i++;r.answered=false;drawQuiz()};
  });
}
function startOrder(dev,modeId){
  const m=dev.modes.find(x=>x.id===modeId);
  run={kind:'order',dev,m,pool:shuffle(m.steps.map((s,i)=>i)),picked:[],miss:0};drawOrder();
}
function drawOrder(){
  const r=run, done=r.picked.length===r.m.steps.length;
  $('#app').innerHTML=`<p><a href="#/${r.dev.id}/practice">‹ 戻る</a></p><div class="kind">${esc(r.dev.model)}・手順の練習</div><h1 style="font-size:19px">${esc(r.m.title)}</h1>
  <p class="muted">${done?`完了。まちがい ${r.miss} 回。`:'次の手順を選んでください。'}${ref(r.m.ref)}</p>
  <ol class="picked">${r.picked.map(i=>`<li>${esc(r.m.steps[i])}</li>`).join('')}</ol>
  ${done?`<div class="row" style="margin-top:12px"><button class="pri" id="again">もう一度</button></div>`:`<div class="pool">${r.pool.filter(i=>!r.picked.includes(i)).map(i=>`<button data-s="${i}">${esc(r.m.steps[i])}</button>`).join('')}</div>`}`;
  if(done){$('#again').onclick=()=>startOrder(r.dev,r.m.id);return;}
  document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.s;
    if(i===r.picked.length){r.picked.push(i);drawOrder();}
    else{r.miss++;b.classList.add('wrong');b.style.background='var(--dngbg)';setTimeout(()=>{b.style.background=''},500);}
  });
}

function route(){
  run=null;
  const [id,tab]=location.hash.replace(/^#\/?/,'').split('/');
  if(id==='all'){startQuiz(DEVICES.map(d=>d.id));return;}
  const d=DEVICES.find(x=>x.id===id);
  $('#app').innerHTML=d?devicePage(d,tab||'parts'):listPage();
  document.querySelector('[data-quiz]')?.addEventListener('click',e=>startQuiz([e.target.dataset.quiz]));
  document.querySelector('[data-order]')?.addEventListener('click',()=>startOrder(d,$('#mode-pick').value));
  window.scrollTo(0,0);
}
addEventListener('hashchange',route);route();
