'use strict';
const byId = id => document.getElementById(id);
const provider = byId('provider');
const credits = byId('credits');
const ratio = byId('ratio');
const report = message => { byId('status').textContent = message; };
let saved = {};
let dirty = false;
async function loadSettings() {
  const {shotPreflight} = await chrome.storage.local.get('shotPreflight');
  return shotPreflight || {enabled:true, providers:{}};
}
function showLimits() {
  const limits = saved.providers?.[provider.value];
  credits.value = limits?.maxCredits ?? '';
  ratio.value = limits?.aspectRatio ?? '';
  dirty = false;
  report(limits ? 'Showing saved limits.' : 'Choose both limits to set up this generator.');
}
async function currentTab() {
  const [tab] = await chrome.tabs.query({active:true,currentWindow:true});
  return tab;
}
provider.addEventListener('change', showLimits);
for (const input of [credits,ratio]) input.addEventListener('input', () => {
  dirty = true;
  report('Save your changes before reviewing.');
});
byId('settings').addEventListener('submit', async event => {
  event.preventDefault();
  if (!byId('settings').reportValidity()) return;
  const key = provider.value;
  const limits = {maxCredits:credits.valueAsNumber,aspectRatio:ratio.value};
  try {
    const previous = await loadSettings();
    const next = { ...previous, enabled:true, providers:{...previous.providers,[key]:limits} };
    await chrome.storage.local.set({shotPreflight:next});
    saved = next;
    dirty = false;
    report('Limits saved for '+(key==='runway'?'Runway':'Higgsfield')+'.');
  } catch { report('Could not save. Open the extension again and retry.'); }
});
byId('review').addEventListener('click',async () => {
  if (dirty) {report('Save your changes first.');return;}
  try {
    const tab = await currentTab();
    const response = await chrome.tabs.sendMessage(tab.id,{type:'mica-review'});
    if (!response?.ok) throw Error();
    report('Review opened on the active page.');
    window.close();
  } catch {report('Open a supported generator tab and reload it once after installation, then try again.');}
});
(async () => {
  try {
    saved = await loadSettings();
    const tab = await currentTab();
    const host = tab?.url ? new URL(tab.url).hostname : '';
    if (host==='runwayml.com'||host.endsWith('.runwayml.com')) provider.value='runway';
    showLimits();
  } catch { report('Could not load saved settings. Reopen the extension to retry.'); }
})();

function readBatch(index) {
  const name = byId('name-'+index).value.trim();
  const number = field => {
    const input = byId(field+'-'+index);
    return input.value === '' ? NaN : input.valueAsNumber;
  };
  const credits = number('spend'), clips = number('kept'), minutes = number('time');
  if (!name || ![credits, clips, minutes].every(n => Number.isFinite(n) && n >= 0 && n <= Number.MAX_SAFE_INTEGER) || !Number.isInteger(clips)) {
    throw Error('Use a model name, nonnegative numbers and a whole accepted clip count for each batch.');
  }
  const cost = clips ? credits / clips : null;
  const speed = minutes ? 60 * clips / minutes : null;
  if ([cost,speed].some(n => n !== null && !Number.isFinite(n))) throw Error('Check the units and try again.');
  return {name, cost, speed};
}
function ranking(a,b,metric) {
  const label = metric === 'cost' ? 'Credits per accepted clip' : 'Accepted clips per hour';
  if (a[metric] === null || b[metric] === null) return label+' needs a measurable result for both batches.';
  if (a[metric] === b[metric]) return label+' is tied.';
  const winner = metric === 'cost' ? a.cost < b.cost : a.speed > b.speed;
  return label+' favors Batch '+(winner?'A':'B')+' ('+(winner?a.name:b.name)+').';
}
const batches = byId('batches'), comparison = byId('batch-result');
batches.addEventListener('input', () => comparison.replaceChildren());
batches.addEventListener('submit',event => {
  event.preventDefault();
  comparison.replaceChildren();
  if (!batches.reportValidity() || !byId('matched').checked) return;
  const add = message => {
    const line = document.createElement('p');
    line.textContent = message;
    comparison.append(line);
  };
  const format = n => n.toLocaleString(undefined,{maximumSignificantDigits:6});
  try {
    const [a,b] = [0,1].map(readBatch);
    [a,b].forEach((batch,i) => {
      const cost = batch.cost === null ? 'No accepted clips to price' : format(batch.cost)+' credits per accepted clip';
      const speed = batch.speed === null ? 'Hourly rate unavailable at zero minutes' : format(batch.speed)+' accepted clips/hour';
      add('Batch '+(i?'B':'A')+' · '+batch.name+' — '+cost+' · '+speed);
    });
    add(ranking(a,b,'cost')); add(ranking(a,b,'speed'));
  } catch(error) {add(error.message);}
});
