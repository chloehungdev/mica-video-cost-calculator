// Rates and capability notes are pinned to the same dated review.
const videoWorkflows = ['Animate a still · silent', 'Start from text · silent', 'Generate with native audio'];
const videoModels = [
  {label:'Gen-4 Turbo', silent:5, stillOnly:true},
  {label:'Gen-4.5', silent:12},
  {label:'Veo 3.1 Fast', silent:10, audio:15},
  {label:'Veo 3.1', silent:20, audio:40}
];
function videoWhole(values,key,min,max,label) {
  const text=String(values?.[key]??'').trim();
  const n=Number(text);
  if(!/^\d+$/.test(text)||!Number.isSafeInteger(n)||n<min||n>max) throw new Error('Enter '+label+' as a whole number from '+min+' to '+max+'.');
  return n;
}
function videoQuote(v) {
  const mode=videoWorkflows.indexOf(v?.workflow);
  if(mode<0) throw new Error('Choose a starting workflow.');
  if(!['4','6','8'].includes(String(v.seconds))) throw new Error('Choose 4, 6 or 8 seconds, the shared comparison lengths.');
  const seconds=Number(v.seconds);
  const shots=videoWhole(v,'shots',1,100000,'the number of final shots');
  const retries=videoWhole(v,'retries',0,1000,'extra paid takes per shot');
  const takes=shots*(1+retries);
  const models=videoModels.filter(m=>mode===0||(mode===1?!m.stillOnly:m.audio)).map(m=>{
    const rate=mode===2?m.audio:m.silent;
    return {label:m.label,rate,credits:rate*seconds*takes};
  }).sort((a,b)=>a.credits-b.credits);
  return {seconds,shots,retries,takes,models};
}
const videoUSD=n=>'$'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
export const videoTool={
  slug:'video-credit-calculator', title:'AI video credit calculator',category:'Costs',
  description:'Compare the price of a usable shot across Runway and Google video models, including the takes you throw away.',
  guide:'Choose how you plan to make the shot. Compare eligible models on Runway Dev at 4, 6 or 8 seconds per generation. Enter creative retakes that actually incur charges. A failed request that was refunded costs zero. The chart shows estimated usage for the whole project at standard API rates, before tax. It excludes web subscriptions, preparation, upscaling, editing and unused prepaid credits.',
  fields:[
    {key:'workflow',label:'How will you generate?',type:'select',value:videoWorkflows[0],options:videoWorkflows},
    {key:'seconds',label:'Seconds in each generated clip',type:'select',value:'6',options:['4','6','8']},
    {key:'shots',label:'Final shots needed',type:'number',value:'4'},
    {key:'retries',label:'Extra paid takes per final shot',type:'number',value:'2'}
  ],
  chartUnit:'$',
  chart(v){return videoQuote(v).models.map(m=>({label:m.label,value:m.credits/100}));},
  run(v){
    const q=videoQuote(v),best=q.models[0];
    const rows=q.models.map(m=>m.label+'  ·  '+m.rate+' credits/s  ·  '+m.credits.toLocaleString('en-US')+' credits  ·  '+videoUSD(m.credits/100)+' total  ·  '+videoUSD(m.credits/(100*q.shots))+' per kept shot');
    const suggestion=v.workflow===videoWorkflows[0]?'Already have a first frame? Try the cheapest motion draft and inspect subject consistency.':v.workflow===videoWorkflows[1]?'Starting from words? Try one scene before you price a whole storyboard.':'Need speech or sound in the generation? Start with Fast. Inspect the words, timing and sync before paying for a full batch.';
    return [q.shots+' final shots × '+(1+q.retries)+' paid take'+(q.retries===0?'':'s')+' × '+q.seconds+' seconds = '+(q.takes*q.seconds).toLocaleString('en-US')+' billable seconds.',...rows,'On '+best.label+', '+videoUSD(best.rate*q.seconds*q.shots/100)+' funds the first take of each shot and '+videoUSD(best.rate*q.seconds*q.shots*q.retries/100)+' funds retakes. One more take of a single shot adds '+videoUSD(best.rate*q.seconds/100)+'.','Mica’s take: '+suggestion,'Each additional paid take per final shot adds '+videoUSD(best.rate*q.shots*q.seconds/100)+' to this project on '+best.label+'. Equal take counts are a planning assumption. Compare models again with the retry counts you actually see.'].join('\n\n');
  },
  notes:[
    {title:'One rate card, four models',text:'Rates checked November 28, 2026. Runway Dev sells credits at US$0.01 each. This comparison uses its API for every model, including Google Veo. Buying directly from another provider can change the price.',label:'Runway Dev pricing',url:'https://docs.dev.runwayml.com/guides/pricing/'},
    {title:'Mica’s take · start with the asset you have',text:'Gen-4 Turbo needs a starting image. An existing product photo makes it an easy first motion test. With only a written brief, Gen-4.5 supports text-to-video and skips that preparation. Check whether the logo and subject survive the movement.',label:'Runway model capabilities',url:'https://docs.dev.runwayml.com/guides/models/'},
    {title:'Mica’s take · sound changes the shortlist',text:'Veo 3.1 and Veo 3.1 Fast support optional native audio. For dialogue, play the output with sound on and judge words, timing and mouth movement. The full tier costs more per second; your acceptance rate determines whether it pays off.',label:'Veo tiers and durations',url:'https://dev.runwayml.com/learn/veo-3-1-api'},
    {title:'How to judge quality',text:'Artificial Analysis uses blind pairs on matching prompts. Try that with your own logo, faces, camera motion or dialogue. Set a pass rule before viewing. Mica has not generated these samples or timed a queue for this comparison.',label:'Independent benchmark methodology',url:'https://artificialanalysis.ai/methodology/video'},
    {title:'The “unlimited” catch',text:'Runway describes relaxed speed and limited simultaneous generations for eligible legacy Unlimited accounts. Veo requires credits. Runway’s notice extends eligible legacy access through November 30, 2026. Check current terms before relying on the plan for a deadline.',label:'Runway’s legacy plan terms',url:'https://help.runwayml.com/hc/en-us/articles/18053095835795-Unlimited-plan-details-Legacy'},
    {title:'A customer’s experience',text:'In May 2026, a Runway user reported waiting about an hour before two videos left the queue. That is one account on one day. It gives a reason to test peak-hour queues before promising a client a delivery time.',label:'Read the firsthand discussion',url:'https://www.reddit.com/r/runwayml/comments/1t6srcv/painfully_slow_service/'},
    {title:'Check which wallet you bought',text:'Runway says web-app credits and API credits live in separate balances. A web subscription does not fund the numbers above. App checkout and subscription invoices are the sources for your actual cash spend.',label:'Runway billing FAQ',url:'https://help.runwayml.com/hc/en-us/articles/21668552945171-Runway-API-FAQs'}
  ]
};

// One generation is a landscape 1280 × 720 output from text or one starting
// frame. Reference video, finishing, upscaling and subscription plans are outside this quote.
const runwayRateCard = 'https://docs.dev.runwayml.com/guides/pricing/';
const integerDurations = (first,last) => Array.from({length:last-first+1},(_,index)=>first+index);
const bothInputs = ['image','text'];

function runwayRoute(id,label,silentCredits,audioCredits,durations,detail,extra={}) {
  return {id,label,provider:'Runway API',resolution:'720p',workflows:bothInputs,durations,
    silentCredits,audioCredits,minimumCredits:0,imageCredits:0,source:'Runway API rate card',
    url:runwayRateCard,capabilitiesUrl:'https://docs.dev.runwayml.com/api/',detail,...extra};
}

function falSeedance(id,label,endpoint,usdPerThousandTokens,maxDuration) {
  const endpointBase='https://fal.ai/models/bytedance/'+endpoint+'/';
  return {id,label,provider:'fal',resolution:'720p',workflows:bothInputs,
    durations:integerDurations(4,maxDuration),usdPerThousandTokens,approximate:true,
    source:'fal endpoint pricing',url:endpointBase+'image-to-video',endpointBase,
    detail:'Estimated from 21,600 output tokens per second at 1280 × 720 and 24 fps, at $'+usdPerThousandTokens+' per 1,000 tokens. Audio is included.'};
}

export const videoCatalog = [
  runwayRoute('rw-gen4-turbo','Gen-4 Turbo',5,null,integerDurations(2,10),'Start from one image. Silent video.',{workflows:['image']}),
  runwayRoute('rw-gen45','Gen-4.5',12,null,integerDurations(2,10),'Start from text or one image. Silent video.'),
  runwayRoute('rw-veo31-fast','Veo 3.1 Fast',10,15,[4,6,8],'Optional native audio changes the billed rate.'),
  runwayRoute('rw-veo31','Veo 3.1',20,40,[4,6,8],'Optional native audio changes the billed rate.'),
  runwayRoute('rw-kling3-standard','Kling 3.0 Standard',9,13,integerDurations(3,15),'Standard is the 720p tier. Native audio is optional.'),
  runwayRoute('rw-grok15','Grok Imagine Video 1.5',null,16,integerDurations(1,15),'The direct endpoint generates native audio and exposes no mute switch. Starting from an image adds one credit per paid take.',{imageCredits:1}),
  runwayRoute('rw-seedance2','Seedance 2.0',30,30,integerDurations(4,15),'56-credit minimum per generation. Native audio is optional.',{minimumCredits:56}),
  runwayRoute('rw-seedance2-fast','Seedance 2.0 Fast',24,24,integerDurations(4,15),'44-credit minimum per generation. Native audio is optional.',{minimumCredits:44}),
  runwayRoute('rw-seedance2-mini','Seedance 2.0 Mini',15,15,integerDurations(4,15),'28-credit minimum per generation. Native audio is optional.',{minimumCredits:28}),
  runwayRoute('rw-seedance25','Seedance 2.5',30,30,integerDurations(4,30),'80-credit minimum per generation. Input video costs extra and is excluded here.',{minimumCredits:80}),
  runwayRoute('rw-seedance25-flash','Seedance 2.5 Flash',20,20,integerDurations(4,30),'52-credit minimum per generation. Input video costs extra and is excluded here.',{minimumCredits:52}),
  falSeedance('fal-seedance2','Seedance 2.0','seedance-2.0',0.014,15),
  falSeedance('fal-seedance2-fast','Seedance 2.0 Fast','seedance-2.0/fast',0.0112,15),
  falSeedance('fal-seedance25','Seedance 2.5','seedance-2.5',0.0214,30),
  falSeedance('fal-seedance25-flash','Seedance 2.5 Flash','seedance-2.5/flash',0.014,30)
];

export function quoteVideoRoutes({workflow,audio,seconds,shots,takes,takesById={}}) {
  if(!bothInputs.includes(workflow)||typeof audio!=='boolean') throw Error('Choose a supported input and audio setting.');
  seconds=videoWhole({seconds},'seconds',1,30,'seconds per take');
  shots=videoWhole({shots},'shots',1,100000,'the number of final shots');
  takes=videoWhole({takes},'takes',1,1001,'paid takes per shot');
  const rows=[];
  for(const route of videoCatalog){
    if(!route.workflows.includes(workflow)||!route.durations.includes(seconds))continue;
    const rateCredits=audio?route.audioCredits:route.silentCredits;
    if(rateCredits===null)continue;
    const modelTakes=videoWhole({takes:takesById[route.id]??takes},'takes',1,1001,'paid takes for '+route.label);
    const tokenPriced=route.usdPerThousandTokens!==undefined;
    const rate=tokenPriced?(1280*720*24/1024/1000)*route.usdPerThousandTokens:rateCredits/100;
    const perTakeCredits=tokenPriced?null:Math.max(route.minimumCredits,rateCredits*seconds+(workflow==='image'?route.imageCredits:0));
    const perTake=tokenPriced?rate*seconds:perTakeCredits/100;
    rows.push({...route,rate,takes:modelTakes,perTake,perShot:perTake*modelTakes,total:perTake*modelTakes*shots,
      approximate:tokenPriced,credits:tokenPriced?null:perTakeCredits*modelTakes*shots,
      url:tokenPriced?route.endpointBase+workflow+'-to-video':route.url});
  }
  return rows.sort((a,b)=>a.total-b.total||a.label.localeCompare(b.label)||a.provider.localeCompare(b.provider));
}
