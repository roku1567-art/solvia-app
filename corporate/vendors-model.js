// 業者の比較。d.vendors に持つ。値段だけでなく、対応・在庫・納期・校正・支払いなどを業者ごとに並べる。
// 各項目は「印（○△×？）」と「ひとこと」。印で一覧を色分けし、ひとことで中身を残す。
export const VENDOR_KINDS=['計測器の購入・校正','試験器のレンタル','その他'];
export const VERDICTS=['第一候補','候補','条件つき','見送り','未判断'];
export const MARKS=['○','△','×','？'];
export const CRITERIA=[['response','問い合わせへの対応'],['stock','在庫'],['lead','納期'],['inspect','購入前の検査日確認'],['shipping','送料'],['split','分納'],['otherCal','他店購入品の校正'],['periodic','定期校正への対応'],['payment','支払い方法'],['register','法人取引登録の要否']];
const KEYS=CRITERIA.map(c=>c[0]);
const str=(v,n)=>typeof v==='string'&&v.length<=n;

export const vendorsOf=d=>Array.isArray(d?.vendors)?d.vendors:[];
const validCell=c=>c===undefined||c&&typeof c==='object'&&(c.mark===undefined||c.mark===''||MARKS.includes(c.mark))&&str(c.note??'',200);
export function validVendors(list){return list===undefined||Array.isArray(list)&&list.length<=500&&new Set(list.map(v=>v?.id)).size===list.length&&list.every(v=>v&&typeof v==='object'&&str(v.id,80)&&v.id&&str(v.name,200)&&v.name.trim()&&VENDOR_KINDS.includes(v.kind)&&VERDICTS.includes(v.verdict)&&str(v.memo??'',3000)&&(v.cells===undefined||v.cells&&typeof v.cells==='object'&&Object.entries(v.cells).every(([k,c])=>KEYS.includes(k)&&validCell(c))));}

// 並べ方：第一候補 → 候補 → 条件つき → 未判断 → 見送り、同じなら名前
const RANK=Object.fromEntries(['第一候補','候補','条件つき','未判断','見送り'].map((v,i)=>[v,i]));
export function vendorRows(d,kind=''){return vendorsOf(d).filter(v=>!kind||v.kind===kind).slice().sort((a,b)=>(RANK[a.verdict]??9)-(RANK[b.verdict]??9)||String(a.name).localeCompare(String(b.name),'ja'));}
export function saveVendor(d,v){if(!String(v.name||'').trim())throw Error('業者名を入れてください');if(!VENDOR_KINDS.includes(v.kind)||!VERDICTS.includes(v.verdict))throw Error('選べない値です');
  const cells={};for(const k of KEYS){const c=v.cells?.[k]||{};const mark=MARKS.includes(c.mark)?c.mark:'',note=String(c.note||'').trim().slice(0,200);if(mark||note)cells[k]={mark,note};}
  const name=v.name.trim();if(vendorsOf(d).some(x=>x.id!==v.id&&x.name===name&&x.kind===v.kind))throw Error('同じ名前の業者がもうあります');
  d.vendors??=[];const row={id:v.id,name,kind:v.kind,verdict:v.verdict,memo:String(v.memo||'').slice(0,3000),cells,updatedAt:v.updatedAt||''};const i=d.vendors.findIndex(x=>x.id===v.id);if(i<0)d.vendors.push(row);else d.vendors[i]=row;return row;}
export function removeVendor(d,id){const i=vendorsOf(d).findIndex(v=>v.id===id);if(i<0)throw Error('業者がありません');d.vendors.splice(i,1);}
export const vendorNames=d=>[...new Set(vendorsOf(d).map(v=>v.name))];
