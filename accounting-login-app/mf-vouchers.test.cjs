const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const hash=bytes=>crypto.createHash('sha256').update(Buffer.from(bytes)).digest('hex'),pdf=Buffer.from('%PDF-1.4\nsynthetic test only\n%%EOF\n');
let props,files,attempts,held,posts,auth,mode,journal,tx,registered;
const office={code:'1234-5678',name:'株式会社エデュクレスト'};
const makeFile=(id,bytes,name,parents=['stage'])=>({getId:()=>id,getName:()=>name,getSize:()=>bytes.length,getMimeType:()=>'application/pdf',isTrashed:()=>false,getBlob:()=>({getBytes:()=>Array.from(bytes)}),getParents:()=>{let i=0;return{hasNext:()=>i<parents.length,next:()=>({getId:()=>parents[i++]})}},setTrashed:()=>{files.delete(id)}});
const ctx=vm.createContext({console,Date,JSON,Number,String,Array,Object,encodeURIComponent,decodeURIComponent,
 authDigest_:s=>hash(Buffer.from(s)),requireAppSession_:()=>{if(!auth)throw Error('APP_SESSION_REQUIRED');return '7001'},verifyAppSession_:()=>({level:4}),
 PropertiesService:{getScriptProperties:()=>({getProperty:k=>props.get(k),setProperty:(k,v)=>props.set(k,v),getProperties:()=>Object.fromEntries(props),deleteProperty:k=>props.delete(k)})},
 Utilities:{getUuid:()=>crypto.randomUUID(),base64Decode:s=>Array.from(Buffer.from(s,'base64')),base64Encode:b=>Buffer.from(b).toString('base64'),computeDigest:(kind,b)=>Array.from(crypto.createHash('sha256').update(Buffer.from(b)).digest()),DigestAlgorithm:{SHA_256:'SHA256'},newBlob:(bytes,mime,name)=>({bytes,mime,name})},
 LockService:{getScriptLock:()=>({waitLock:()=>{assert.equal(held,false);held=true},releaseLock:()=>{held=false}})},
 DriveApp:{createFolder:()=>({getId:()=>'stage',createFile:blob=>{const id=crypto.randomUUID(),f=makeFile(id,blob.bytes,blob.name);files.set(id,f);return f}}),getFolderById:()=>ctx.DriveApp.createFolder(),getFileById:id=>{if(!files.has(id))throw Error('missing');return files.get(id)}},invConfig_:()=>({folderId:'invoice-folder'})
});vm.runInContext(fs.readFileSync(__dirname+'/MFAccounting.gs','utf8')+'\n'+fs.readFileSync(__dirname+'/MFVouchers.gs','utf8'),ctx);
ctx.mfOffice_=()=>office;
ctx.mfVoucherAttemptRead_=key=>structuredClone(attempts.get(key)||null);
ctx.mfVoucherAttemptWrite_=r=>{assert(held,'writes under lock');attempts.set(r.key,structuredClone(r))};
ctx.mfTransaction_=()=>structuredClone(tx);
ctx.mfLedgerRead_=()=>registered;
ctx.mfApi_=(path,q,body)=>{
 assert.equal(q.office_code,office.code);
 if(path==='/journals/journal')return{journal:structuredClone(journal)};
 if(path==='/vouchers'){
  assert(held);assert.equal([...attempts.values()].at(-1).state,'submitting','durable upload barrier precedes POST');posts++;
  assert.equal(body.journal_id,'journal');assert.equal(body.voucher_files.length,1);assert.equal(body.voucher_files[0].file_data,pdf.toString('base64'));
  if(mode==='reject')throw Error('MF_HTTP_403');
  const id='voucher-'+posts;if(mode!=='missing-link')journal.voucher_file_ids.push(id);
  if(mode==='lost-response')throw Error('MF_NETWORK');
  return{voucher_file_ids:[{file_name:body.voucher_files[0].file_name,file_id:id}]};
 }throw Error('unexpected '+path)
};
function reset(){props=new Map();files=new Map();attempts=new Map();held=false;posts=0;auth=true;mode='';registered=null;tx={id:'tx',date:'2026-11-20',value:1532,side:'EXPENSE',content:'合成経費',connected_account_id:'bank',connected_sub_account_id:null,journalizing_status:'none'};journal={id:'journal',number:123,transaction_id:'tx',transaction_date:tx.date,is_realized:true,voucher_file_ids:[],branches:[{remark:'合成経費',debitor:{account_id:'expense',sub_account_id:null,value:1532,tax_name:'対象外',invoice_kind:'INVOICE_KIND_NONE'},creditor:{account_id:'bank-account',sub_account_id:null,value:1532}}]}}
const input={journalId:'journal',fileName:'synthetic.pdf',fileData:pdf.toString('base64')};
reset();auth=false;assert.throws(()=>ctx.mfPrepareAttachment(input,'token'),/SESSION/);auth=true;
assert.throws(()=>ctx.mfVoucherBytes_(Buffer.from('<html>fake</html>').toString('base64')),/PDF/);assert.throws(()=>ctx.mfVoucherBytes_(Buffer.from('%PDF-1.4 truncated').toString('base64')),/終端/);assert.throws(()=>ctx.mfVoucherName_('../secret.pdf'),/ファイル名/);assert.throws(()=>ctx.mfVoucherBytes_('A'.repeat(6666672)),/5MB/);
reset();let d=ctx.mfPrepareAttachment(input,'token');assert.equal(posts,0);assert.equal(d.size,pdf.length);assert.equal(d.hash,hash(pdf));assert(!JSON.stringify(d).includes('token'));assert.equal(ctx.mfPreviewAttachment(d.id,'token').fileData,input.fileData);assert.throws(()=>ctx.mfConfirmAttachment(d.id,false,'token'),/確認/);assert.throws(()=>ctx.mfConfirmAttachment(d.id,true,'other'),/ログイン/);
assert.equal(ctx.mfConfirmAttachment(d.id,true,'token').state,'verified');assert.equal(posts,1);assert.equal(ctx.mfConfirmAttachment(d.id,true,'token').state,'verified');assert.equal(posts,1);const duplicate=ctx.mfPrepareAttachment({...input,fileName:'renamed.pdf'},'token');assert.equal(ctx.mfConfirmAttachment(duplicate.id,true,'token').state,'verified');assert.equal(posts,1,'content hash blocks renamed duplicate');assert.equal(held,false);
reset();d=ctx.mfPrepareAttachment(input,'token');journal.branches[0].debitor.value=1;assert.throws(()=>ctx.mfConfirmAttachment(d.id,true,'token'),/変更/);assert.equal(posts,0);
reset();d=ctx.mfPrepareAttachment(input,'token');journal.voucher_file_ids=['1','2','3','4','5'];assert.throws(()=>ctx.mfConfirmAttachment(d.id,true,'token'),/5件/);assert.equal(posts,0);
reset();d=ctx.mfPrepareAttachment(input,'token');let raw=JSON.parse(props.get('MF_VOUCHER_DRAFT_V1_'+d.id));files.set(raw.fileId,makeFile(raw.fileId,Buffer.from('%PDF-1.4\nsynthetic bad only!\n%%EOF\n'),raw.stageName));assert.throws(()=>ctx.mfConfirmAttachment(d.id,true,'token'),/変更/);assert.equal(posts,0);
reset();d=ctx.mfPrepareAttachment(input,'token');mode='lost-response';assert.equal(ctx.mfConfirmAttachment(d.id,true,'token').state,'uncertain');assert.equal(ctx.mfCheckAttachment(d.id,'token').state,'uncertain');assert.equal(ctx.mfConfirmAttachment(d.id,true,'token').state,'uncertain');assert.equal(posts,1,'response loss never resubmits');
reset();d=ctx.mfPrepareAttachment(input,'token');mode='missing-link';assert.equal(ctx.mfConfirmAttachment(d.id,true,'token').state,'uncertain');journal.voucher_file_ids=['voucher-1'];assert.equal(ctx.mfCheckAttachment(d.id,'token').state,'verified');assert.equal(posts,1);
reset();d=ctx.mfPrepareAttachment(input,'token');mode='reject';assert.equal(ctx.mfConfirmAttachment(d.id,true,'token').state,'uncertain');ctx.mfConfirmAttachment(d.id,true,'token');assert.equal(posts,1,'failed upload is not auto-retried');
reset();files.set('selected-document',makeFile('selected-document',pdf,'invoice.pdf',['invoice-folder']));d=ctx.mfPrepareAttachment({journalId:'journal',driveUrl:'https://drive.google.com/file/d/selected-document/view'},'token');assert.equal(d.name,'invoice.pdf');files.set('private-document',makeFile('private-document',pdf,'private.pdf',['other-folder']));assert.throws(()=>ctx.mfPrepareAttachment({journalId:'journal',driveUrl:'https://drive.google.com/file/d/private-document/view'},'token'),/保存先/);assert.throws(()=>ctx.mfPrepareAttachment({journalId:'journal',driveUrl:'https://evil.example/file/d/selected-document/view'},'token'),/URL/);
reset();d=ctx.mfPrepareAttachment({...input,journalId:undefined,transactionId:'tx'},'token');assert.throws(()=>ctx.mfConfirmAttachment(d.id,true,'token'),/登録・照合/);assert.equal(posts,0);tx.journalizing_status='registered';registered={state:'verified',journalId:'journal',taxMethod:'FREE',transaction:{...tx},payload:{transaction_id:'tx',transaction_date:tx.date,account_id:'expense',remark:'合成経費'},base:{account_id:'bank-account',sub_account_id:null}};assert.equal(ctx.mfConfirmAttachment(d.id,true,'token').state,'verified');assert.equal(posts,1);
console.log('MF vouchers: authenticated staging, PDF limits, original-byte hash, Drive-folder isolation, target binding, explicit confirmation, post-journal sequencing, upload barrier, duplicate prevention, uncertain-result reconciliation and attachment read-back passed.');
