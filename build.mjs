import {readFileSync,writeFileSync} from 'node:fs';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const source=read('video.mjs').replace(/^export (?=(?:function|const) )/gm,'');
writeFileSync(new URL('index.html',import.meta.url),read('template.html').replace('/* TOOL */',()=>source));
