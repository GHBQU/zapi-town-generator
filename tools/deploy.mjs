// Publish only built Pages files. Never check out or force-push a branch.
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('../', import.meta.url));
const git = (args, input) => execFileSync('git', args, {
  cwd, input, encoding: 'utf8', stdio: ['pipe', 'pipe', 'inherit'],
}).trim();

if (git(['status', '--porcelain'])) throw new Error('请先提交源码更改，再发布网页。');
const source = git(['rev-parse', '--short', 'HEAD']);
const ref = 'refs/heads/gh-pages';
const exists = git(['ls-remote', '--heads', 'origin', ref]);
let parent;
if (exists) {
  git(['fetch', '--no-tags', 'origin', ref]);
  parent = git(['rev-parse', 'FETCH_HEAD']);
  const files = git(['ls-tree', '--name-only', parent]).split('\n');
  if (files.some(name => !['index.html', '.nojekyll', 'static'].includes(name))) {
    throw new Error('gh-pages 分支包含其他文件，已停止发布以保留现有内容。');
  }
}
// Assemble a tree from a fresh build without modifying the source index.
const files = readdirSync(new URL('../dist/pages/static/', import.meta.url), {withFileTypes:true})
  .filter(item => item.isFile() && /^[a-z0-9_-]+-[a-z0-9]+\.(webp|woff2|svg|js|mp3)$/i.test(item.name))
  .map(item => item.name).sort();
const paths = ['.nojekyll', 'index.html', ...files.map(name=>'static/'+name)];
const hashes = git(['hash-object','-w','--no-filters','--stdin-paths'],
  paths.map(name=>'dist/pages/'+name+'\n').join('')).split('\n');
if (hashes.length!==paths.length) throw new Error('网页文件未完整写入 Git。');
const blob = (hash,name) => '100644 blob '+hash+'\t'+name+'\n';
const assets = git(['mktree'], files.map((name,i)=>blob(hashes[i+2],name)).join(''));
const tree = git(['mktree'], blob(hashes[0],'.nojekyll')+blob(hashes[1],'index.html')+
  '040000 tree '+assets+'\tstatic\n');
if (parent && git(['rev-parse', parent + '^{tree}']) === tree) {
  console.log('网页内容没有变化。');
} else {
  const next = git(['commit-tree', tree, ...(parent ? ['-p', parent] : []), '-m', 'Publish website from ' + source]);
  git(['push', 'origin', next + ':' + ref]);
  console.log('已推送网页到 gh-pages，源码版本 ' + source);
}
