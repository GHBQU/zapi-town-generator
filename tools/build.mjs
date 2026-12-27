import { build } from 'esbuild';
import { readFile,writeFile,mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import {watch} from 'node:fs';
const root=fileURLToPath(new URL('../',import.meta.url));
process.chdir(root);
const text=p=>readFile(p,'utf8');
const data=async(p,type)=>'data:'+type+';base64,'+await readFile('assets/'+p,'base64');
async function compile(){
  const legal=['THIRD_PARTY.md','engine/LICENSE','licenses/Three-LICENSE.txt','licenses/Mediabunny-LICENSE.txt','licenses/AAC-LICENSE.txt','licenses/ffmpeg/COPYING.LGPLv2.1','licenses/ffmpeg/LICENSE.md','licenses/Noto-LICENSE.txt','licenses/MeloTTS-LICENSE.txt'];
  const copyright=(await Promise.all(legal.map(async p=>p+'\n\n'+await text(p)))).join('\n\n------------\n\n');
  if(process.argv.includes('--pages')){
    const {buildPages}=await import('./pages.mjs');
    return buildPages(copyright);
  }
  const compiled=await build({entryPoints:['src/app.js'],outfile:'studio.js',bundle:true,format:'iife',platform:'browser',target:['es2022'],write:false,minify:true,charset:'utf8',define:{LICENSE_TEXT:JSON.stringify(copyright)},legalComments:'inline'});
  const code=compiled.outputFiles[0].text.replaceAll(/<\/script/gi,'<\\/script');
  const css=(await text('src/style.css')).replace('__FONT__',await data('town.woff2','font/woff2'));
  const page=(await text('src/page.html')).replaceAll('__MUG__',await data('mug.svg','image/svg+xml')).replace('__LAND__',await data('landscape.svg','image/svg+xml')).replace('__STYLE__',()=>css).replace('__CODE__',()=>code);
  await mkdir('dist',{recursive:true});await writeFile('dist/index.html',page);
  console.log('Built dist/index.html ('+(Buffer.byteLength(page)/1048576).toFixed(2)+' MB)');
}
await compile();
if(process.argv.includes('--watch')){
  let timer;
  for(const p of ['src','assets'])watch(p,()=>{clearTimeout(timer);timer=setTimeout(()=>compile().catch(console.error),136)});
  await import('./serve.mjs');
}
