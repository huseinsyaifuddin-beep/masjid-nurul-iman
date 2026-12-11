import assert from 'node:assert/strict';
import { imagePlacement, imageMime, validateImageFile, MAX_SOURCE_BYTES } from '../lib/cms/image-processing.ts';

for (const [iw,ih,fw,fh] of [[600,1200,1200,900],[1920,800,1080,1350],[512,512,1600,900]]) {
  for (const zoom of [1,1.5,4]) for (const x of [-1,0,1]) for (const y of [-1,0,1]) {
    const p=imagePlacement(iw,ih,fw,fh,'cover',zoom,x,y);
    assert.ok(p.left<=.001&&p.top<=.001&&p.left+p.width>=fw-.001&&p.top+p.height>=fh-.001,'Cover must not expose blank edges');
    assert.ok(Math.abs(p.width/p.height-iw/ih)<.000001,'Image proportions must be preserved');
  }
  for(const x of [-1,0,1])for(const y of [-1,0,1]){
    const p=imagePlacement(iw,ih,fw,fh,'contain',1,x,y);
    assert.ok(p.left>=-.001&&p.top>=-.001&&p.left+p.width<=fw+.001&&p.top+p.height<=fh+.001,'Contain must keep the whole image visible');
  }
  const preview=imagePlacement(iw,ih,fw/3,fh/3,'cover',1.7,.5,-.8),exported=imagePlacement(iw,ih,fw,fh,'cover',1.7,.5,-.8);
  for(const key of ['width','height','left','top'])assert.ok(Math.abs(preview[key]*3-exported[key])<.001,'Export must match the preview');
}
console.log('PASS Crop cover/contain bounds, arbitrary source ratios, zoom, and preview/export consistency');
assert.equal(imageMime(new File(['x'],'foto.JPG')),'image/jpeg');
assert.doesNotThrow(()=>validateImageFile(new File(['x'],'foto.png',{type:'image/png'})));
assert.throws(()=>validateImageFile(new File([],'foto.png',{type:'image/png'})),/kosong/);
assert.throws(()=>validateImageFile(new File(['x'],'dokumen.pdf',{type:'application/pdf'})),/PNG/);
assert.throws(()=>validateImageFile(new File([new Uint8Array(MAX_SOURCE_BYTES+1)],'besar.jpg',{type:'image/jpeg'})),/20 MB/);
console.log('PASS File type detection, empty/invalid file feedback, and 20 MB source limit');
