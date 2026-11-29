(() => {
  'use strict';
  const provider = location.hostname === 'higgsfield.ai' ? 'higgsfield' : 'runway';
  const providerName = provider === 'higgsfield' ? 'Higgsfield' : 'Runway';
  const key = 'shotPreflight';
  const triggers = 'button,[role="button"],input[type="submit"],input[type="button"]';
  let config;
  let overlay;
  let replay;
  let host;

  function readConfig() {
    return chrome.storage.local.get(key).then(result => result[key] || {}).catch(() => ({}));
  }
  readConfig().then(value => { if (config === undefined) config = value; });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes[key]) {
      config = changes[key].newValue || {};
      if (overlay) overlay.dismiss();
    }
  });

  const tidy = text => (text || '').replace(/\s+/g,' ').trim();
  const visible = element => element.getClientRects().length > 0 &&
    getComputedStyle(element).visibility === 'visible' && !element.closest('[hidden],[inert],[aria-hidden="true"]');
  function labels(element) {
    const text = element.tagName === 'SELECT' ? element.selectedOptions[0]?.textContent :
      element.tagName === 'INPUT' ? element.value : element.innerText;
    return [element.getAttribute('aria-label'), element.title, text].filter(Boolean).map(tidy);
  }
  function videoPage() {
    if(provider==='higgsfield') return /^\/ai\/video\/?$/.test(location.pathname);
    const url=new URL(location.href);
    return /^\/video-tools\/teams\/[^/]+\/ai-tools\/generate\/?$/.test(url.pathname) &&
      url.searchParams.get('tool')==='video';
  }
  function isGenerate(element) {
    if(!element) return false;
    const firstLine=element.innerText?.trim().split(/\n/)[0];
    if(/^(?:generate|regenerate)(?: video)?$/i.test(firstLine||'')) return true;
    return labels(element).some(s => /^(?:generate|regenerate)(?: video)?(?:$|\s+(?:[\d(…—–-]|unavailable|calculating|free|unlimited|credits?\b))/i.test(s));
  }
  function buttons(root=document) {
    return [...root.querySelectorAll(triggers)].filter(b => visible(b) && isGenerate(b));
  }
  const one = values => [...new Set(values)].length === 1 ? values[0] : null;
  function allMatches(strings, regexp) {
    return strings.flatMap(s => [...s.matchAll(regexp)].map(m => m[1]));
  }
  function quotedCredits(button) {
    const number='((?:\\d{1,3}(?:,\\d{3})+|\\d+)(?:\\.\\d+)?)';
    const price=new RegExp('^(?:generate|regenerate)(?: video)?\\s*[:·]?\\s*'+number+(provider==='higgsfield'?'(?:\\s+credits?)?':'\\s+credits?')+'$','i');
    const matches=labels(button).map(s=>s.match(price)).filter(Boolean);
    return one(matches.map(m=>Number(m[1].replaceAll(',',''))));
  }
  function controls(scope,button) {
    const selector='select,button,[role="combobox"],[role="button"],[role="switch"],[role="checkbox"],[role="radio"][aria-checked="true"]';
    return [...scope.querySelectorAll(selector)].filter(e => e !== button && !button.contains(e) && visible(e) &&
      !e.closest('[role="listbox"],[role="menu"],[role="dialog"]') &&
      (!e.hasAttribute('aria-pressed') || e.getAttribute('aria-pressed') === 'true'));
  }
  function currentSettings(scope,button) {
    const records = controls(scope,button);
    const strings = records.flatMap(labels);
    const ratios=allMatches(strings,/^(?:(?:aspect(?: ratio)?|format)\s*[:·]?\s*)?([1-9]\d*:[1-9]\d*)$/gi);
    const durations=allMatches(strings,/^(?:(?:clip length|duration|length)\s*[:·]?\s*)?(\d+)\s*(?:s|seconds?)$/gi);
    const resolutions=allMatches(strings,/^(?:(?:quality|resolution)\s*[:·]?\s*)?(\d{3,4}p|4k|2k)$/gi).map(x=>x.toLowerCase());
    const models = [];
    for (const s of strings) {
      const m = s.match(/^(?:model\s*[:·]?\s*)?((?:Seedance|Kling|Veo|Wan|Gen[- ]?\d|Grok|Hailuo|Sora|Higgsfield|Minimax|PixVerse|LTX|HappyHorse)\b.{0,48})$/i);
      if (m && !/\b(choose|select|browse|models|create)\b/i.test(m[1])) models.push(m[1]);
    }
    const audio=allMatches(strings,/^(?:generate\s+)?(?:sound|audio)(?:\s+sync)?\s*[:·]?\s*(on|off)$/gi).map(x=>x.toLowerCase());
    for (const e of records) {
      if (labels(e).some(s=>/^(generate )?(audio|sound)$/i.test(s)) && e.hasAttribute('aria-checked'))
        audio.push(e.getAttribute('aria-checked') === 'true' ? 'on':'off');
    }
    // Only an explicitly named audio control establishes the audio setting.
    for(const box of scope.querySelectorAll('input[type="checkbox"]')) {
      const label=box.closest('label') || box.labels?.[0];
      if(!label || !visible(label)) continue;
      const name=tidy([box.getAttribute('aria-label'),box.name,label.innerText].filter(Boolean).join(' '));
      if (/\b(audio|sound)\b/i.test(name))
        audio.push(box.checked?'on':'off');
    }
    const bitrate=one(allMatches(strings,/^(?:bitrate\s*[:·]?\s*)?(high|standard)(?:\s+bitrate)?$/gi).map(x=>x.toLowerCase()));
    const inputMode=one(strings.filter(s=>/^text[ -]to[ -]video$|^text only$/i.test(s)));
    return {model:one(models),aspectRatio:one(ratios),seconds:one(durations),resolution:one(resolutions),audio:one(audio),bitrate,inputMode};
  }
  function snapshot(button) {
    const empty={model:null,aspectRatio:null,seconds:null,resolution:null,audio:null,credits:null};
    if (!videoPage() || !button || !button.isConnected || !visible(button) || !isGenerate(button)) return empty;
    // Never take settings from a different form, a neighbouring panel, or page prose.
    const scope = button.closest('form') || button.closest('[role="form"]');
    let settings;
    if (scope) {
      settings = buttons(scope).length===1 ? currentSettings(scope,button) : empty;
    } else {
      for(let p=button.parentElement; p && p!==document.body; p=p.parentElement){
        if(buttons(p).length!==1) break;
        settings=currentSettings(p,button);
        if(settings.model && settings.seconds && settings.aspectRatio && settings.resolution)break;
      }
    }
    return {...empty,...settings,credits:quotedCredits(button)};
  }
  function verdict(shot,button) {
    if (!button) return 'Open a video composer with one visible Generate button to check your shot.';
    const rule=config?.providers?.[provider];
    if (config?.enabled === false) return 'The guard is off. Enable it in the extension to protect this workspace.';
    if (!rule || typeof rule.maxCredits!=='number' || !Number.isFinite(rule.maxCredits) || rule.maxCredits<0 ||
        !/^[1-9]\d*:[1-9]\d*$/.test(rule.aspectRatio||'')) return 'Set a credit cap and aspect ratio for this provider in the extension.';
    const fields={model:'model',aspectRatio:'aspect ratio',seconds:'duration',resolution:'resolution',credits:'credit quote'};
    const missing=Object.entries(fields).filter(([k])=>shot[k]==null).map(([,label])=>label);
    if(missing.length) return 'Cannot verify the current '+missing.join(', ')+'. Check the visible settings and price on Generate.';
    if(shot.aspectRatio!==rule.aspectRatio) return 'This shot uses '+shot.aspectRatio+'. Your saved format is '+rule.aspectRatio+'.';
    if(shot.credits>rule.maxCredits) return 'This take costs '+shot.credits+' credits. Your cap is '+rule.maxCredits+'.';
    if(button.disabled || button.getAttribute('aria-disabled')==='true') return 'The generator is unavailable. Check the inputs or sign-in status.';
    return '';
  }
  function review(button,readOnly=false) {
    overlay?.dismiss();
    const from=document.activeElement;
    const initial=snapshot(button);
    const originalRule=JSON.stringify(config?.providers?.[provider]);
    const url=location.href;
    const reason=verdict(initial,button);
    host=document.createElement('div');
    const root=host.attachShadow({mode:'closed'});
    const dialog=document.createElement('dialog');
    dialog.setAttribute('aria-labelledby','mica-title');
    const style=document.createElement('style');
    style.textContent='dialog{box-sizing:border-box;max-width:min(440px,94vw);max-height:90vh;overflow:auto;background:#102326;color:#f1fffb;border:1px solid #578683;border-radius:18px;padding:24px;font:16px/1.45 system-ui,sans-serif}dialog::backdrop{background:#061719b8}h2{margin:0 0 8px}dl{display:grid;grid-template-columns:auto 1fr;gap:6px 14px}dd{margin:0;text-align:right;overflow-wrap:anywhere}dt{color:#c0d8d6}button{font:inherit;border:1px solid #70a3a1;border-radius:8px;background:#173437;color:white;padding:8px 12px;margin:5px 6px 0 0;cursor:pointer}button:last-of-type{background:#adf2df;color:#102326}button:focus-visible{outline:3px solid white;outline-offset:2px}p{margin:10px 0}';
    root.append(style,dialog);
    const add=(tag,text,parent=dialog)=>{const e=document.createElement(tag);e.textContent=text;parent.append(e);return e;};
    add('h2','Review this generation').id='mica-title';
    add('p',providerName+' · '+(readOnly?'preview only':'before you spend'));
    const dl=add('dl','');
    const rule=config?.providers?.[provider];
    for(const [key,value] of Object.entries({Model:initial.model,Format:initial.aspectRatio,Length:initial.seconds && initial.seconds+' seconds',Resolution:initial.resolution,Sound:initial.audio,'Quoted cost':initial.credits!=null?initial.credits+' credits':null,'Your cap':rule?.maxCredits!=null?rule.maxCredits+' credits':null})){
      add('dt',key,dl);add('dd',value??'Not shown',dl);
    }
    if(provider==='higgsfield' && /^Seedance 2\.5$/i.test(initial.model||'') && initial.seconds==='5' &&
        initial.aspectRatio==='16:9' && initial.resolution==='1080p' && initial.credits===80) {
      const note=add('p','Lower-resolution reference: on 29 Nov 2026 Higgsfield showed 35 credits at 720p and 80 at 1080p for a 5-second, 16:9 text-only take with High bitrate. Audio could not be verified from the web controls. Switching resolution changes the output. Check the new Generate quote for your own inputs.');
      if(Number.isFinite(rule?.maxCredits) && rule.maxCredits<35)
        note.append(' Even the 35-credit reference exceeds your cap of '+rule.maxCredits+'.');
      const source=add('a','Observed settings and source',note);
      source.href='https://github.com/chloehungdev/mica-video-cost-calculator/blob/main/guides/subscription-video-credits.md';
      source.target='_blank';source.rel='noopener noreferrer';source.style.cssText='display:block;color:#a1f3db';
    }
    const status=add('p',reason||'The visible quote and format are within your saved limits.');status.setAttribute('role','status');
    const close=add('button',readOnly?'Close':'Cancel');
    function dismiss(){dialog.close();host.remove();host=null;overlay=null;if(from?.isConnected)from.focus({preventScroll:true});}
    close.onclick=dismiss;
    dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
    if(!reason && !readOnly){
      const submit=add('button','Confirm '+initial.credits+' credits');
      submit.onclick=async ()=>{
        submit.disabled=true;
        const current=await readConfig();
        if(!dialog.isConnected) return;
        config=current;
        const fresh=snapshot(button);
        if(location.href!==url || originalRule!==JSON.stringify(current.providers?.[provider]) ||
           JSON.stringify(fresh)!==JSON.stringify(initial) || verdict(fresh,button)){
          status.textContent='The shot, quote or saved limits changed. Close this review and check the current settings again.';return;
        }
        dismiss();
        replay={button,clicked:false,submitted:false};
        try {button.click();} finally {replay=null;}
      };
    }
    document.documentElement.append(host);overlay={dismiss};dialog.showModal();close.focus();
  }
  function stop(event){event.preventDefault();event.stopImmediatePropagation();}
  function handle(event) {
    if(!videoPage() || config?.enabled===false || (host && event.composedPath().includes(host)))return;
    const path=event.composedPath();
    let button=path.find(e=>e instanceof Element && e.matches(triggers)&&isGenerate(e));
    if(event.type==='submit'){
      if (event.submitter && isGenerate(event.submitter)) button=event.submitter;
      else if (!event.submitter && event.target instanceof HTMLFormElement) {
        const candidates=buttons(event.target);
        if(candidates.length>1){stop(event);review(null);return;}
        button=candidates[0];
      }
    }
    if(!button) return;
    if(replay && replay.button===button) {
      if(event.type==='click' && !event.isTrusted && !replay.clicked){replay.clicked=true;return;}
      if(event.type==='submit' && replay.clicked && !replay.submitted && button.form===event.target) {replay.submitted=true;return;}
    }
    if((event.type==='keydown'||event.type==='keyup') && !['Enter',' '].includes(event.key)) return;
    stop(event);
    if(event.type==='click'||event.type==='submit'||(event.type==='keydown'&&!event.repeat)) review(button);
  }
  for(const name of ['pointerdown','pointerup','mousedown','mouseup','click','keydown','keyup','submit'])
    window.addEventListener(name,handle,{capture:true,passive:false});
  chrome.runtime.onMessage.addListener((message,sender,respond)=>{
    if(message?.type!=='mica-review')return;
    readConfig().then(value=>{
      config=value;
      const candidates=videoPage()?buttons():[];
      review(candidates.length===1?candidates[0]:null,true);
      respond({ok:true});
    }).catch(()=>respond({ok:false}));
    return true;
  });
})();
