// 業者の比較の画面。入口：メニュー「業者の比較」。表は業者を横に並べ、項目を縦に並べる（表だけ横にずらせる）。
import {VENDOR_KINDS,VERDICTS,MARKS,CRITERIA,vendorRows,saveVendor,removeVendor,vendorsOf} from './vendors-model.js';
import {uid,day} from './model.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const sel=(name,opts,v,blank='')=>`<select name="${name}">${blank?`<option value="">${blank}</option>`:''}${opts.map(o=>`<option ${v===o?'selected':''}>${esc(o)}</option>`).join('')}</select>`;
const MK={'○':'vd-ok','△':'vd-mid','×':'vd-ng','？':'vd-q'};
let view={kind:VENDOR_KINDS[0]},api=null,confirmDel='';

export function vendorsPage(d){const rows=vendorRows(d,view.kind);
 const head=`<tr><th scope="col">項目</th>${rows.map(v=>`<th scope="col"><button type="button" data-vendor="${esc(v.id)}"><b>${esc(v.name)}</b><small class="vd-v vd-${esc(v.verdict)}">${esc(v.verdict)}</small></button></th>`).join('')}</tr>`;
 const body=CRITERIA.map(([k,l])=>`<tr><th scope="row">${esc(l)}</th>${rows.map(v=>{const c=v.cells?.[k];return `<td class="${c?.mark?MK[c.mark]:''}">${c?.mark?`<b>${esc(c.mark)}</b> `:''}${esc(c?.note||'')}</td>`;}).join('')}</tr>`).join('');
 return `<div class="td gm qm vd"><section class="gw qm-top"><div class="gt">業者の比較<small>値段だけでなく、対応・納期・校正・支払いで比べる</small></div>
  <div class="cm-tabs" role="tablist">${VENDOR_KINDS.map(k=>`<button type="button" role="tab" data-vendor-kind="${esc(k)}" aria-selected="${k===view.kind}">${esc(k)} ${vendorsOf(d).filter(v=>v.kind===k).length}</button>`).join('')}</div>
  <button type="button" class="td-btn td-main" data-vendor-new="">＋ 業者</button></section>
  ${rows.length?`<section class="gw"><div class="vd-scroll" tabindex="0" aria-label="業者の比較表（横にずらせます）"><table class="vd-table">${head}${body}<tr><th scope="row">メモ</th>${rows.map(v=>`<td>${esc(v.memo||'')}</td>`).join('')}</tr></table></div><p class="td-note">○よい　△条件つき　×できない・よくない　？未確認。業者名を押すと直せます。</p></section>`:'<section class="gw"><p class="td-note">まだありません。「＋ 業者」から入れてください。</p></section>'}</div>`;}

function form(d,id){const v=id?vendorsOf(d).find(x=>x.id===id):{kind:view.kind,verdict:'未判断',cells:{}};if(!v)return '';
 return `<div id="modal-error" class="modal-error" hidden></div><form id="vendor-form" data-id="${esc(id||'')}" class="qm-form">
 <label class="qm-f">業者名<input name="name" maxlength="200" required value="${esc(v.name||'')}"></label>
 <div class="qm-2"><label class="qm-f">分類${sel('kind',VENDOR_KINDS,v.kind)}</label><label class="qm-f">判断${sel('verdict',VERDICTS,v.verdict)}</label></div>
 ${CRITERIA.map(([k,l])=>{const c=v.cells?.[k]||{};return `<div class="vd-crit"><span>${esc(l)}</span>${sel('mark_'+k,MARKS,c.mark||'','－')}<input name="note_${k}" maxlength="200" value="${esc(c.note||'')}" aria-label="${esc(l)}のひとこと"></div>`;}).join('')}
 <label class="qm-f">メモ<textarea name="memo" maxlength="3000" rows="3">${esc(v.memo||'')}</textarea></label>
 <p class="td-note">見積の金額や会社の資料そのものは入れず、比べるための要点だけを書きます。</p>
 <div class="form-footer">${id?`<button type="button" data-vendor-del="${esc(id)}">削除</button>`:''}<button class="primary" type="submit">保存</button></div></form>`;}
function openForm(id){confirmDel='';api.modal(id?'業者':'業者を足す',form(api.data(),id));}

export function initVendors(a){api=a;
 document.addEventListener('click',e=>{const b=e.target.closest('[data-vendor-kind],[data-vendor-new],[data-vendor],[data-vendor-del],[data-vendors-go]');if(!b)return;
  if(b.dataset.vendorsGo!==undefined){document.getElementById('dialog')?.close();api.go('vendors');return;}
  if(b.dataset.vendorKind!==undefined){if(VENDOR_KINDS.includes(b.dataset.vendorKind))view.kind=b.dataset.vendorKind;api.render();return;}
  if(b.dataset.vendorNew!==undefined){openForm('');return;}
  if(b.dataset.vendor){openForm(b.dataset.vendor);return;}
  if(b.dataset.vendorDel){const id=b.dataset.vendorDel;if(confirmDel!==id){confirmDel=id;b.textContent='もう一度押すと削除';return;}
   api.change(d=>removeVendor(d,id),'業者を削除').then(()=>{confirmDel='';api.close();api.render();api.toast('削除しました');}).catch(err=>api.toast(err.message));}});
 document.addEventListener('submit',e=>{if(e.target.id!=='vendor-form')return;e.preventDefault();const form=e.target,fd=new FormData(form),v=k=>String(fd.get(k)||'').trim(),btn=form.querySelector('[type=submit]');if(btn)btn.disabled=true;
  const cells=Object.fromEntries(CRITERIA.map(([k])=>[k,{mark:v('mark_'+k),note:v('note_'+k)}]));
  const row={id:form.dataset.id||uid(),name:v('name'),kind:v('kind'),verdict:v('verdict'),memo:v('memo'),cells,updatedAt:day()};
  api.change(d=>{saveVendor(d,row);},'業者の比較を更新',row.name).then(()=>{if(VENDOR_KINDS.includes(row.kind))view.kind=row.kind;api.close();api.render();api.toast('保存しました');}).catch(err=>{api.toast(err.message);if(btn)btn.disabled=false;});});}
