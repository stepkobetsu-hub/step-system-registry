const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const source=fs.readFileSync(__dirname+'/MFAccounting.gs','utf8');
let props=new Map(),cache=new Map(),ledger=new Map(),level=4,auth=true,held=false,posts=0,mode='',journals=[],fresh;
const office={code:'1234-5678',name:'株式会社エデュクレスト',type:'CORPORATE',accounting_periods:[{start_date:'2026-05-01',end_date:'2027-04-30'}]};
const transaction={id:'transaction%2BA%3D',date:'2026-11-20',value:1532,side:'EXPENSE',content:'合成テスト',memo:null,connected_account_id:'bank',connected_sub_account_id:null,journalizing_status:'none',voucher_file_ids:[]};
const term={start_date:'2026-05-01',end_date:'2027-04-30',tax_method:'SIMPLE'};
const context={office,termSettings:[term],accounts:[{id:'expense',name:'消耗品費',tax_id:'tax',available:true,sub_accounts:[]},{id:'cash',name:'普通預金',tax_id:'tax',available:true,sub_accounts:[]}],taxes:[{id:'tax',name:'対象外',available:true}],connectedAccounts:[{id:'bank',name:'合成銀行',account_id:'cash',sub_account_id:null,connected_sub_accounts:[]}]};
const digest=s=>crypto.createHash('sha256').update(s).digest('hex');
const propAPI={getProperty:k=>props.get(k)||null,setProperty:(k,v)=>props.set(k,v),setProperties:o=>Object.entries(o).forEach(([k,v])=>props.set(k,v)),getProperties:()=>Object.fromEntries(props),deleteProperty:k=>props.delete(k)};
const ctx=vm.createContext({console,Date,JSON,Number,String,Array,Object,encodeURIComponent,decodeURIComponent,
 requireAppSession_:()=>{if(!auth)throw Error('APP_SESSION_REQUIRED');return '7001'},verifyAppSession_:()=>({level}),authDigest_:digest,
 PropertiesService:{getScriptProperties:()=>propAPI},CacheService:{getScriptCache:()=>({get:k=>cache.get(k),put:(k,v)=>cache.set(k,v)})},Utilities:{getUuid:()=>crypto.randomUUID()},
 LockService:{getScriptLock:()=>({waitLock:()=>{assert.equal(held,false);held=true},releaseLock:()=>{held=false}})},
 UrlFetchApp:{fetch:(url,opts)=>{if(mode==='http')return{getResponseCode:()=>500,getContentText:()=>JSON.stringify({secret:'never expose'})};if(mode==='network')throw Error('credential-in-exception');return{getResponseCode:()=>200,getContentText:()=>JSON.stringify({access_token:'synthetic-jwt',token_type:'Bearer',expires_in:3600})}}}
});vm.runInContext(source,ctx);
function reset(){props=new Map([['MF_ACCOUNTING_API_KEY','synthetic-test-key'],['MF_ACCOUNTING_OFFICE_CODE',office.code]]);ledger=new Map();posts=0;mode='';journals=[];fresh=structuredClone(transaction);level=4;auth=true}
function journalFor(p){return{id:'journal%2BA',number:100,transaction_id:p.transaction_id,transaction_date:p.transaction_date,is_realized:true,branches:[{remark:p.remark,debitor:{account_id:p.account_id,sub_account_id:null,tax_id:p.tax_id,invoice_kind:p.invoice_kind,value:1532},creditor:{account_id:'cash',sub_account_id:null,value:1532}}]}}
ctx.mfLedgerRead_=(o,id)=>structuredClone(ledger.get(id)||null);
ctx.mfLedgerWrite_=e=>{assert(held,'all ledger writes serialized');ledger.set(e.transaction.id,structuredClone(e))};
ctx.mfApi_=(path,q,p)=>{
 assert(!JSON.stringify(q).includes('synthetic-test-key'));
 if(path==='/accessible_offices')return{accessible_offices:[office]};
 if(path==='/offices')return structuredClone(office);
 if(path==='/term_settings')return{term_settings:[term]};
 if(path==='/accounts')return{accounts:context.accounts};
 if(path==='/taxes')return{taxes:context.taxes};
 if(path==='/connected_accounts')return{connected_accounts:context.connectedAccounts};
 if(path==='/transactions')return{transactions:[structuredClone(fresh)],metadata:{total_pages:1,total_count:1}};
 if(path==='/journals')return{journals:structuredClone(journals.filter(j=>!q.transaction_ids||q.transaction_ids.includes(j.transaction_id))),metadata:{total_pages:1,total_count:journals.length}};
 if(path.startsWith('/journals/'))return{journal:structuredClone(journals[0])};
 if(path==='/transactions/journalize'){
   assert(held);assert.equal(ledger.get(transaction.id).state,'submitting','submission barrier precedes POST');posts++;
   if(mode==='timeout')throw Error('MF_NETWORK');
   if(mode==='rejected'){const e=Error('MF_HTTP_400: invalid input');e.httpStatus=400;throw e;}
   const j=journalFor(p);journals=[j];fresh.journalizing_status='registered';
   if(mode==='lost-response')throw Error('MF_NETWORK');
   if(mode==='mismatch')journals[0].branches[0].debitor.tax_id='wrong';
   return{journal:j};
 }throw Error('unexpected '+path);
};
const input={transactionId:transaction.id,accountId:'expense',taxId:'tax',subAccountId:'',invoiceKind:'INVOICE_KIND_NOT_TARGET',remark:'合成確認'};
reset();auth=false;assert.throws(()=>ctx.mfGetContext('token'),/SESSION/);assert.throws(()=>ctx.mfConfirmJournal('id',true,'token'),/SESSION/);
reset();level=2;assert.throws(()=>ctx.mfPrepareJournal(input,'token'),/権限3/);level=3;assert.throws(()=>ctx.mfSaveConnection('key','token'),/権限4/);
reset();const settings=ctx.mfSaveConnection('existing-key','token');assert.equal(settings.target,office.name);assert(!JSON.stringify(settings).includes('existing-key'));
assert.equal(ctx.mfQuery_({ids:['transaction%2BA%3D'],content:'50%OFF + &'}),'ids=transaction%2BA%3D&content=50%25OFF%20%2B%20%26');
assert.throws(()=>ctx.mfValidateOffice_({...office,name:'別事業者'},office.code),/一致/);
assert.throws(()=>ctx.mfRange_({startDate:'2026-04-30',endDate:'2026-11-20'},office),/会計期間/);
reset();let d=ctx.mfPrepareJournal(input,'token');assert.equal(posts,0);assert.equal(d.transaction.value,1532);assert.throws(()=>ctx.mfConfirmJournal(d.id,false,'token'),/確認/);assert.throws(()=>ctx.mfConfirmJournal(d.id,true,'other'),/利用できません/);
let r=ctx.mfConfirmJournal(d.id,true,'token');assert.equal(r.state,'verified');assert.equal(posts,1);assert.equal(ctx.mfConfirmJournal(d.id,true,'token').state,'verified');assert.equal(posts,1,'double click never resubmits');assert.equal(held,false);
reset();d=ctx.mfPrepareJournal(input,'token');fresh.value++;assert.throws(()=>ctx.mfConfirmJournal(d.id,true,'token'),/変わった/);assert.equal(posts,0);
reset();d=ctx.mfPrepareJournal(input,'token');fresh.journalizing_status='registered';assert.throws(()=>ctx.mfConfirmJournal(d.id,true,'token'),/変わった/);assert.equal(posts,0);
reset();d=ctx.mfPrepareJournal(input,'token');let raw=JSON.parse(props.get('MF_ACCOUNTING_DRAFT_V1_'+d.id));raw.expires=1;props.set('MF_ACCOUNTING_DRAFT_V1_'+d.id,JSON.stringify(raw));assert.throws(()=>ctx.mfConfirmJournal(d.id,true,'token'),/有効期限/);assert.equal(posts,0);
reset();journals=[journalFor({transaction_id:null,transaction_date:transaction.date,account_id:'expense',tax_id:'tax'})];assert.throws(()=>ctx.mfPrepareJournal(input,'token'),/同日・同額/);assert.equal(posts,0);
reset();d=ctx.mfPrepareJournal(input,'token');mode='timeout';assert.equal(ctx.mfConfirmJournal(d.id,true,'token').state,'uncertain');assert.equal(ctx.mfConfirmJournal(d.id,true,'token').state,'uncertain');assert.equal(posts,1);assert.throws(()=>ctx.mfPrepareJournal(input,'token'),/登録履歴/);
reset();d=ctx.mfPrepareJournal(input,'token');mode='rejected';assert.equal(ctx.mfConfirmJournal(d.id,true,'token').state,'rejected');assert.equal(posts,1);assert.equal(ctx.mfCheckResult(transaction.id,'token').state,'rejected');assert.throws(()=>ctx.mfPrepareJournal(input,'token'),/登録履歴/);const changed=ctx.mfPrepareJournal({...input,remark:'合成・入力修正後'},'token');mode='';assert.equal(ctx.mfConfirmJournal(changed.id,true,'token').state,'verified');assert.equal(posts,2);assert.equal(ledger.get(transaction.id).attempts.length,1);assert.equal(ctx.mfConfirmJournal(changed.id,true,'token').state,'verified');assert.equal(posts,2);
reset();d=ctx.mfPrepareJournal(input,'token');mode='lost-response';assert.equal(ctx.mfConfirmJournal(d.id,true,'token').state,'uncertain');assert.equal(ctx.mfCheckResult(transaction.id,'token').state,'verified');assert.equal(posts,1,'response loss reconciles without retry');
reset();d=ctx.mfPrepareJournal(input,'token');mode='mismatch';assert.equal(ctx.mfConfirmJournal(d.id,true,'token').state,'mismatch');assert.equal(ledger.get(transaction.id).state,'submitted');assert.equal(posts,1);
reset();const j=journalFor({transaction_id:transaction.id,transaction_date:transaction.date,account_id:'expense',tax_id:'tax',invoice_kind:input.invoiceKind,remark:input.remark});d=ctx.mfPrepareJournal(input,'token');assert.equal(ctx.mfVerifiedJournal_(j,d),true);j.branches[0].creditor.value--;assert.equal(ctx.mfVerifiedJournal_(j,d),false);
reset();term.tax_method='FREE';d=ctx.mfPrepareJournal({...input,taxId:'__FREE__'},'token');assert.equal(d.taxMethod,'FREE');assert.equal(d.payload.tax_id,undefined);assert.equal(d.payload.invoice_kind,undefined);let freeJournal=journalFor(d.payload);freeJournal.branches[0].debitor.tax_id=null;freeJournal.branches[0].debitor.tax_name='対象外';freeJournal.branches[0].debitor.invoice_kind='INVOICE_KIND_NONE';assert.equal(ctx.mfVerifiedJournal_(freeJournal,d),true);freeJournal.branches[0].debitor.tax_id='taxable';freeJournal.branches[0].debitor.tax_name='課税仕入10%';assert.equal(ctx.mfVerifiedJournal_(freeJournal,d),false);assert.throws(()=>ctx.mfPrepareJournal(input,'token'),/免税設定/);term.tax_method='SIMPLE';
mode='http';assert.throws(()=>ctx.mfHttp_('https://example.com',{}),e=>!e.message.includes('never expose')&&e.message.includes('MF_HTTP_500'));mode='network';assert.throws(()=>ctx.mfHttp_('https://example.com',{}),e=>!e.message.includes('credential-in-exception'));
console.log('MF accounting: authentication, office isolation, key non-disclosure, ID encoding, preview, changes, duplicate blocking, durable attempt barrier, response loss, mismatch and read-back reconciliation passed.');
