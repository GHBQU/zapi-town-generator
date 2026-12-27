// GitHub Pages uses small cacheable assets. The download stays one offline HTML.
import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {readFile,writeFile,mkdir,rm} from 'node:fs/promises';
import {basename} from 'node:path';
import {firstStory,plan} from '../src/story.js';
import {renderRows} from '../src/rows.js';
import {icon} from '../src/icons.js';

const root='dist/pages';
const text=path=>readFile(path,'utf8');
const json=async path=>JSON.parse(await text(path));
async function asset(prefix,extension,data){
  const id=createHash('sha256').update(data).digest('hex').slice(0,16);
  const file='static/'+prefix+'-'+id+'.'+extension;
  await writeFile(root+'/'+file,data);
  return './'+file;
}

export async function buildPages(licenses){
  await rm(root,{recursive:true,force:true});
  await mkdir(root+'/static',{recursive:true});
  const [voices,art]=await Promise.all([json('assets/voices.json'),json('assets/art.json')]);
  await Promise.all(Object.values(voices).map(async clip=>{
    clip.url=await asset('voice','mp3',Buffer.from(clip.mp3,'base64'));
    delete clip.mp3;
  }));
  await Promise.all(Object.keys(art).map(async key=>{
    art[key]=await asset(key,'webp',Buffer.from(art[key].split(',')[1],'base64'));
  }));
  const font=await asset('town','woff2',await readFile('assets/town.woff2'));
  const poster=await asset('intro','webp',await readFile('assets/intro.webp'));
  const mug=await asset('mug','svg',await readFile('assets/mug.svg'));
  const landscape=await asset('land','svg',await readFile('assets/landscape.svg'));

  const {metafile}=await build({
    entryPoints:['src/app.js'],outdir:root+'/static',entryNames:'[name]-[hash]',
    bundle:true,format:'esm',splitting:true,platform:'browser',target:['es2022'],
    minify:true,charset:'utf8',metafile:true,legalComments:'inline',
    define:{LICENSE_TEXT:JSON.stringify(licenses)},
    plugins:[{name:'static-media',setup(builder){
      builder.onLoad({filter:/[\\/]assets[\\/](voices|art)\.json$/},({path})=>({
        contents:JSON.stringify(basename(path)==='art.json'?art:voices),loader:'json'
      }));
    }}]
  });
  const entry=Object.keys(metafile.outputs).find(name=>metafile.outputs[name].entryPoint==='src/app.js');
  const app='./static/'+basename(entry);
  const css=(await text('src/style.css')).replace('__FONT__',font)+'\n'+
    (await text('src/loading.css')).replace('__POSTER__',poster);
  const meta=[
    '<link rel="modulepreload" href="'+app+'">',
    '<link rel="preload" as="image" href="'+poster+'" fetchpriority="high">',
    '<link rel="preload" as="font" href="'+font+'" type="font/woff2" crossorigin>',
    '<meta property="og:title" content="扎啤小镇生成器">',
    '<meta property="og:description" content="随机搭配 1,440 个小镇故事，配上自己的声音，下载 3D 竖屏动画。">',
    '<meta property="og:image" content="https://raw.githubusercontent.com/GHBQU/zapi-town-generator/main/preview/studio.png">',
  ].join('\n ');
  // Render the initial controls and cover while Three.js loads. Controls are
  // activated only after the first 3D frame is ready.
  const launch=('<script type="module">import("'+app+'").catch(()=>{'+
    'document.getElementById("app").inert=false;'+
    'const loader=document.getElementById("loading");loader.classList.remove("boot");'+
    'loader.innerHTML=\'<strong>动画资源未能载入</strong><button class="button primary">重新加载</button>\';'+
    'loader.querySelector("button").onclick=()=>location.reload();'+
    '});</script>');
  const seconds=Math.floor(plan(firstStory,{},voices).seconds);
  const html=(await text('src/page.html'))
    .replaceAll('__MUG__',mug).replace('__LAND__',landscape)
    .replace('<style>__STYLE__</style>',()=>meta+'\n <style>'+css+'</style>')
    .replace('<div id="app">','<div id="app" inert>')
    .replace('<div id="slots"></div>',()=>'<div id="slots">'+renderRows(firstStory,[],art)+'</div>')
    .replace('<span id="duration">00:00','<span id="duration">00:'+String(seconds).padStart(2,'0'))
    .replace(/<div id="loading">.*?<\/div>/,'<div id="loading" class="boot"><span>正在载入动画</span></div>')
    .replace(/<i data-i="(\w+)"(?: data-size="(\d+)")?><\/i>/g,(_,key,size)=>icon(key,Number(size||22)))
    .replace('<script>__CODE__</script>',()=>launch);
  if(/__(CODE|STYLE|FONT|MUG|LAND|POSTER)__/.test(html))throw new Error('Incomplete Pages template');
  await writeFile(root+'/index.html',html);
  await writeFile(root+'/.nojekyll','');
  console.log('Built '+root+'/index.html ('+Buffer.byteLength(html)+' bytes)');
}
