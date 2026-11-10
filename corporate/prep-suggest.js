import {needGuess} from './prep-need.js';
// 立上げ準備の「おすすめの追加項目」。Excel（本人の予測）に足りなさそうな準備の候補。
// 法令上の要否や数値は決めない（確認先は監督部・消防・保険会社など）。足すかどうかは本人が選び、既存の項目は消さない。
export const SUGGESTED_TASKS=[
 {category:'監督部事前相談',name:'受託要件の事前確認（監督部）',deliverable:'人数・事務所・代務の体制・必要書類を、監督部の電力安全課（自家用係）にメールで確認する。回答・回答日・回答者を記録する',authority:'管轄の産業保安監督部 電力安全課（要確認）'},
 {category:'法人体制',name:'管理責任者の決定',deliverable:'予定・器具・記録・報告をまとめる人を決め、マネジメント規程の組織図に書く',authority:'社内（要確認）'},
 {category:'法人体制',name:'保安業務担当者の兼務の整理',deliverable:'事業場を担当する人が、保安以外の仕事（施工・営業など）を兼ねないように分ける。保安に関わる工事の扱いと、担当を持たない従事者の扱いは国のQ&Aと監督部で確かめる',authority:'国のQ&A・監督部（要確認）'},
 {category:'業務区域',name:'届け出る事務所の決定',deliverable:'事務所から担当の現場まで2時間以内に着けるか、器具をどこに保管するかで、届け出る事務所を決める',authority:'社内・監督部（要確認）'},
 {category:'規程・手順',name:'マネジメント規程（監督部のサンプルに沿う）',deliverable:'監督部のサンプルの条立てのまま、会社名・組織・役割・事務所を入れる',authority:'監督部のサンプル（要確認）'},
 {category:'申請',name:'承認までの順番の確認',deliverable:'委託契約（保安管理業務だけの契約）→ 設置者が保安ネットで外部委託承認を申請 → 承認 → 業務開始。事業場の保安規程は使用開始前に設置者が届け出る',authority:'監督部（要確認）'},
 {category:'従事者',name:'高圧・特別高圧電気取扱業務の特別教育',deliverable:'点検で高圧の充電部を扱う・操作するなら会社が受けさせる（労働安全衛生法）。前の会社の修了証があれば写しを出し、省略できるかを会社が判断して記録する。最初の現場が低圧か高圧かは図面で確認',authority:'労働基準監督署・特別教育の実施機関（要確認）'},
 {category:'法人体制',name:'定款・事業目的の確認',deliverable:'会社の事業目的に電気保安の業務が入っているか、新しい部署か別会社かを確認',authority:'会社の総務・法務（要確認）'},
 {category:'測定器',name:'測定器の校正の出し先と周期',deliverable:'メーカーか校正事業者に出すか、周期（例：年1回）、校正証明書の保管、校正中の予備器を決める',authority:'メーカー・校正事業者・監督部（要確認）'},
 {category:'業務区域',name:'車両と駆付けの拠点',deliverable:'点検・緊急時に使う車両、測定器の置き場所、駆付けの出発地を決める',authority:'社内（要確認）'},
 {category:'契約',name:'賠償責任保険の加入',deliverable:'点検中の事故や見落としに備える保険の範囲と金額を確認',authority:'保険会社（要確認）'},
 {category:'契約',name:'料金表・見積の基準',deliverable:'点数・点検頻度・移動距離などから料金を決める基準を作る',authority:'社内・営業（要確認）'},
 {category:'蓄電池',name:'監視データとアグリゲーターとの取り決め',deliverable:'EMS・BMSのデータの受け取り方、警報が出たときの連絡順と責任の分け方を決める',authority:'アグリゲーター・設置者（要確認）'},
 {category:'届出（消防など）',name:'蓄電池の消防の届出の要否確認',deliverable:'蓄電池の容量などで火災予防条例の届出が要るかを事業場ごとに確認',authority:'所轄の消防本部（要確認）'},
 {category:'運用',name:'使用前の検査・立会いの体制',deliverable:'運転開始前の検査を自社で行うか立ち会うか、記録の残し方を決める',authority:'監督部・施工会社（要確認）'},
 {category:'文書管理',name:'記録とデータの守り方',deliverable:'点検記録・写真・個人情報の保存先、バックアップ、端末をなくしたときの対応を決める',authority:'社内（要確認）'}];
SUGGESTED_TASKS.forEach(t=>{t.need=needGuess(t.name);});
export const newSuggestions=d=>SUGGESTED_TASKS.filter(t=>!d.tasks.some(x=>String(x.name||'').trim()===t.name));
