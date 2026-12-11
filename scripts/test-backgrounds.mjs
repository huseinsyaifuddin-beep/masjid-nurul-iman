import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const require=createRequire(import.meta.url),ts=require("typescript"),cache=new Map();
function source(file){
 file=path.resolve(file);if(cache.has(file))return cache.get(file).exports;
 const module={exports:{}};cache.set(file,module);
 const code=ts.transpileModule(fs.readFileSync(file,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 new Function("require","module","exports",code)(name=>name.startsWith(".")?source(path.resolve(path.dirname(file),name+".ts")):require(name),module,module.exports);
 return module.exports;
}
const {freshSite}=source("lib/cms/defaults.ts"),{parseDocument}=source("lib/cms/model.ts"),{patchVisual}=source("lib/cms/visual-editing.ts");
const {BACKGROUND_AREAS,DEFAULT_BACKGROUNDS,backgroundChoices,backgroundCss}=source("lib/cms/backgrounds.ts");
const old=freshSite();delete old.content.backgrounds;delete old.content.contact.cover;
const upgraded=parseDocument(old);
assert.deepEqual(upgraded.content.backgrounds,DEFAULT_BACKGROUNDS);
assert.equal(upgraded.content.contact.cover,"/Gemini_Generated_Image_y6lwnsy6lwnsy6lw.jpg");
assert.equal(upgraded.identity.name,old.identity.name);
assert.equal(new Set(BACKGROUND_AREAS.map(a=>a.id)).size,BACKGROUND_AREAS.length);
for(const area of BACKGROUND_AREAS){
 const settings={image:"/logo-masjid-nurul-iman.png",positionX:25,positionY:75,shade:60};
 const changed=patchVisual(upgraded,[{path:`content.backgrounds.${area.id}`,value:settings}]);
 assert.deepEqual(parseDocument(JSON.parse(JSON.stringify(changed))).content.backgrounds[area.id],settings);
 const style=backgroundCss(area.id,settings);assert.ok(Object.values(style).some(value=>value.includes(settings.image)));
 assert.ok(Object.values(style).some(value=>value.includes("25% 75%")));
 for(const key of ["positionX","positionY","shade"]){
  for(const value of [-1,101,NaN])assert.throws(()=>patchVisual(upgraded,[{path:`content.backgrounds.${area.id}`,value:{...settings,[key]:value}}]));
 }
 assert.throws(()=>patchVisual(upgraded,[{path:`content.backgrounds.${area.id}.image`,value:"javascript:alert(1)"}]));
 const route=area.route.replace("[id]","01");assert.ok(backgroundChoices(route).some(choice=>choice.path===`content.backgrounds.${area.id}`));
 if(!area.image)assert.deepEqual(backgroundCss(area.id,{...settings,image:""}),{});
}
assert.equal(backgroundChoices("/backoffice").length,0);
assert.equal(backgroundChoices("/panitia/stok/zakat").length,0);
assert.ok(backgroundChoices("/kontak").some(choice=>choice.path==="content.contact.cover"));
console.log(`PASS ${BACKGROUND_AREAS.length} background areas: old-document upgrade, independent persistence, safe image URLs, position/shade bounds, original empty backgrounds and public-only choices.`);
