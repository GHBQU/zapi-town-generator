// Publish only the self-contained page. Never check out or force-push a branch.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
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
  if (files.some(name => !['index.html', '.nojekyll'].includes(name))) {
    throw new Error('gh-pages 分支包含其他文件，已停止发布以保留现有内容。');
  }
}
const blob = contents => git(['hash-object', '-w', '--stdin'], contents);
const page = readFileSync(new URL('../dist/index.html', import.meta.url));
const tree = git(['mktree'], [
  '100644 blob ' + blob('') + '\t.nojekyll',
  '100644 blob ' + blob(page) + '\tindex.html',
  '',
].join('\n'));
if (parent && git(['rev-parse', parent + '^{tree}']) === tree) {
  console.log('网页内容没有变化。');
} else {
  const next = git(['commit-tree', tree, ...(parent ? ['-p', parent] : []), '-m', 'Publish website from ' + source]);
  git(['push', 'origin', next + ':' + ref]);
  console.log('已推送网页到 gh-pages，源码版本 ' + source);
}
