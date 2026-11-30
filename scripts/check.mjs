import {readFileSync,statSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url));
const dist=path.join(root,'dist');
const html=readFileSync(path.join(dist,'index.html'),'utf8');
const css=readFileSync(path.join(dist,'styles.css'),'utf8')+readFileSync(path.join(dist,'accessibility.css'),'utf8');
const app=readFileSync(path.join(dist,'app.js'),'utf8');
const data=readFileSync(path.join(dist,'data.js'),'utf8');
assert.match(html,/<html lang="uk">/);
assert.doesNotMatch(app+css+data,/https:\/\/www\.figma\.com\/api\/mcp\/asset/);
const assetNames=new Set([...app.matchAll(/['"]([A-Za-z0-9][A-Za-z0-9_-]*\.(?:svg|png))['"]/g)].map(m=>m[1]));
for(const m of data.matchAll(/['"]([A-Za-z0-9][A-Za-z0-9_-]*\.(?:svg|png))['"]/g))assetNames.add(m[1]);
for(const m of css.matchAll(/\.\/assets\/([^')]+)/g))assetNames.add(m[1]);
assetNames.add('demo-document.pdf');
assetNames.add('demo-extract.pdf');
for(const name of assetNames){assert.ok(statSync(path.join(dist,'assets',name)).size>0,`Missing asset: ${name}`);}
for(const name of ['demo-document.pdf','demo-extract.pdf'])assert.equal(readFileSync(path.join(dist,'assets',name)).subarray(0,5).toString(),'%PDF-');
const config=JSON.parse(readFileSync(path.join(root,'vercel.json'),'utf8'));
assert.equal(config.framework,null);
assert.equal(config.outputDirectory,'dist');
for(const file of ['app.js','data.js','state.js']){
  const result=spawnSync(process.execPath,['--check',path.join(dist,file)],{encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
}
console.log(`Vercel static build ready: checked HTML, JavaScript syntax, configuration and ${assetNames.size} non-empty runtime assets. No temporary Figma URLs.`);
