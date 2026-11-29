import {test} from 'node:test';
import assert from 'node:assert/strict';
import {subscriptionModels,subscriptionPlans,quoteSubscription as quote} from './subscriptions.mjs';

test('625 Runway credits, five-second Turbo takes and two paid retakes',()=>{
  assert.deepEqual(quote({balance:625,cost:25,retakes:2}),{takes:3,attempts:25,clips:8,costPerClip:75,remainder:25,unallocated:0});
});
test('fractional prices respect exact affordability thresholds',()=>{
  assert.equal(quote({balance:.3,cost:.1,retakes:0}).clips,3);
  assert.deepEqual(quote({balance:'1.299',cost:'.100',retakes:2}),{takes:3,attempts:12,clips:4,costPerClip:.3,remainder:.099,unallocated:.099});
});
test('zero or insufficient balance gives no funded clip',()=>{
  for (const balance of [0,49]) assert.equal(quote({balance,cost:25,retakes:1}).clips,0);
});
test('invalid inputs rejected rather than treated as zero or unlimited',()=>{
  for(const [key,values] of Object.entries({balance:['',-1,1e10,NaN],cost:[0,'',null,-5,'1.0001'],retakes:[1.2,-1,1001,'',Infinity]}))
    for(const value of values) assert.throws(()=>quote({balance:10,cost:1,retakes:1,[key]:value}));
});
test('every preset is attached to real plans, with Free limited to Turbo',()=>{
  const plans=new Set(subscriptionPlans.map(p=>p.id));
  assert.equal(plans.size,subscriptionPlans.length);
  for(const m of subscriptionModels){
    assert.ok(m.plans.every(id=>plans.has(id)) && m.durations.every(n=>Number.isInteger(n)&&n>0));
    assert.ok(m.creditsPerSecond>0 && m.url.startsWith('https://'));
  }
  assert.deepEqual(subscriptionModels.filter(m=>m.plans.includes('rw-free')).map(m=>m.id),['rw-gen4-turbo']);
  assert.equal(subscriptionPlans.find(p=>p.id==='hf-plus').credits,1200);
  assert.equal(subscriptionModels.find(m=>m.id==='rw-seedance-20').creditsPerSecond,36);
});
