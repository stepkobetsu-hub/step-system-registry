// Official V3 vouchers API: https://developers.api-accounting.moneyforward.com/specs/vouchers
// One PDF per operation prevents ambiguous partial multi-file uploads.
const MF_VOUCHER_DRAFT_PREFIX = 'MF_VOUCHER_DRAFT_V1_';
const MF_VOUCHER_LEDGER = 'MF書類添付履歴';
const MF_VOUCHER_LIMIT = 5000000;
function mfVoucherName_(value) {
  const name = String(value || '').trim();
  if (!name || name.length > 255 || /[\\/\u0000-\u001f\u007f]/.test(name) || !/\.pdf$/i.test(name)) throw new Error('255文字以内のPDFファイル名を指定してください。');
  return name;
}
function mfVoucherBytes_(data) {
  if (typeof data !== 'string' || !data || data.length > Math.ceil(MF_VOUCHER_LIMIT/3)*4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(data) || data.length%4 !== 0) throw new Error('PDFデータを確認してください（1件5MBまで）。');
  let bytes; try { bytes = Utilities.base64Decode(data); } catch (_) { throw new Error('PDFデータを読み取れません。'); }
  mfCheckPdf_(bytes); return bytes;
}
function mfCheckPdf_(bytes) {
  if (!bytes || bytes.length < 16 || bytes.length > MF_VOUCHER_LIMIT || String.fromCharCode.apply(null,bytes.slice(0,5)) !== '%PDF-') throw new Error('PDF形式・サイズを確認してください（1件5MBまで）。');
  const tail = bytes.slice(-4096).map(b => String.fromCharCode((b+256)%256)).join('');
  if (tail.indexOf('%%EOF') < 0) throw new Error('PDFの終端を確認できません。元のPDFを選び直してください。');
}
function mfVoucherHash_(bytes) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,bytes).map(b=>('0'+((b+256)%256).toString(16)).slice(-2)).join('');
}
function mfJournalSnapshot_(j) {
  return authDigest_(JSON.stringify({id:j.id,date:j.transaction_date,realized:j.is_realized,transactionId:j.transaction_id||null,branches:j.branches}));
}
function mfVoucherTarget_(input,office) {
  if (input.transactionId && !input.journalId) {
    const t = mfTransaction_(office,mfId_(input.transactionId));
    if (!Number.isSafeInteger(t.value) || t.value <= 0 || t.journalizing_status !== 'none') throw new Error('未仕訳明細を選び直すか、登録済み仕訳から添付してください。');
    return {kind:'transaction',transaction:t,date:t.date,amount:t.value,label:t.content||'',snapshot:authDigest_(JSON.stringify(t))};
  }
  if (input.journalId && !input.transactionId) {
    const j = mfApi_('/journals/'+mfId_(input.journalId),{office_code:office.code}).journal;
    if (!j || j.id !== input.journalId || j.is_realized !== true) throw new Error('添付対象の登録済み仕訳を確認できません。');
    const amount = (j.branches||[]).reduce((n,b)=>n+(b.debitor?Number(b.debitor.value):0),0);
    if (!Number.isSafeInteger(amount) || amount <= 0) throw new Error('仕訳金額を確認できません。');
    return {kind:'journal',journalId:j.id,number:j.number,date:j.transaction_date,amount,label:(j.branches||[]).map(b=>b.remark||'').join(' / '),snapshot:mfJournalSnapshot_(j)};
  }
  throw new Error('添付先の明細または仕訳を1件選択してください。');
}
function mfVoucherStagingFolder_() {
  const p = PropertiesService.getScriptProperties(), key = 'MF_VOUCHER_STAGING_FOLDER_V1';
  let id = p.getProperty(key);
  if (id) return DriveApp.getFolderById(id);
  const folder = DriveApp.createFolder('STEP会計_書類添付準備');
  p.setProperty(key,folder.getId()); return folder;
}
function mfVoucherFile_(input) {
  if (input.fileData && !input.driveUrl) {
    const name = mfVoucherName_(input.fileName), bytes = mfVoucherBytes_(input.fileData);
    const file = mfVoucherStagingFolder_().createFile(Utilities.newBlob(bytes,'application/pdf','STEP_MF_TEMP_'+Utilities.getUuid()+'.pdf'));
    return {fileId:file.getId(),name,bytes,staged:true,stageName:file.getName()};
  }
  if (input.driveUrl && !input.fileData) {
    const match = /^https:\/\/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]{10,})\/(?:view|preview)(?:\?[^\s]*)?$/.exec(String(input.driveUrl).trim());
    if (!match) throw new Error('保存済みPDFのGoogle Drive「ファイルを開く」URLを指定してください。');
    const folderId = invConfig_().folderId, file = DriveApp.getFileById(match[1]);
    const parents = file.getParents(); let allowed = false;
    while (parents.hasNext()) if (parents.next().getId() === folderId) allowed = true;
    if (!allowed || file.isTrashed() || file.getMimeType() !== 'application/pdf') throw new Error('Gmail請求書保存先フォルダーにあるPDFのみ指定できます。');
    if (file.getSize() > MF_VOUCHER_LIMIT) throw new Error('PDFは1件5MBまでです。');
    const bytes = file.getBlob().getBytes(); mfCheckPdf_(bytes);
    return {fileId:file.getId(),name:mfVoucherName_(file.getName()),bytes,staged:false};
  }
  throw new Error('パソコンのPDFまたは保存済みDrive PDFのどちらかを指定してください。');
}
function mfVoucherDraft_(id,token,admin) {
  if (!/^[0-9a-f-]{36}$/i.test(String(id||''))) throw new Error('書類の確認情報を取得できません。');
  const raw = PropertiesService.getScriptProperties().getProperty(MF_VOUCHER_DRAFT_PREFIX+id), d = raw && JSON.parse(raw);
  if (!d || d.admin !== admin || d.session !== authDigest_(token) || d.expires < Date.now()) throw new Error('書類の確認期限が切れたか、ログイン状態が変わりました。書類を選び直してください。');
  return d;
}
function mfReadVoucherBytes_(d) {
  const file = DriveApp.getFileById(d.fileId);
  if (file.isTrashed() || file.getSize() !== d.size) throw new Error('元のPDFが変更・削除されています。');
  const bytes = file.getBlob().getBytes(); mfCheckPdf_(bytes);
  if (mfVoucherHash_(bytes) !== d.hash) throw new Error('PDFが変更されています。書類を選び直してください。');
  return bytes;
}
function mfCleanupVoucherDrafts_() {
  const p = PropertiesService.getScriptProperties(), all = p.getProperties(); let count = 0;
  Object.keys(all).filter(k=>k.indexOf(MF_VOUCHER_DRAFT_PREFIX)===0).forEach(k=>{
    if (count >= 20) return;
    let d; try { d=JSON.parse(all[k]); } catch (_) { return; }
    if (!(d.expires < Date.now())) return; count++;
    if (d.staged && d.fileId && /^STEP_MF_TEMP_/.test(d.stageName||'')) {
      try { const f=DriveApp.getFileById(d.fileId); if(f.getName()===d.stageName) f.setTrashed(true); } catch (_) { return; }
    }
    p.deleteProperty(k);
  });
}
function mfPrepareAttachment(input,token) {
  const admin = mfRequire_(token,'write'), office = mfOffice_(); input=input||{};
  const target = mfVoucherTarget_(input,office);
  mfCleanupVoucherDrafts_();
  const file = mfVoucherFile_(input), id = Utilities.getUuid();
  const d = {id,admin,session:authDigest_(token),officeCode:office.code,target,name:file.name,fileId:file.fileId,staged:file.staged,stageName:file.stageName||'',size:file.bytes.length,hash:mfVoucherHash_(file.bytes),expires:Date.now()+24*3600000};
  PropertiesService.getScriptProperties().setProperty(MF_VOUCHER_DRAFT_PREFIX+id,JSON.stringify(d));
  return {id,name:d.name,size:d.size,hash:d.hash,target};
}
function mfPreviewAttachment(id,token) {
  const admin=mfRequire_(token,'write'), d=mfVoucherDraft_(id,token,admin), office=mfOffice_();
  if(d.officeCode!==office.code)throw new Error('対象事業者が一致しません。');
  return {name:d.name,fileData:Utilities.base64Encode(mfReadVoucherBytes_(d))};
}
function mfVoucherLedger_() {
  const ss=getSpreadsheet_();let s=ss.getSheetByName(MF_VOUCHER_LEDGER);
  if(!s){s=ss.insertSheet(MF_VOUCHER_LEDGER);s.appendRow(['照合キー','添付状態JSON']);s.setFrozenRows(1);}return s;
}
function mfVoucherAttemptRead_(key) {
  const s=mfVoucherLedger_();if(s.getLastRow()<2)return null;
  const rows=s.getRange(2,1,s.getLastRow()-1,1).createTextFinder(key).matchEntireCell(true).findAll();
  if(rows.length>1)throw new Error('書類の登録履歴が重複しています。');
  return rows.length?JSON.parse(s.getRange(rows[0].getRow(),2).getValue()):null;
}
function mfVoucherAttemptWrite_(r) {
  const s=mfVoucherLedger_(),rows=s.getLastRow()<2?[]:s.getRange(2,1,s.getLastRow()-1,1).createTextFinder(r.key).matchEntireCell(true).findAll();
  if(rows.length>1)throw new Error('書類の登録履歴が重複しています。');
  r.updatedAt=new Date().toISOString();
  s.getRange(rows.length?rows[0].getRow():s.getLastRow()+1,1,1,2).setValues([[r.key,JSON.stringify(r)]]);SpreadsheetApp.flush();
}
function mfAttachmentJournal_(d,office) {
  if(d.target.kind==='transaction'){
    const entry=mfLedgerRead_(office.code,d.target.transaction.id);
    if(!entry||entry.state!=='verified'||!entry.journalId)throw new Error('仕訳の登録・照合を完了してから添付してください。');
    const t=mfTransaction_(office,d.target.transaction.id), original=d.target.transaction;
    if(t.journalizing_status!=='registered'||!['id','date','value','side','content','connected_account_id','connected_sub_account_id'].every(k=>t[k]===original[k]))throw new Error('添付対象の明細が変更されています。');
    const j=mfApi_('/journals/'+mfId_(entry.journalId),{office_code:office.code}).journal;
    if(!mfVerifiedJournal_(j,entry))throw new Error('登録済み仕訳が確認時の内容と一致しません。');return j;
  }
  const j=mfApi_('/journals/'+mfId_(d.target.journalId),{office_code:office.code}).journal;
  if(!j||j.id!==d.target.journalId||mfJournalSnapshot_(j)!==d.target.snapshot)throw new Error('添付対象の仕訳が変更されています。書類と仕訳を確認し直してください。');return j;
}
function mfVoucherReconcile_(r,office) {
  const j=mfApi_('/journals/'+mfId_(r.journalId),{office_code:office.code}).journal;
  if(!j||j.id!==r.journalId||mfJournalSnapshot_(j)!==r.journalSnapshot)return {state:'mismatch',message:'添付先の仕訳内容が変わっています。再送せず確認してください。',name:r.name};
  const ids=j.voucher_file_ids||[];
  if(r.voucherId&&ids.includes(r.voucherId)){
    r.state='verified';mfVoucherAttemptWrite_(r);
    return {state:'verified',message:'PDFの保存と仕訳への添付を、会計APIで再取得して確認しました。',name:r.name,journalNumber:j.number,voucherId:r.voucherId,attachmentCount:ids.length};
  }
  return {state:'uncertain',message:'書類の保存・添付結果を確認できません。再送せず、マネーフォワード会計／クラウドBoxで確認してください。',name:r.name,journalNumber:j.number};
}
function mfConfirmAttachment(id,confirmed,token) {
  const admin=mfRequire_(token,'write');if(confirmed!==true)throw new Error('書類の取引先・日付・金額と添付先を確認してください。');
  const d=mfVoucherDraft_(id,token,admin),office=mfOffice_();if(d.officeCode!==office.code)throw new Error('対象事業者が一致しません。');
  const bytes=mfReadVoucherBytes_(d),lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    const j=mfAttachmentJournal_(d,office),key=authDigest_(office.code+':'+j.id+':'+d.hash),prior=mfVoucherAttemptRead_(key);
    if(prior)return mfVoucherReconcile_(prior,office); // A timeout/error never resubmits.
    if((j.voucher_file_ids||[]).length>=5)throw new Error('この仕訳には既に5件の書類が添付されています。');
    const r={key,id:d.id,admin,officeCode:office.code,journalId:j.id,journalSnapshot:mfJournalSnapshot_(j),name:d.name,size:d.size,hash:d.hash,state:'submitting',beforeIds:j.voucher_file_ids||[],submittedAt:new Date().toISOString()};
    mfVoucherAttemptWrite_(r);
    try{
      const result=mfApi_('/vouchers',{office_code:office.code},{journal_id:j.id,voucher_files:[{file_name:d.name,file_data:Utilities.base64Encode(bytes)}]});
      const files=result.voucher_file_ids;
      if(!Array.isArray(files)||files.length!==1||files[0].file_name!==d.name||!files[0].file_id||r.beforeIds.includes(files[0].file_id))throw new Error('書類保存の応答を一意に確認できません。');
      r.voucherId=String(files[0].file_id);r.state='uploaded';mfVoucherAttemptWrite_(r);
    }catch(_){r.state='uncertain';mfVoucherAttemptWrite_(r);return {state:'uncertain',message:'書類の保存要求の結果を確認できません。再送せず「添付結果を照合」で確認してください。',name:d.name};}
    try{return mfVoucherReconcile_(r,office);}catch(_){return {state:'uncertain',message:'PDFの保存要求を送信しました。添付結果の照合を実行してください。',name:d.name};}
  }finally{lock.releaseLock();}
}
function mfCheckAttachment(id,token) {
  const admin=mfRequire_(token,'write'),d=mfVoucherDraft_(id,token,admin),office=mfOffice_();
  if(d.officeCode!==office.code)throw new Error('対象事業者が一致しません。');
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try{const j=mfAttachmentJournal_(d,office),r=mfVoucherAttemptRead_(authDigest_(office.code+':'+j.id+':'+d.hash));if(!r)throw new Error('この書類の保存要求は送信されていません。');return mfVoucherReconcile_(r,office);}finally{lock.releaseLock();}
}
