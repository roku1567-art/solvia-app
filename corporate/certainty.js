// 確度（確定・予定・未確定）。人材・事業場・装備の欄ごとに、値の確かさと「今の見込み」を持つ。
// 本人決定（2026-11-09）：空欄を作らず、今ある一番近い情報を入れて確度を付ける。印の無い欄は未確定として数える。
// 保存の形：record.certainty = { 欄のkey: { level:'確定'|'予定'|'未確定', note:'今の見込み' } }。印も見込みも無い欄は持たない。
import {SCHEMA} from './schema.js';
export const LEVELS=['確定','予定','未確定'];
export const CERT_TYPES=['people','sites','equipment'];
// 原本の記載そのまま・自由記述の欄は数えない
const SKIP=new Set(['memo','externalId','deputyName','assigneeName','skills','trainingPlan']);
export const certFields=type=>CERT_TYPES.includes(type)?SCHEMA[type].filter(f=>!SKIP.has(f.key)):[];
const empty=v=>v==null||v===''||Array.isArray(v)&&!v.length;
export function levelOf(r,key){const l=r?.certainty?.[key]?.level;return LEVELS.includes(l)?l:'未確定';}
export const noteOf=(r,key)=>String(r?.certainty?.[key]?.note||'');
// 1つの欄の状態：値も見込みも無ければ「空欄」。それ以外は確度
export function stateOf(r,key){return empty(r?.[key])&&!noteOf(r,key).trim()?'空欄':levelOf(r,key);}
export function certSummary(d){const out={確定:0,予定:0,未確定:0,空欄:0,byType:{}};
 for(const type of CERT_TYPES){const t={確定:0,予定:0,未確定:0,空欄:0};for(const r of d?.[type]||[])for(const f of certFields(type)){const s=stateOf(r,f.key);t[s]++;out[s]++;}out.byType[type]=t;}
 out.total=out.確定+out.予定+out.未確定+out.空欄;out.open=out.未確定+out.空欄;return out;}
// 表示用の文字：値（無ければ見込み）に確度を添える。印も値も無いときは呼び出し側の「未入力」を使う
export function withLevel(text,r,key){const s=stateOf(r,key);if(s==='空欄')return text;const shown=empty(r?.[key])?noteOf(r,key):text;return `${shown}〔${s}〕`;}
// 保存：フォームの値から certainty を作る。未確定で見込みも無い欄は持たない
export function readCertainty(type,data,old={}){const next={};for(const f of certFields(type)){const level=String(data.get(`cert-${f.key}-level`)||''),note=String(data.get(`cert-${f.key}-note`)||'').trim().slice(0,500);if(!LEVELS.includes(level)){if(old[f.key])next[f.key]=old[f.key];continue;}if(level==='未確定'&&!note)continue;next[f.key]={level,note};}return next;}
export function validCertainty(c){if(c==null)return true;if(typeof c!=='object'||Array.isArray(c))return false;return Object.values(c).every(v=>v&&typeof v==='object'&&LEVELS.includes(v.level)&&typeof v.note==='string'&&v.note.length<=500);}
