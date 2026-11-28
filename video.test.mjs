import assert from 'node:assert/strict';
import test from 'node:test';
import {videoTool} from './video.mjs';
test('four six-second shots and paid retakes reconcile',()=>{
 const p=Object.fromEntries(videoTool.fields.map(f=>[f.key,f.value]));
 assert.equal(videoTool.chart({...p,retries:'0'})[0].value,1.2);
 assert.equal(videoTool.chart({...p,retries:'3'})[0].value,4.8);
 assert.match(videoTool.run(p),/\$1.20 funds the first take.*\$2.40 funds retakes/);
 assert.throws(()=>videoTool.chart({...p,shots:'0'}));
});
