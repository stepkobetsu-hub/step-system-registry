// Official V3 journals and transactions/statuses APIs. No delete/update of journals.
const MFC_LEDGER = 'MF振替分割履歴';
const MFC_DRAFT = 'MF_COMPOSITE_DRAFT_V1_';
function mfcBank_(t,c) {
  const b=mfBase_(t,c);
  if(!/^(三井住友法人-TRUNK NORTH|GMOあおぞらネット銀行法人口座|ゆうちょ銀行)( \/|$)/.test(b.name)||!['普通預金','当座預金'].includes(b.account_name)||!c.accounts.some(a=>a.id===b.account_id&&a.available))throw new Error('この画面は確認済みの法人用3銀行だけが対象です。');
  return b;
}
function mfcAccount_(c,name){const a=c.accounts.filter(a=>a.available&&a.name===name);if(a.length!==1)throw new Error('勘定科目を一意に確認できません。');return a[0];}
function mfcDetail_(account,value,sub){const d={account_id:account,value};if(sub)d.sub_account_id=sub;return d;}
function mfcSame_(a,b){return ['id','date','value','side','content','memo','connected_account_id','connected_sub_account_id','voucher_file_ids'].every(k=>JSON.stringify(a[k])===JSON.stringify(b[k]));}
function mfcGetSources(date,token){
  mfRequire_(token,'write');const o=mfOffice_(),c=mfContext_(o),q=mfRange_({startDate:date,endDate:date},o);q.journalizing_statuses=['none'];q.per_page=100;const out=[];
  for(let page=1;page<=10;page++){q.page=page;const r=mfApi_('/transactions',q);if(!Array.isArray(r.transactions)||!r.metadata||!Number.isInteger(r.metadata.total_pages))throw new Error('明細一覧を確認できません。');
    r.transactions.forEach(t=>{try{const b=mfcBank_(t,c);if(t.journalizing_status==='none'&&Number.isSafeInteger(t.value)&&t.value>0)out.push({id:t.id,date:t.date,value:t.value,side:t.side,content:t.content,bank:b.name});}catch(_){}});
    if(page>=r.metadata.total_pages)return out;
  }throw new Error('同日の明細が多すぎます。対象を会計側で確認してください。');
}
function mfcBuild_(input,o,c,rows,bases,id){
  if(rows.length!==2||rows[0].id===rows[1].id||rows[0].date!==rows[1].date)throw new Error('同日の異なる明細を2件選択してください。');
  if(mfTerm_(c,rows[0].date).tax_method!=='FREE')throw new Error('この画面は免税設定の年度に対応しています。');
  const lines=[],labels=[];
  function add(debit,credit,value,remark,dbLabel,crLabel){lines.push({debitor:debit,creditor:credit,remark});labels.push({debit:dbLabel,credit:crLabel,value,remark});}
  if(input.kind==='transfer'){
    const ei=rows.findIndex(t=>t.side==='EXPENSE'),ii=rows.findIndex(t=>t.side==='INCOME');
    if(ei<0||ii<0||ei===ii||rows[ei].value!==rows[ii].value||bases[ei].sub_account_id===bases[ii].sub_account_id||!bases[ei].sub_account_id||!bases[ii].sub_account_id)throw new Error('出金・入金の金額と、異なる銀行補助科目を確認してください。');
    add(mfcDetail_(bases[ii].account_id,rows[ii].value,bases[ii].sub_account_id),mfcDetail_(bases[ei].account_id,rows[ei].value,bases[ei].sub_account_id),rows[ii].value,'法人銀行間の資金移動（振替）',bases[ii].account_name+' / '+bases[ii].name,bases[ei].account_name+' / '+bases[ei].name);
  }else if(input.kind==='loans'){
    if(!Array.isArray(input.loans)||input.loans.length!==2)throw new Error('2本分の契約番号と元金・利息を入力してください。');
    const loan=mfcAccount_(c,'長期借入金'),interest=mfcAccount_(c,'支払利息'),seen=[];
    rows.forEach((t,i)=>{
      const x=input.loans.find(x=>x.transactionId===t.id),b=bases[i];
      if(t.side!=='EXPENSE'||!b.name.startsWith('GMOあおぞらネット銀行法人口座')||!/ニツポンセイサクキンユウコウコ/.test(t.content||'')||!x||!Number.isSafeInteger(x.principal)||x.principal<=0||!Number.isSafeInteger(x.interest)||x.interest<0||x.principal+x.interest!==t.value||!/^[0-9A-Za-z-]{3,30}$/.test(x.contract||'')||seen.includes(x.contract))throw new Error('公庫返済の契約番号・元金・利息と引落金額の一致を確認してください。');
      seen.push(x.contract);
      add(mfcDetail_(loan.id,x.principal),mfcDetail_(b.account_id,x.principal,b.sub_account_id),x.principal,'日本政策金融公庫 '+x.contract+' 元金返済',loan.name,b.account_name+' / '+b.name);
      if(x.interest)add(mfcDetail_(interest.id,x.interest),mfcDetail_(b.account_id,x.interest,b.sub_account_id),x.interest,'日本政策金融公庫 '+x.contract+' 支払利息',interest.name,b.account_name+' / '+b.name);
    });
  }else throw new Error('振替または公庫返済を選択してください。');
  return {journal:{transaction_date:rows[0].date,journal_type:'journal_entry',memo:'STEP複合 '+id,branches:lines},labels};
}
function mfcSheet_(){const ss=getSpreadsheet_();let s=ss.getSheetByName(MFC_LEDGER);if(!s){s=ss.insertSheet(MFC_LEDGER);s.appendRow(['処理ID','状態JSON']);s.setFrozenRows(1);}return s;}
function mfcRecords_(){const s=mfcSheet_(),n=s.getLastRow();if(n>5001)throw new Error('登録履歴の確認上限です。管理者へ連絡してください。');return n<2?[]:s.getRange(2,1,n-1,2).getValues().map((r,i)=>({row:i+2,id:r[0],data:JSON.parse(r[1])}));}
function mfcWrite_(d){const s=mfcSheet_(),r=mfcRecords_().filter(r=>r.id===d.id);if(r.length>1)throw new Error('登録履歴が重複しています。');d.updatedAt=new Date().toISOString();s.getRange(r.length?r[0].row:s.getLastRow()+1,1,1,2).setValues([[d.id,JSON.stringify(d)]]);SpreadsheetApp.flush();}
function mfcRead_(id,admin,o){mfId_(id);const r=mfcRecords_().filter(r=>r.id===id);if(r.length!==1||r[0].data.admin!==admin||r[0].data.officeCode!==o.code)throw new Error('登録履歴を確認できません。');return r[0].data;}
function mfcOverlap_(d){if(mfcRecords_().some(r=>r.id!==d.id&&r.data.officeCode===d.officeCode&&r.data.sources.some(t=>d.sources.some(x=>x.id===t.id))))throw new Error('選択明細には処理済み・要照合の履歴があります。再登録しません。');}
function mfcGuardSource_(officeCode,id){if(mfcRecords_().some(r=>r.data.officeCode===officeCode&&r.data.sources.some(t=>t.id===id)))throw new Error('この明細には振替・返済の処理履歴があります。結果を照合し、再登録しないでください。');}
function mfcGuardSingle_(officeCode,id){if(mfLedgerRead_(officeCode,id))throw new Error('この明細には1件登録の処理履歴があります。その結果を照合してください。');}
function mfcView_(d){return {id:d.id,kind:d.kind,date:d.sources[0].date,office:'株式会社エデュクレスト',officeCode:d.officeCode,sources:d.sources.map((t,i)=>({date:t.date,value:t.value,side:t.side,content:t.content,bank:d.bases[i].name})),lines:d.labels};}
function mfcPrepare(input,token){
  const admin=mfRequire_(token,'write'),o=mfOffice_(),c=mfContext_(o);input=input||{};
  if(!Array.isArray(input.transactionIds)||input.transactionIds.length!==2||new Set(input.transactionIds).size!==2)throw new Error('明細を2件選択してください。');
  const rows=input.transactionIds.map(id=>mfTransaction_(o,id)),bases=rows.map(t=>mfcBank_(t,c));rows.forEach((t,i)=>{mfcGuardSingle_(o.code,t.id);mfAssertUnregistered_(t,o,bases[i]);});
  const id=Utilities.getUuid(),built=mfcBuild_(input,o,c,rows,bases,id);
  const d={id,admin,session:authDigest_(token),officeCode:o.code,kind:input.kind,input,sources:rows,bases,payload:{journal:built.journal},labels:built.labels,expires:Date.now()+10*60000,state:'prepared'};
  const lock=LockService.getScriptLock();lock.waitLock(10000);try{mfcOverlap_(d);
    const p=PropertiesService.getScriptProperties(),all=p.getProperties();Object.keys(all).filter(k=>k.startsWith(MFC_DRAFT)).forEach(k=>{try{if(JSON.parse(all[k]).expires<Date.now())p.deleteProperty(k);}catch(_){}});
    const json=JSON.stringify(d);if(Utilities.newBlob(json).getBytes().length>8500)throw new Error('確認情報が大きすぎます。会計側で確認してください。');p.setProperty(MFC_DRAFT+id,json);
  }finally{lock.releaseLock();}return mfcView_(d);
}
function mfcDraft_(id,token,admin,o){mfId_(id);const raw=PropertiesService.getScriptProperties().getProperty(MFC_DRAFT+id),d=raw&&JSON.parse(raw);if(!d||d.admin!==admin||d.officeCode!==o.code||d.session!==authDigest_(token)||d.expires<Date.now())throw new Error('確認期限が切れたかログイン状態が変わりました。候補を作り直してください。');return d;}
function mfcVerifyJournal_(j,d){
  if(!j||j.is_realized!==true||j.memo!==d.payload.journal.memo||j.transaction_date!==d.payload.journal.transaction_date||j.journal_type!==d.payload.journal.journal_type||!Array.isArray(j.branches)||j.branches.length!==d.payload.journal.branches.length)return false;
  return d.payload.journal.branches.every((b,i)=>{const a=j.branches[i];return a.remark===b.remark&&['debitor','creditor'].every(side=>{const x=a[side],y=b[side];return x&&x.account_id===y.account_id&&(x.sub_account_id||null)===(y.sub_account_id||null)&&x.value===y.value&&mfTaxMatches_(x,{taxMethod:'FREE'});});});
}
function mfcCheck_(d,o){
  let j;if(d.journalId)j=mfApi_('/journals/'+mfId_(d.journalId),{office_code:o.code}).journal;
  else{const hits=mfAllJournals_(o,d.sources[0].date).filter(j=>j.memo===d.payload.journal.memo);if(hits.length!==1)return {state:'uncertain',message:'仕訳の結果を一意に確認できません。再送せず会計側を確認してください。',id:d.id};j=hits[0];}
  if(!mfcVerifyJournal_(j,d))return {state:'mismatch',message:'登録内容と仕訳が一致しません。再送せず会計側を確認してください。',id:d.id};
  d.journalId=j.id;d.journalNumber=j.number;d.journalVerified=true;const now=d.sources.map(t=>mfTransaction_(o,t.id));
  if(now.some((t,i)=>!mfcSame_(t,d.sources[i])||!['none','excluded'].includes(t.journalizing_status)))return {state:'mismatch',message:'元明細の内容・登録状態が変わっています。追加処理せず確認してください。',id:d.id};
  const complete=now.every(t=>t.journalizing_status==='excluded');d.state=complete?'complete':'journal_verified';mfcWrite_(d);
  return {state:d.state,id:d.id,journalId:j.id,journalNumber:j.number,message:complete?'仕訳の登録・借貸と元明細の対象外状態を再取得して照合しました。':'仕訳は照合済みです。元明細の対象外処理は未完了です。',view:mfcView_(d),canFinish:!complete&&!d.exclusionAttempted};
}
function mfcExclude_(d,o){
  const checked=mfcCheck_(d,o);if(checked.state!=='journal_verified')return checked;
  if(d.exclusionAttempted)return Object.assign(checked,{message:'対象外要求の結果を確定できません。再送せず会計側の明細を確認してください。',canFinish:false});
  d.exclusionAttempted=true;d.state='excluding';mfcWrite_(d);
  const ids=d.sources.map(t=>t.id);
  try{const result=mfHttp_('https://api-accounting.moneyforward.com/api/v3/transactions/statuses?'+mfQuery_({office_code:o.code,to:'excluded'}),{method:'put',contentType:'application/json',headers:{Authorization:'Bearer '+mfJwt_(mfKey_()),Accept:'application/json'},payload:JSON.stringify({transaction_ids:ids})});
    if(!Array.isArray(result.transaction_ids)||JSON.stringify(result.transaction_ids.slice().sort())!==JSON.stringify(ids.slice().sort()))throw new Error('対象外応答が一致しません。');
  }catch(_){d.state='exclusion_uncertain';mfcWrite_(d);return {state:d.state,id:d.id,journalId:d.journalId,journalNumber:d.journalNumber,message:'仕訳は照合済みです。元明細の対象外要求は結果確認が必要です。再送せず照合してください。'};}
  return mfcCheck_(d,o);
}
function mfcConfirm(id,confirmed,token){
  const admin=mfRequire_(token,'write');if(confirmed!==true)throw new Error('仕訳内容と元明細2件の対象外処理を確認してください。');const o=mfOffice_(),d=mfcDraft_(id,token,admin,o),lock=LockService.getScriptLock();lock.waitLock(10000);
  try{const prior=mfcRecords_().filter(r=>r.id===d.id);if(prior.length)return mfcCheck_(mfcRead_(id,admin,o),o);mfcOverlap_(d);
    const c=mfContext_(o),now=d.sources.map(t=>mfTransaction_(o,t.id)),bases=now.map(t=>mfcBank_(t,c));now.forEach((t,i)=>{if(!mfcSame_(t,d.sources[i])||JSON.stringify(bases[i])!==JSON.stringify(d.bases[i]))throw new Error('元明細・口座設定が変更されています。');mfcGuardSingle_(o.code,t.id);mfAssertUnregistered_(t,o,bases[i]);});
    const built=mfcBuild_(d.input,o,c,now,bases,d.id);if(JSON.stringify({journal:built.journal})!==JSON.stringify(d.payload))throw new Error('候補の科目設定が変更されています。');
    d.state='submitting';mfcWrite_(d); // Durable before the only journal POST.
    try{const r=mfApi_('/journals',{office_code:o.code},d.payload);if(!r.journal||!r.journal.id)throw new Error('仕訳応答を確認できません。');d.journalId=r.journal.id;d.state='posted';mfcWrite_(d);}catch(_){d.state='uncertain';mfcWrite_(d);return {state:'uncertain',id:d.id,message:'仕訳要求の結果を確認できません。再送せず結果を照合してください。'};}
    try{return mfcExclude_(d,o);}catch(_){return {state:'uncertain',id:d.id,journalId:d.journalId,message:'仕訳・元明細の結果を照合してください。登録要求は再送しません。'};}
  }finally{lock.releaseLock();}
}
function mfcCheckResult(id,token){const admin=mfRequire_(token,'write'),o=mfOffice_(),lock=LockService.getScriptLock();lock.waitLock(10000);try{return mfcCheck_(mfcRead_(id,admin,o),o);}finally{lock.releaseLock();}}
function mfcFinishSources(id,confirmed,token){const admin=mfRequire_(token,'write');if(confirmed!==true)throw new Error('元明細を対象外にすることを確認してください。');const o=mfOffice_(),lock=LockService.getScriptLock();lock.waitLock(10000);try{return mfcExclude_(mfcRead_(id,admin,o),o);}finally{lock.releaseLock();}}
function mfcGetAttempts(token){const admin=mfRequire_(token,'write'),o=mfOffice_();return mfcRecords_().filter(r=>r.data.admin===admin&&r.data.officeCode===o.code).slice(-50).reverse().map(r=>({id:r.id,date:r.data.sources[0].date,kind:r.data.kind,state:r.data.state,journalNumber:r.data.journalNumber||null}));}
