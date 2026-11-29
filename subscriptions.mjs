// Subscription web credits. Sources checked 2026-11-29. API wallets are separate.
const runwayCredits = 'https://help.runwayml.com/hc/en-us/articles/15124877443219-How-do-credits-work';
const runwayLegacy = 'https://help.runwayml.com/hc/en-us/articles/52068047744019-Unlimited-plan-is-switching-to-Max';
const runwayRates = 'https://academy.runwayml.com/models-pricing';
const higgsPricing = 'https://higgsfield.ai/pricing.md';

function runwayPlan(id,label,credits,period,note,canExplore=false,url=runwayCredits) {
  return {id:'rw-'+id,provider:'Runway',label,credits,period,note,canExplore,url};
}
function higgsPlan(id,label,credits,note,period='monthly') {
  return {id:'hf-'+id,provider:'Higgsfield',label,credits,period,note,canExplore:false,url:higgsPricing};
}
export const subscriptionPlans = [
  runwayPlan('standard','Standard',625,'monthly','Unused monthly credits expire at renewal. Use your available balance for a mid-cycle estimate.'),
  runwayPlan('free','Free',125,'one-time','The 125-credit grant is issued once. Enter what remains in your workspace.'),
  runwayPlan('pro','Pro',2250,'monthly','Unused monthly credits expire at renewal. Eligible sessions may offer Unlimited Mode.',true),
  runwayPlan('max','Max',9500,'monthly','Up to one month of unused monthly credits can roll over. Eligible sessions may offer Unlimited Mode.',true),
  runwayPlan('team','Team · per seat',6900,'monthly per seat','Credits are pooled across the workspace. Enter the actual shared balance for a team estimate.'),
  runwayPlan('legacy','Unlimited · legacy',2250,'monthly','Eligible legacy subscriptions transition on November 30, 2026. Check your active subscription. Explore has variable queues and excludes Veo 3 and 3.1.',Date.now()<Date.UTC(2026,11,1),runwayLegacy),
  higgsPlan('free','Free',0,'US plan has no recurring credit grant. Enter any usable credits shown in your account.','no recurring grant'),
  higgsPlan('starter','Starter',270,'US advertised monthly allowance. Your account balance may differ.'),
  higgsPlan('plus','Plus',1200,'US advertised monthly allowance. Check your offer for eligible models and time windows.'),
  ...[3000,6000,9000].map(n=>higgsPlan(n===3000?'ultra':'ultra-'+n,'Ultra · '+n.toLocaleString('en-US')+' credits',n,'US advertised monthly allowance for this Ultra bundle.')),
  higgsPlan('team','Team · per seat',1000,'US advertised allowance per seat, pooled by workspace. Enter the remaining shared balance when planning for a team.','monthly per seat'),
  higgsPlan('scale','Scale · per seat',2500,'US advertised allowance per seat, pooled by workspace. Check the active offer for unlimited eligibility.','monthly per seat'),
  {id:'other-custom',provider:'Other',label:'My own plan',credits:null,period:'your billing period',note:'Enter the balance and single-generation price from the same account and settings.',url:'',canExplore:false}
];
const subscriptionPaid = ['rw-standard','rw-pro','rw-max','rw-team','rw-legacy'];
const subscriptionAdvanced = subscriptionPaid.filter(id=>id!=='rw-standard');
function runwayModel(id,label,creditsPerSecond,durations,plans,note) {
  return {id:'rw-'+id,provider:'Runway',label,creditsPerSecond,durations,plans,note,url:runwayRates};
}
const seedanceLengths = Array.from({length:11},(_,i)=>i+5);
// These are whole generation quotes observed in the public web interface.
// Keep clip length fixed until another setting has its own observed quote.
const higgsSeedancePlans=['hf-plus','hf-ultra','hf-ultra-6000','hf-ultra-9000','hf-team','hf-scale'];
const higgsSeedanceExamples = [[720,35],[1080,80]].map(([height,credits])=>({
  id:'hf-seedance25-'+height,provider:'Higgsfield',label:'Seedance 2.5 · '+height+'p · 5s web quote',
  durations:[5],creditsPerTake:credits,plans:higgsSeedancePlans,
  unlimitedPlans:height===720?['hf-scale']:[],
  note:'Observed 29 Nov 2026 on the signed-out web Generate button for one 5-second text-only take, 16:9, High bitrate, audio setting unverified. Your account may show a different quote.',
  url:'https://higgsfield.ai/ai/video?model=seedance_2_5'
}));
export function subscriptionTakeCost(model,seconds) {
  if (!model.durations.includes(seconds)) throw new Error('Choose a documented length for this preset.');
  return model.creditsPerTake ?? model.creditsPerSecond*seconds;
}
export const subscriptionModels = [
  ...higgsSeedanceExamples,
  runwayModel('gen4-turbo','Gen-4 Turbo',5,[5,10],['rw-free',...subscriptionPaid],'Image-to-video. Start with an image.'),
  runwayModel('gen4','Gen-4',12,[5,10],subscriptionPaid,'Image-to-video. Start with an image.'),
  runwayModel('gen45','Gen-4.5',12,[2,3,4,5,6,7,8,9,10],subscriptionPaid,'Text or image input.'),
  runwayModel('seedance-20','Seedance 2.0 · 720p',36,seedanceLengths,subscriptionPaid,'720p output, text or still input.'),
  runwayModel('seedance-fast','Seedance 2.0 Fast',29,seedanceLengths,subscriptionAdvanced,'Text or still input. Confirm this preset in the workspace.'),
  runwayModel('seedance-mini','Seedance 2.0 Mini',16,seedanceLengths,subscriptionAdvanced,'Text or still input. Confirm this preset in the workspace.'),
  runwayModel('seedance-25','Seedance 2.5 · 720p',30,[5,10,15,20,30],subscriptionAdvanced,'Text or still input only. Video references incur additional input charges.'),
  ...[['standard','Standard',9,13],['pro','Pro',12,17]].flatMap(([id,label,silent,sound])=>[
    runwayModel('kling3-'+id,'Kling 3.0 '+label+' · silent',silent,[5,10],subscriptionAdvanced,'Audio off. Common clip lengths shown.'),
    runwayModel('kling3-'+id+'-audio','Kling 3.0 '+label+' · audio',sound,[5,10],subscriptionAdvanced,'Audio on. Common clip lengths shown.')
  ]),
  runwayModel('veo31','Veo 3.1 · silent',20,[4,6,8],subscriptionPaid,'Audio off. Use the credit amount shown for your selected resolution.'),
  runwayModel('veo31-audio','Veo 3.1 · audio',40,[4,6,8],subscriptionPaid,'Audio on. Use the credit amount shown for your selected resolution.')
];

// Integer thousandths avoid rounding 0.3 / 0.1 down to two paid attempts.
function subscriptionUnits(value,label) {
  const input=String(value??'').trim();
  if (!/^(?:\d+(?:\.\d{1,3})?|\.\d{1,3})$/.test(input) || Number(input)>1e9)
    throw new Error('Enter '+label+' between 0 and 1 billion, with up to 3 decimal places.');
  const [whole,decimal='']=input.split('.');
  return BigInt(whole||'0')*1000n+BigInt(decimal.padEnd(3,'0'));
}
export function quoteSubscription({balance,cost,retakes}={}) {
  const available=subscriptionUnits(balance,'your credit balance');
  const price=subscriptionUnits(cost,'the price of one generation');
  if (price===0n) throw new Error('Enter a positive credit price for a paid generation.');
  const retryText=String(retakes??'').trim();
  if (!/^\d+$/.test(retryText)||Number(retryText)>1000)
    throw new Error('Enter 0 to 1,000 whole paid retakes per usable clip.');
  const takes=1+Number(retryText);
  const perClip=price*BigInt(takes);
  const credits=n=>Number(n)/1000;
  return {takes,attempts:Number(available/price),clips:Number(available/perClip),
    costPerClip:credits(perClip),remainder:credits(available%perClip),unallocated:credits(available%price)};
}
