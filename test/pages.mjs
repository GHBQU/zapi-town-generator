// Exercise the deployable folder without relying on a checkout at the domain root.
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
const root=new URL('../dist/pages/',import.meta.url);
const read=name=>readFileSync(new URL(name,root));
const html=read('index.html').toString();
const files=readdirSync(new URL('static/',root));
assert(html.includes('邮差阿麦')&&html.includes('麦芽广场'));
assert(!html.includes('__CODE__')&&!html.includes('data:audio/'));
assert(html.length<100000,'Keep the initial HTML small');
assert.equal(read('.nojekyll').length,0);
for(const name of files)assert.match(name,/^[a-z0-9_-]+-[a-z0-9]+\.(webp|woff2|svg|js|mp3)$/i);
const scripts=files.filter(name=>name.endsWith('.js')).map(name=>read('static/'+name).toString()).join('\n');
for(const [,path] of (html+'\n'+scripts).matchAll(/\.\/(?:static\/)?([\w-]+\.(?:js|mp3|svg|webp|woff2))\b/g)){
  assert(files.includes(path),'Missing asset '+path);
}
const voices=JSON.parse(read('../../assets/voices.json'));
const clips=Object.values(voices);
for(const clip of clips){
  const body=Buffer.from(clip.mp3,'base64');
  const name='voice-'+createHash('sha256').update(body).digest('hex').slice(0,16)+'.mp3';
  assert(scripts.includes(name),'Missing clip reference '+name);
  assert(read('static/'+name).equals(body));
}
console.log('Verified '+files.length+' static assets including '+clips.length+' narration clips.');
