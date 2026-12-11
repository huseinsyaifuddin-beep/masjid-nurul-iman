import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript'),cache=new Map();
function source(file){file=path.resolve(file);if(cache.has(file))return cache.get(file).exports;const compiled={exports:{}};cache.set(file,compiled);new Function('require','module','exports',ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(p=>p.startsWith('.')?source(path.resolve(path.dirname(file),p+'.ts')):require(p),compiled,compiled.exports);return compiled.exports;}
const {freshSite}=source('lib/cms/defaults.ts'),{parseDocument}=source('lib/cms/model.ts'),{patchVisual,readPath,editablePath}=source('lib/cms/visual-editing.ts');
const {createMonthlyReport}=source('lib/cms/report-editing.ts');
let count=0;function check(label,work){work();count++;console.log('PASS',label);}
check('Existing drafts gain editable labels without losing published content',()=>{const d=freshSite();delete d.pageCopy;const result=parseDocument(d);assert.ok(result.pageCopy['/tentang/sejarah']);assert.equal(result.content.history.texts.judul_06,d.content.history.texts.judul_06);});
check('Text patch preserves sibling sections and the original draft',()=>{const d=freshSite(),key=Object.keys(d.content.history.texts).find(k=>k.startsWith('judul'));const target='content.history.texts.'+key;const edited=patchVisual(d,[{path:target,value:'Judul baru\nBaris berikutnya'}]);assert.equal(readPath(edited,target),'Judul baru\nBaris berikutnya');assert.notDeepEqual(edited.content.history.texts,d.content.history.texts);assert.deepEqual(edited.content.facilities,d.content.facilities);assert.notEqual(readPath(d,target),'Judul baru\nBaris berikutnya');});
check('Link destinations are validated',()=>{const d=freshSite(),key=Object.keys(d.pageCopy['/tentang/sejarah']).find(k=>k.startsWith('href_')),target='pageCopy./tentang/sejarah.'+key;assert.equal(readPath(patchVisual(d,[{path:target,value:'/kegiatan'}]),target),'/kegiatan');assert.throws(()=>patchVisual(d,[{path:target,value:'javascript:alert(1)'}]));});
check('Image uploads and URLs are checked by the same CMS schema',()=>{const d=freshSite();assert.equal(patchVisual(d,[{path:'content.history.mainPhotoUrl',value:'/foto.png'}]).content.history.mainPhotoUrl,'/foto.png');assert.throws(()=>patchVisual(d,[{path:'content.history.mainPhotoUrl',value:'javascript:alert(1)'}]));});
check('Real-sized local image data can be applied across submenu image fields and survive serialization',()=>{
 const photo='data:image/webp;base64,'+Buffer.alloc(40000,123).toString('base64');assert.ok(photo.length>10000);
 const paths=['content.history.mainPhotoUrl','content.history.communityPhotoUrl','content.facilities.photoUrl','content.agenda.0.poster','content.galleries.0.cover','content.galleries.0.photos.0','content.organizations.0.chair.photoUrl','content.donation.photoUrl','content.donation.qrisUrl','content.reports.0.photos.0'];
 const edited=patchVisual(freshSite(),paths.map(path=>({path,value:photo}))),saved=parseDocument(JSON.parse(JSON.stringify(edited)));
 for(const path of paths)assert.equal(readPath(saved,path),photo,path);
});
check('Image support does not relax text limits or allow unsafe image URLs',()=>{
 const d=freshSite();assert.throws(()=>patchVisual(d,[{path:'content.history.texts.paragraf_08',value:'x'.repeat(10001)}]));
 for(const path of ['content.agenda.0.poster','content.galleries.0.cover','content.donation.qrisUrl'])assert.throws(()=>patchVisual(d,[{path,value:'data:text/html;base64,PHNjcmlwdD4='}]));
});
check('Monthly reports can be created as drafts without overwriting another month',()=>{
 const original=freshSite(),next=createMonthlyReport(original,'2027-01');
 assert.equal(next.content.reports.length,original.content.reports.length+1);assert.deepEqual(next.content.reports[0],original.content.reports[0]);
 assert.equal(next.content.reports.at(-1).published,false);assert.equal(next.content.reports.at(-1).period,'2027-01');
 assert.equal(createMonthlyReport(next,'2027-01'),next);assert.throws(()=>createMonthlyReport(next,'2027-13'));
 const changed=patchVisual(next,[{path:'content.reports.1.categories.0.title',value:'Judul bulan Januari'},{path:'content.reports.1.categories.0.amount',value:750000},{path:'content.reports.1.photos.0',value:'/foto-januari.png'},{path:'content.reports.1.photoCaptions.0',value:'Dokumentasi Januari'}]);
 assert.deepEqual(changed.content.reports[0],original.content.reports[0]);assert.equal(changed.content.reports[1].photos[0],'/foto-januari.png');
});
check('Old reports gain editable empty photo slots and captions without losing existing photos',()=>{
 const d=freshSite();d.content.reports[0].photos=['/foto-lama.png'];delete d.content.reports[0].photoCaptions;
 const report=parseDocument(d).content.reports[0];assert.deepEqual(report.photos,['/foto-lama.png','','']);assert.equal(report.photoCaptions.length,3);
});
check('An album edit changes only the selected album',()=>{const d=freshSite(),edited=patchVisual(d,[{path:'content.galleries.1.title',value:'Album kedua'}]);assert.equal(edited.content.galleries[1].title,'Album kedua');assert.deepEqual(edited.content.galleries[0],d.content.galleries[0]);});
check('Unsafe and private paths cannot be selected',()=>{for(const target of ['__proto__.polluted','identity.__proto__.x','content.constructor.x','content.agenda.length','aid_recipients.0.address','theme.primary'])assert.equal(editablePath(target),false,target);assert.throws(()=>patchVisual(freshSite(),[{path:'identity.__proto__.polluted',value:true}]));assert.equal({}.polluted,undefined);});
check('Stale selection cannot create arbitrary fields',()=>assert.throws(()=>patchVisual(freshSite(),[{path:'identity.unknown',value:'new'}])));
check('Protected organization structure remains intact',()=>assert.throws(()=>patchVisual(freshSite(),[{path:'content.organizations.0.id',value:'other'}])));
console.log(`\n${count} visual editing checks passed.`);
