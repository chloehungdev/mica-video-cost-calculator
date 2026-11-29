import assert from 'node:assert/strict';
import test from 'node:test';
import {videoTool, videoCatalog, quoteVideoRoutes} from './video.mjs';
test('four six-second shots and paid retakes reconcile',()=>{
 const p=Object.fromEntries(videoTool.fields.map(f=>[f.key,f.value]));
 assert.equal(videoTool.chart({...p,retries:'0'})[0].value,1.2);
 assert.equal(videoTool.chart({...p,retries:'3'})[0].value,4.8);
 assert.match(videoTool.run(p),/\$1.20 funds the first take.*\$2.40 funds retakes/);
 assert.throws(()=>videoTool.chart({...p,shots:'0'}));
});

const scenario={workflow:'image',audio:false,seconds:6,shots:4,takes:3};
const rowsFor=overrides=>quoteVideoRoutes({...scenario,...overrides});
const pick=(rows,id)=>rows.find(row=>row.id===id);
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-9,actual+' ≠ '+expected);

test('billed takes, credits and USD reconcile without mixing wallets',()=>{
  const rows=rowsFor({});
  assert.equal(rows.length,videoCatalog.length-1);
  assert.equal(pick(rows,'rw-grok15'),undefined);
  const seedance=pick(rows,'rw-seedance2');
  assert.equal(seedance.credits,2160);
  near(seedance.perShot,5.4);
  near(seedance.total,21.6);
  const fal=pick(rows,'fal-seedance25');
  assert.equal(fal.credits,null);
  assert.equal(fal.approximate,true);
  near(fal.perTake,1280*720*24*6/1024/1000*0.0214);
  assert.match(fal.url,/image-to-video$/);
  assert.match(pick(rowsFor({workflow:'text'}),'fal-seedance25').url,/text-to-video$/);
  assert.ok(rows.every((r,i)=>!i||r.total>=rows[i-1].total));
});

test('a per-model retry change reverses the Seedance tier result',()=>{
  const rows=rowsFor({takes:1,takesById:{'rw-seedance2-fast':2}});
  near(pick(rows,'rw-seedance2-fast').total,11.52);
  near(pick(rows,'rw-seedance2').total,7.2);
  assert.ok(rows.indexOf(pick(rows,'rw-seedance2'))<rows.indexOf(pick(rows,'rw-seedance2-fast')));
});

test('eligibility reflects input, native audio and discrete clip lengths',()=>{
  assert.equal(pick(rowsFor({workflow:'text'}),'rw-gen4-turbo'),undefined);
  assert.equal(pick(rowsFor({audio:true}),'rw-gen45'),undefined);
  assert.equal(pick(rowsFor({seconds:5}),'rw-veo31'),undefined);
  assert.equal(pick(rowsFor({seconds:16}),'rw-seedance2'),undefined);
  assert.ok(pick(rowsFor({seconds:30,audio:true}),'fal-seedance25'));
  near(pick(rowsFor({audio:true}),'rw-kling3-standard').rate,0.13);
  near(pick(rowsFor({audio:false}),'rw-kling3-standard').rate,0.09);
});

test('one start-frame charge applies to each paid Grok take',()=>{
  assert.equal(pick(rowsFor({audio:true}),'rw-grok15').credits,12*(6*16+1));
  assert.equal(pick(rowsFor({workflow:'text',audio:true}),'rw-grok15').credits,12*6*16);
});

test('invalid scenarios fail without silently substituting defaults',()=>{
  for(const settings of [{seconds:''},{seconds:1.5},{shots:0},{takes:0},{workflow:'video'},{audio:'false'},{takesById:{'rw-seedance2':-1}}])
    assert.throws(()=>rowsFor(settings));
});

test('five-second 720p API quote matches published November 29 rate cards across route families',()=>{
  const fixture=[
    ['rw-gen4-turbo',5,null,5],['rw-gen45',12,null,5],
    ['rw-veo31-fast',10,15,6],['rw-veo31',20,40,6],
    ['rw-kling3-standard',9,13,5],['rw-grok15',null,16,5],
    ['rw-seedance2',30,30,5],['rw-seedance2-fast',24,24,5],['rw-seedance2-mini',15,15,5],
    ['rw-seedance25',30,30,5],['rw-seedance25-flash',20,20,5]
  ];
  for(const [id,silent,sound,seconds] of fixture){
    for(const [audio,credits] of [[false,silent],[true,sound]]){
      const row=pick(rowsFor({workflow:'image',audio,seconds,shots:1,takes:1}),id);
      if(credits===null) assert.equal(row,undefined,id);
      else assert.equal(row.credits,seconds*credits+(id==='rw-grok15'?1:0),id);
    }
  }
  for(const [id,rate] of [['fal-seedance2',.014],['fal-seedance2-fast',.0112],['fal-seedance25',.0214],['fal-seedance25-flash',.014]]){
    for(const workflow of ['text','image']){
      const row=pick(rowsFor({workflow,audio:true,seconds:5,shots:1,takes:1}),id);
      near(row.total,108*rate);
      assert.equal(row.approximate,true);
    }
  }
});
