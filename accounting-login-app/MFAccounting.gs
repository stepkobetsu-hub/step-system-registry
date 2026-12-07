// Money Forward Cloud Accounting V3. Official specification checked 2026-12-07:
// https://developers.api-accounting.moneyforward.com/v3/openapi.yaml
// https://developers.biz.moneyforward.com/docs/tutorials/api-keys/step-2-exchange-for-jwt/
// Secrets never enter Sheets, client responses, logs, or source control.
const MF_TARGET_NAME = '株式会社エデュクレスト';
const MF_KEY_PROPERTY = 'MF_ACCOUNTING_API_KEY';
const MF_OFFICE_PROPERTY = 'MF_ACCOUNTING_OFFICE_CODE';
const MF_DRAFT_PREFIX = 'MF_ACCOUNTING_DRAFT_V1_';
const MF_LEDGER_SHEET = 'MF仕訳登録履歴';

function mfRequire_(token, action) {
  const id = requireAppSession_(token, action || 'view');
  // Use the existing master and central permission service for every RPC.
  const record = verifyAppSession_(token);
  if (action === 'settings' && record.level < 4) throw new Error('接続設定は権限4の管理者が操作してください。');
  if (action === 'write' && record.level < 3) throw new Error('仕訳登録は権限3以上で操作してください。');
  return id;
}
function mfKey_() {
  const p = PropertiesService.getScriptProperties();
  return p.getProperty(MF_KEY_PROPERTY) || p.getProperty('MF_API_KEY') || '';
}
function mfHttp_(url, options) {
  let response;
  try { response = UrlFetchApp.fetch(url, Object.assign({muteHttpExceptions:true, followRedirects:false}, options)); }
  catch (_) { throw new Error('MF_NETWORK: 会計APIの応答を確認できません。登録操作の再送は行わず、登録結果を照合してください。'); }
  const status = response.getResponseCode();
  if (status < 200 || status >= 300) {
    // Do not echo provider responses: they may contain credentials or financial data.
    const messages = {401:'認証が無効です。APIキーの有効性を確認してください。',403:'APIキーの事業者・操作権限を確認してください。',429:'会計APIの利用上限です。時間をおいて再取得してください。'};
    let detail = '';
    try {
      const body = JSON.parse(response.getContentText());
      detail = (body.errors || []).slice(0,3).map(e => String(e.code || '') + ' ' + String(e.message || '')).join(' / ');
      const bearer = options && options.headers && options.headers.Authorization;
      if (bearer) detail = detail.split(bearer).join('[認証情報]').split(bearer.replace(/^Bearer /,'')).join('[認証情報]');
      detail = detail.replace(/mf_api_[A-Za-z0-9_-]+|eyJ[A-Za-z0-9_.-]+|[A-Za-z0-9%+_=/.-]{24,}/g,'[識別子]').replace(/[\r\n<>]/g,' ').slice(0,320);
    } catch (_) {}
    const error = new Error('MF_HTTP_' + status + ': ' + (messages[status] || '会計APIが要求を受け付けませんでした。') + (detail ? ' ' + detail : ''));
    error.httpStatus = status;
    throw error;
  }
  try { return JSON.parse(response.getContentText()); }
  catch (_) { throw new Error('MF_RESPONSE: 会計APIの応答形式を確認できません。'); }
}
function mfJwt_(key, refresh) {
  if (!key) throw new Error('MF_NOT_CONFIGURED: 発行済みAPIキーを接続設定へ登録してください。');
  const cache = CacheService.getScriptCache(), ck = 'MF_JWT_' + authDigest_(key);
  const cached = !refresh && cache.get(ck);
  if (cached) return cached;
  const data = mfHttp_('https://api.biz.moneyforward.com/auth/exchange', {method:'post', headers:{Authorization:'Bearer ' + key}});
  if (!data.access_token || data.token_type !== 'Bearer' || !(data.expires_in > 120)) throw new Error('MF_TOKEN: 認証応答を確認できません。');
  cache.put(ck, data.access_token, Math.min(3300, data.expires_in - 120));
  return data.access_token;
}
function mfQuery_(query) {
  return Object.keys(query).filter(k => query[k] !== undefined && query[k] !== null && query[k] !== '').flatMap(k => {
    const values = Array.isArray(query[k]) ? query[k] : [query[k]];
    return values.map(v => {
      // V3 returns pre-encoded IDs. Normalize exactly once; never double encode.
      let value = String(v);
      if (/^(ids|transaction_ids|.*_id)$/.test(k)) { try { value = decodeURIComponent(value); } catch (_) { throw new Error('明細IDの形式を確認できません。'); } }
      return encodeURIComponent(k) + '=' + encodeURIComponent(value);
    });
  }).join('&');
}
function mfApi_(path, query, body, key) {
  if (!/^\/(accessible_offices|offices|accounts|taxes|connected_accounts|term_settings|vouchers|transactions|transactions\/journalize|journals|journals\/[A-Za-z0-9%+_=-]+)$/.test(path)) throw new Error('未対応の会計APIです。');
  key = key || mfKey_();
  const url = 'https://api-accounting.moneyforward.com/api/v3' + path + '?' + mfQuery_(query || {});
  const options = {method:body ? 'post' : 'get', headers:{Authorization:'Bearer ' + mfJwt_(key), Accept:'application/json'}};
  if (body) { options.contentType = 'application/json'; options.payload = JSON.stringify(body); }
  try { return mfHttp_(url, options); }
  catch (e) {
    // Refresh only safe reads. Never retry a POST, including after 401 or timeout.
    if (!body && String(e.message).indexOf('MF_HTTP_401:') === 0) {
      options.headers.Authorization = 'Bearer ' + mfJwt_(key, true);
      return mfHttp_(url, options);
    }
    throw e;
  }
}
function mfName_(s) { return String(s || '').normalize('NFKC').replace(/[\s　]/g, ''); }
function mfValidateOffice_(office, code) {
  if (!office || mfName_(office.name) !== mfName_(MF_TARGET_NAME) || office.type !== 'CORPORATE' || office.code !== code) throw new Error('対象事業者が株式会社エデュクレストと一致しないため停止しました。');
  return office;
}
function mfOffice_() {
  const code = PropertiesService.getScriptProperties().getProperty(MF_OFFICE_PROPERTY);
  if (!/^\d{4}-\d{4}$/.test(code || '')) throw new Error('MF_NOT_CONFIGURED: 接続設定で事業者を確認してください。');
  return mfValidateOffice_(mfApi_('/offices', {office_code:code}), code);
}
function mfGetStatus(token) {
  mfRequire_(token);
  const p = PropertiesService.getScriptProperties();
  return {configured:!!mfKey_() && !!p.getProperty(MF_OFFICE_PROPERTY), hasKey:!!mfKey_(), target:MF_TARGET_NAME, officeCode:p.getProperty(MF_OFFICE_PROPERTY) || ''};
}
function mfSaveConnection(inputKey, token) {
  mfRequire_(token, 'settings');
  const key = String(inputKey || '').trim() || mfKey_();
  if (!key || key.length > 4096 || /\s/.test(key)) throw new Error('発行済みAPIキーを入力してください。');
  const offices = mfApi_('/accessible_offices', {}, null, key).accessible_offices;
  if (!Array.isArray(offices)) throw new Error('事業者一覧の応答を確認できません。');
  const matches = offices.filter(o => mfName_(o.name) === mfName_(MF_TARGET_NAME) && o.type === 'CORPORATE');
  if (matches.length !== 1 || !/^\d{4}-\d{4}$/.test(matches[0].code)) throw new Error('対象の法人事業者を一意に確認できません。APIキーの対象事業者を確認してください。');
  const office = mfValidateOffice_(mfApi_('/offices', {office_code:matches[0].code}, null, key), matches[0].code);
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    PropertiesService.getScriptProperties().setProperties({[MF_KEY_PROPERTY]:key, [MF_OFFICE_PROPERTY]:office.code});
  } finally { lock.releaseLock(); }
  return {configured:true, target:office.name, officeCode:office.code};
}
function mfContext_(office) {
  const q = {office_code:office.code};
  return {office, accounts:mfApi_('/accounts', Object.assign({available:true},q)).accounts,
    taxes:mfApi_('/taxes', Object.assign({available:true},q)).taxes,
    connectedAccounts:mfApi_('/connected_accounts', q).connected_accounts,
    termSettings:mfApi_('/term_settings',q).term_settings};
}
function mfTerm_(context,date) {
  const rows = (context.termSettings || []).filter(p => p.start_date <= date && p.end_date >= date);
  if (rows.length !== 1 || !['FREE','SIMPLE','PROPORTIONAL_ALLOCATION','INDIVIDUAL_ALLOCATION'].includes(rows[0].tax_method)) throw new Error('対象日の会計年度・課税設定を確認できません。');
  return rows[0];
}
function mfGetContext(token) { mfRequire_(token); return mfContext_(mfOffice_()); }
function mfDate_(value) {
  value = String(value || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || new Date(value + 'T00:00:00Z').toISOString().slice(0,10) !== value) throw new Error('日付を確認してください。');
  return value;
}
function mfRange_(input, office) {
  input = input || {};
  const start = mfDate_(input.startDate), end = mfDate_(input.endDate);
  if (start > end || Date.parse(end) - Date.parse(start) > 366*86400000 || !(office.accounting_periods || []).some(p => p.start_date <= start && p.end_date >= end)) throw new Error('同じ会計期間内で開始日と終了日を指定してください。');
  const page = Number(input.page || 1);
  if (!Number.isInteger(page) || page < 1 || page > 100000) throw new Error('ページ番号が不正です。');
  return {office_code:office.code, start_date:start, end_date:end, page, per_page:50};
}
function mfGetTransactions(input, token) {
  mfRequire_(token); const office = mfOffice_(), q = mfRange_(input,office);
  q.journalizing_statuses = ['none']; q.order = 'desc';
  if (input.connectedAccountId) q.connected_account_id = mfId_(input.connectedAccountId);
  return mfApi_('/transactions', q);
}
function mfGetJournals(input, token) {
  mfRequire_(token); const office = mfOffice_();
  return mfApi_('/journals', mfRange_(input,office));
}
function mfId_(id) {
  if (typeof id !== 'string' || !id || id.length > 500 || !/^[A-Za-z0-9%+_=/.-]+$/.test(id)) throw new Error('会計データのIDが不正です。');
  return id;
}
function mfTransaction_(office, id) {
  const rows = mfApi_('/transactions', {office_code:office.code, ids:[mfId_(id)]}).transactions;
  if (!Array.isArray(rows) || rows.length !== 1 || rows[0].id !== id) throw new Error('対象明細を一意に取得できません。');
  return rows[0];
}
function mfBase_(t, context) {
  const parent = context.connectedAccounts.find(a => a.id === t.connected_account_id);
  const base = parent && (t.connected_sub_account_id ? (parent.connected_sub_accounts || []).find(a => a.id === t.connected_sub_account_id) : parent);
  if (!base || !base.account_id) throw new Error('連携口座の勘定科目が未設定です。会計側で設定してください。');
  const account = context.accounts.find(a => a.id === base.account_id);
  if (!account) throw new Error('連携口座の科目を確認できません。');
  return {account_id:account.id, account_name:account.name, sub_account_id:base.sub_account_id || null,
    name:parent.name + (base !== parent ? ' / ' + base.name : '')};
}
function mfAllJournals_(office, date, transactionId) {
  const rows = []; let page = 1;
  do {
    const q = {office_code:office.code,start_date:date,end_date:date,page,per_page:500};
    if (transactionId) q.transaction_ids = [transactionId];
    const r = mfApi_('/journals', q);
    if (!Array.isArray(r.journals) || !r.metadata || !Number.isInteger(r.metadata.total_pages)) throw new Error('重複照合の仕訳一覧を確認できません。');
    rows.push.apply(rows,r.journals);
    if (page >= r.metadata.total_pages) return rows;
  } while (++page <= 20);
  throw new Error('照合対象が多いため停止しました。会計側で確認してください。');
}
function mfAssertUnregistered_(t, office, base) {
  if (typeof mfcGuardSource_ === 'function') mfcGuardSource_(office.code,t.id);
  if (t.journalizing_status !== 'none' || !Number.isSafeInteger(t.value) || t.value <= 0 || !['INCOME','EXPENSE'].includes(t.side)) throw new Error('未仕訳の正の金額の明細だけが対象です。一覧を再取得してください。');
  const sameDay = mfAllJournals_(office,t.date);
  if (sameDay.some(j => j.transaction_id === t.id)) throw new Error('この明細は登録済みです。再登録しません。');
  // Also block a manual journal with matching day/amount and the same bank/card
  // account. Content may be edited in the accounting UI, so do not rely on it.
  const side = t.side === 'EXPENSE' ? 'creditor' : 'debitor';
  if (sameDay.some(j => (j.branches || []).some(b => b[side] && b[side].account_id === base.account_id && (b[side].sub_account_id || null) === base.sub_account_id && b[side].value === t.value))) throw new Error('同日・同額・同じ連携口座の仕訳があります。二重登録防止のため停止しました。会計側で照合してください。');
}
function mfDraftKey_(id) { return MF_DRAFT_PREFIX + mfId_(id); }
function mfCleanupDrafts_() {
  const p = PropertiesService.getScriptProperties(), all = p.getProperties();
  Object.keys(all).filter(k => k.indexOf(MF_DRAFT_PREFIX) === 0).forEach(k => {
    try { if (JSON.parse(all[k]).expires < Date.now()) p.deleteProperty(k); } catch (_) { p.deleteProperty(k); }
  });
}
function mfPrepareJournal(input, token) {
  const admin = mfRequire_(token,'write'), office = mfOffice_(), context = mfContext_(office);
  input = input || {};
  const t = mfTransaction_(office,input.transactionId), base = mfBase_(t,context);
  mfAssertUnregistered_(t,office,base);
  const account = context.accounts.find(a => a.id === input.accountId && a.available);
  const term = mfTerm_(context,t.date), free = term.tax_method === 'FREE';
  const tax = free ? {id:null,name:'対象外（会計設定：免税）'} : context.taxes.find(a => a.id === input.taxId && a.available);
  if (free && (input.taxId !== '__FREE__' || input.invoiceKind !== 'INVOICE_KIND_NOT_TARGET')) throw new Error('免税設定に合わせて対象外を選択してください。');
  if (!account || !tax) throw new Error('勘定科目と税区分を選択してください。');
  const sub = input.subAccountId ? (account.sub_accounts || []).find(s => s.id === input.subAccountId) : null;
  if (input.subAccountId && !sub) throw new Error('補助科目と勘定科目が一致しません。');
  const kinds = ['INVOICE_KIND_NOT_TARGET','INVOICE_KIND_QUALIFIED','INVOICE_KIND_UNQUALIFIED_80','INVOICE_KIND_UNQUALIFIED_70','INVOICE_KIND_UNQUALIFIED_50','INVOICE_KIND_UNQUALIFIED_30','INVOICE_KIND_UNQUALIFIED'];
  if (!kinds.includes(input.invoiceKind)) throw new Error('インボイス区分を選択してください。');
  const remark = String(input.remark || '').trim();
  if (!remark || remark.length > 200) throw new Error('摘要を1〜200文字で入力してください。');
  const payload = {transaction_id:t.id,transaction_date:t.date,account_id:account.id,remark};
  if (!free) { payload.tax_id = tax.id; payload.invoice_kind = input.invoiceKind; }
  if (sub) payload.sub_account_id = sub.id;
  const draft = {id:Utilities.getUuid(), admin, session:authDigest_(token), expires:Date.now()+10*60000,
    officeCode:office.code,transaction:t,base,payload,taxMethod:term.tax_method,accountName:account.name,subAccountName:sub ? sub.name : '',taxName:tax.name};
  mfCleanupDrafts_();
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const prior = mfLedgerRead_(office.code,t.id);
    if (prior && !mfCanCorrect_(prior,draft)) throw new Error('この明細の登録履歴があります。「登録結果を照合」を実行してください。');
    if (prior) draft.correctingAttempt = prior.id;
    PropertiesService.getScriptProperties().setProperty(mfDraftKey_(draft.id),JSON.stringify(draft));
  } finally { lock.releaseLock(); }
  const view = Object.assign({},draft); delete view.session;
  return view;
}
// A failed 400 input-validation attempt may be corrected only by an explicit
// new preview/confirmation with a changed payload. Unknown outcomes never qualify.
function mfCanCorrect_(prior,draft) {
  return prior.state === 'rejected' && prior.failure && prior.failure.httpStatus === 400 &&
    (prior.attempts || []).length < 3 && prior.officeCode === draft.officeCode &&
    prior.transaction.id === draft.transaction.id && mfSameTransaction_(prior.transaction,draft.transaction) &&
    JSON.stringify(prior.payload) !== JSON.stringify(draft.payload);
}
function mfLedgerSheet_() {
  const ss = getSpreadsheet_(); let sheet = ss.getSheetByName(MF_LEDGER_SHEET);
  if (!sheet) { sheet = ss.insertSheet(MF_LEDGER_SHEET); sheet.appendRow(['照合キー','登録状態JSON']); sheet.setFrozenRows(1); }
  return sheet;
}
function mfLedgerKey_(office,id) { return authDigest_(office+':'+id); }
function mfLedgerRead_(office,id) {
  const sheet = mfLedgerSheet_(), key = mfLedgerKey_(office,id);
  if (sheet.getLastRow() < 2) return null;
  const found = sheet.getRange(2,1,sheet.getLastRow()-1,1).createTextFinder(key).matchEntireCell(true).findAll();
  if (found.length > 1) throw new Error('登録履歴が重複しているため停止しました。');
  return found.length ? JSON.parse(sheet.getRange(found[0].getRow(),2).getValue()) : null;
}
function mfLedgerWrite_(entry) {
  const sheet = mfLedgerSheet_(), key = mfLedgerKey_(entry.officeCode,entry.transaction.id);
  const found = sheet.getLastRow() < 2 ? [] : sheet.getRange(2,1,sheet.getLastRow()-1,1).createTextFinder(key).matchEntireCell(true).findAll();
  if (found.length > 1) throw new Error('登録履歴が重複しているため停止しました。');
  entry.updatedAt = new Date().toISOString();
  sheet.getRange(found.length ? found[0].getRow() : sheet.getLastRow()+1,1,1,2).setValues([[key,JSON.stringify(entry)]]);
  SpreadsheetApp.flush(); // Durable submission barrier BEFORE the financial write.
}
function mfSameTransaction_(a,b) {
  return ['id','date','value','side','content','memo','connected_account_id','connected_sub_account_id','journalizing_status','voucher_file_ids'].every(k => JSON.stringify(a[k]) === JSON.stringify(b[k]));
}
function mfTaxMatches_(detail,draft) {
  if (draft.taxMethod === 'FREE') return (!detail.tax_id || detail.tax_name === '対象外' || detail.tax_long_name === '対象外') && !Number(detail.tax_value || 0) && [null,undefined,'INVOICE_KIND_NONE','INVOICE_KIND_NOT_TARGET'].includes(detail.invoice_kind);
  return detail.tax_id === draft.payload.tax_id && detail.invoice_kind === draft.payload.invoice_kind;
}
function mfVerifiedJournal_(journal, draft) {
  const t = draft.transaction, p = draft.payload, base = draft.base, rows = journal && journal.branches || [];
  const counterpartSide = t.side === 'EXPENSE' ? 'debitor' : 'creditor', baseSide = t.side === 'EXPENSE' ? 'creditor' : 'debitor';
  const total = side => rows.reduce((sum,b) => sum + (b[side] ? Number(b[side].value) : 0),0);
  return !!journal && journal.transaction_id === t.id && journal.transaction_date === p.transaction_date && journal.is_realized === true &&
    total('debitor') === t.value && total('creditor') === t.value &&
    rows.some(b => b[counterpartSide] && b[counterpartSide].value === t.value && b[counterpartSide].account_id === p.account_id &&
      (b[counterpartSide].sub_account_id || null) === (p.sub_account_id || null) && mfTaxMatches_(b[counterpartSide],draft) && b.remark === p.remark) &&
    rows.some(b => b[baseSide] && b[baseSide].value === t.value && b[baseSide].account_id === base.account_id && (b[baseSide].sub_account_id || null) === base.sub_account_id);
}
function mfReconcile_(entry, office) {
  const t = mfTransaction_(office,entry.transaction.id);
  const linked = mfAllJournals_(office,entry.transaction.date,entry.transaction.id).filter(j => j.transaction_id === entry.transaction.id);
  if (linked.length === 0 && t.journalizing_status === 'none' && entry.state === 'rejected' && entry.failure && entry.failure.httpStatus === 400) return {state:'rejected',message:'会計APIの入力エラーで登録されていないことを確認しました。内容を修正して候補を作り直してください。'};
  if (linked.length !== 1) return {state:'uncertain', message:'登録結果を一意に照合できません。再登録せず、会計側を確認してください。'};
  const id = mfId_(linked[0].id), journal = mfApi_('/journals/'+id,{office_code:office.code}).journal;
  if (t.journalizing_status !== 'registered' || !mfVerifiedJournal_(journal,entry)) return {state:'mismatch', message:'登録内容に相違があります。再登録せず会計側で確認してください。',journal};
  entry.state = 'verified'; entry.journalId = journal.id; entry.journalNumber = journal.number;
  mfLedgerWrite_(entry);
  return {state:'verified',message:'登録済み仕訳と明細の状態・日付・借方貸方・金額・科目・税区分・インボイス区分・摘要が一致しました。',journal,transaction:t};
}
function mfConfirmJournal(draftId, confirmed, token) {
  const admin = mfRequire_(token,'write');
  if (confirmed !== true) throw new Error('内容を確認してチェックを入れてください。');
  const office = mfOffice_(), props = PropertiesService.getScriptProperties();
  const raw = props.getProperty(mfDraftKey_(draftId)), draft = raw && JSON.parse(raw);
  if (!draft || draft.admin !== admin || draft.session !== authDigest_(token) || draft.officeCode !== office.code) throw new Error('この確認内容は利用できません。候補を作り直してください。');
  // Read-only preparation outside the lock; all live checks repeat inside it.
  const context = mfContext_(office), lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const prior = mfLedgerRead_(office.code,draft.transaction.id);
    if (prior && (!mfCanCorrect_(prior,draft) || draft.correctingAttempt !== prior.id)) return mfReconcile_(prior,office); // Unknown outcomes are never resubmitted.
    if (draft.expires < Date.now()) throw new Error('確認の有効期限が切れました。候補を作り直してください。');
    const t = mfTransaction_(office,draft.transaction.id), base = mfBase_(t,context);
    if (!mfSameTransaction_(t,draft.transaction) || JSON.stringify(base) !== JSON.stringify(draft.base)) throw new Error('明細・口座設定が変わったため停止しました。候補を作り直してください。');
    mfAssertUnregistered_(t,office,base);
    const term = mfTerm_(context,t.date);
    if (draft.taxMethod !== term.tax_method) throw new Error('会計年度の課税設定が変わりました。候補を作り直してください。');
    const account = context.accounts.find(a => a.id === draft.payload.account_id && a.available);
    if (!account || (term.tax_method !== 'FREE' && !context.taxes.some(a => a.id === draft.payload.tax_id && a.available)) ||
      (draft.payload.sub_account_id && !(account.sub_accounts || []).some(a => a.id === draft.payload.sub_account_id))) throw new Error('科目設定が変わりました。候補を作り直してください。');
    const entry = Object.assign({},draft,{state:'submitting',submittedAt:new Date().toISOString()});
    delete entry.session;
    if (prior) entry.attempts = (prior.attempts || []).concat([{id:prior.id,state:prior.state,failure:prior.failure,payload:prior.payload,submittedAt:prior.submittedAt}]);
    mfLedgerWrite_(entry);
    try {
      const response = mfApi_('/transactions/journalize',{office_code:office.code},draft.payload);
      entry.state = 'submitted'; entry.journalId = response.journal && response.journal.id || '';
      mfLedgerWrite_(entry);
    } catch (e) {
      entry.state = e.httpStatus === 400 ? 'rejected' : 'uncertain'; entry.failure = {httpStatus:e.httpStatus || null,message:e.message}; mfLedgerWrite_(entry);
      if (entry.state === 'rejected') return {state:'rejected',message:'入力エラーのため登録されませんでした。内容を修正して候補を作り直してください。 ' + e.message};
      return {state:'uncertain',message:'登録要求の結果を確認できません。自動再送は停止しました。「登録結果を照合」を押してください。 ' + e.message};
    }
    try { return mfReconcile_(entry,office); }
    catch (_) { return {state:'uncertain',message:'登録要求を送信しました。照合が完了していません。「登録結果を照合」で再取得してください。'}; }
  } finally { lock.releaseLock(); }
}
function mfCheckResult(transactionId, token) {
  mfRequire_(token,'write'); const office = mfOffice_(), lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const entry = mfLedgerRead_(office.code,mfId_(transactionId));
    if (!entry) throw new Error('このアプリからの登録履歴がありません。未仕訳一覧と仕訳帳を確認してください。');
    return mfReconcile_(entry,office);
  } finally { lock.releaseLock(); }
}
function mfGetAttempts(token) {
  mfRequire_(token); const office = mfOffice_(), sheet = getSpreadsheet_().getSheetByName(MF_LEDGER_SHEET);
  if (!sheet || sheet.getLastRow() < 2) return [];
  return sheet.getRange(Math.max(2,sheet.getLastRow()-49),2,Math.min(50,sheet.getLastRow()-1),1).getValues().map(r => JSON.parse(r[0])).filter(r => r.officeCode === office.code).reverse().map(r => ({transactionId:r.transaction.id,date:r.transaction.date,content:r.transaction.content || '',value:r.transaction.value,state:r.state,journalNumber:r.journalNumber || null,updatedAt:r.updatedAt}));
}
