import {readFileSync,writeFileSync} from 'node:fs';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const source=['video.mjs', 'subscriptions.mjs']
  .map(name => read(name).replace(/^export (?=(?:function|const) )/gm, ''))
  .join('\n');
writeFileSync(new URL('index.html',import.meta.url),read('template.html').replace('/* TOOL */',()=>source));
