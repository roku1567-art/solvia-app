# 機器データの書き方（instruments/devices/*.js）

1台＝1ファイル。`devices/index.js` の DEVICES に追加すると画面に出る。
画面側（app.js）は機器ごとの分岐を持たない。項目が無い節は「取扱説明書の記載なし／未入手」と表示する。

## 出典の区別（必須）
- `ref` … メーカー取扱説明書のページ（例 'p.40'）。メーカー資料の記載だけを書く。
- `own: true` … 自社運用（案）。メーカー資料ではない。画面では色と札で分けて表示する。
- 取扱説明書を入手していない機器は `manual: null` とし、操作手順を書かない（推測で補わない）。
  カタログ等で確かめた事実だけを `facts` に、出典付きで書く。

## 項目
id, maker, model, kind, manual{title,code,edition}, note,
parts[{name,role,ref}], display[{sym,meaning,ref}],
modes[{id,title,purpose,steps[],notes[],ref}], leads[{text,ref}],
precheck[{item,how,ng,ref}], specs[{k,v,ref}],
dont[{level:'危険'|'警告'|'注意',text,ref}], errors[{code,meaning,action,ref}],
usage[{text,own:true}], quiz[{q,choices[],a,why,ref}]
