import assert from 'node:assert/strict';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
const root=process.argv[2];
if(!root)throw Error('Provide an authorized platform checkout');
const {executeProject}=await import(pathToFileURL(path.resolve(root,'apps/wu-lang/core.mjs')).href);
const files=Object.fromEntries(['pep/admission.pep','context/admission.context','contract/admission.contract'].map(p=>[p,readFileSync(new URL(p,import.meta.url),'utf8')]));
const project={name:'Marketing allocation admission',kind:'native',entry:'pep/admission.pep',files,input:{budget:10000,allocated:7500,unallocated:2500,verified:1}};
const good=await executeProject(project);
assert.equal(good.ok,true,good.error);
assert.deepEqual(good.output,project.input);
for(const [patch,expected] of [[{allocated:7501},/Require failed/],[{verified:0},/Require failed/],[{verified:2},/Require failed/],[{verified:true},/expected integer/],[{allocated:-1,unallocated:10001},/Require failed/]]){
 const bad=await executeProject({...project,input:{...project.input,...patch}});
 assert.equal(bad.ok,false,JSON.stringify(bad));
 assert.match(bad.error,expected);
}
console.log(JSON.stringify({status:'passed',trace:good.trace},null,2));
