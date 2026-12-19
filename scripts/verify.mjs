import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { resolve, dirname } from 'node:path';
import { projects, projectKey } from '../data/projects.mjs';
const root = process.cwd();
const manifest = JSON.parse(readFileSync('data/archive-manifest.json', 'utf8'));
const snapshot = JSON.parse(readFileSync('data/repositories.json', 'utf8'));
const originalTree = execFileSync('git', ['ls-tree', '-rz', '--name-only', manifest.baseCommit], {encoding:'utf8'}).split('\0').filter(Boolean);
assert.deepEqual(manifest.originalFiles, originalTree, 'Archive inventory must match the actual original Git tree');
assert.equal(manifest.originalFileCount, 57);
let unchanged = 0;
const replacements = {
  'RepCounter/settings.html': [['https://matooo3.github.io/', '../index.html']],
  'connect/manifest.json': [['"scope": "/"', '"scope": "./"'], ['"start_url": "/connect/index.html"', '"start_url": "./index.html"'], ['"src": "/connect/img/icons/connect.png"', '"src": "./img/icons/connect.png"']],
  'serviceworker.js': [["    window.addEventListener('load', function() {", "    const workerUrl = new URL('./archive-worker.js', document.currentScript.src);\n    window.addEventListener('load', function() {"], ["navigator.serviceWorker.register('/service-worker.js')", "navigator.serviceWorker.register(workerUrl, { scope: new URL('./', workerUrl).pathname })"]]
};
// Pin the reviewed versions of the security fixes just as strictly as the
// original files. The manifest alone cannot exempt another file from checks.
const securedFiles = {
  'index.html': 'bb03316e2125dbd42667edbd9d4cfb34109bf8588879ac41bd6875009b636521',
  'RepCounter/readme.md': 'f2917c37c84c747b72294005d6be82335f9a93d35849483f28b72d88f3ca15dd',
  'RepCounter/scripts/storage.js': '4a06b4d3b1e6e1bdd076fef7ae1a0a26a5da8ff1e5ac3a830e3d56f4258c8964',
  'RepCounter/scripts/script.js': 'd6fc4c0a1f2f6535313ea5274d86ea69d37befd7a750c4777fd0dd7f3ee29662',
  'card-manager/index.html': '76cc38b5ca172426583442cd31ac14db0deeb289f602a65784356971d1ab87c5',
  'card-manager/script.js': '07697a2d0054720dadcdbd2e9597cd2d0c6e4b7d6c30e19869688c651e81bd05',
  'landingPage.html': 'bc806fa49d1272640b059dcfa9e62e5a26ae0dd604b34c1f1a9db58908b8253c'
};
// Compare the historical pages against their original bytes plus only these
// head tags. Hash the original event handlers, never edited working-tree code.
function withArchiveMetadata(path, original) {
  const isConnect = path === 'connect/index.html';
  const rules = ["default-src 'none'", "base-uri 'none'", "form-action 'none'", "img-src 'self'"];
  rules.push(isConnect ? "style-src 'self' https://fonts.googleapis.com" : "style-src 'self'");
  if (original.includes('<script ')) rules.push("script-src 'self'");
  if (original.includes('<source ')) rules.push("media-src 'self'");
  if (original.includes('serviceworker.js')) rules.push("worker-src 'self'");
  if (isConnect) rules.push("manifest-src 'self'", 'font-src https://fonts.gstatic.com');
  const handlers = [...original.matchAll(/\son(?:click|load)="([^"]+)"/g)];
  if (handlers.length) {
    const hashes = handlers.map(([, code]) => "'sha256-" + createHash('sha256').update(code).digest('base64') + "'");
    rules.push("script-src-attr 'unsafe-hashes' " + hashes.join(' '));
  }
  const charset = '    <meta charset="UTF-8">';
  const newline = original.includes('\r\n') ? '\r\n' : '\n';
  return original.replace(charset, [
    charset,
    '    <meta name="robots" content="noindex, nofollow">',
    '    <meta name="referrer" content="no-referrer">',
    '    <meta http-equiv="Content-Security-Policy" content="' + rules.join('; ') + '">'
  ].join(newline));
}

assert.deepEqual(manifest.allowedChanges, originalTree.filter(path =>
  path.endsWith('.html') || Object.hasOwn(replacements, path) || Object.hasOwn(securedFiles, path)));
for (const path of originalTree) {
  assert.ok(existsSync(`archiv/${path}`), `Missing archived file: ${path}`);
  const original = execFileSync('git', ['show', `${manifest.baseCommit}:${path}`], {maxBuffer:100*1024*1024});
  const archived = readFileSync(`archiv/${path}`);
  if (Object.hasOwn(securedFiles, path)) {
    assert.equal(createHash('sha256').update(archived).digest('hex'), securedFiles[path], `Unexpected changes to secured archive file: ${path}`);
  } else if (!manifest.allowedChanges.includes(path)) {
    assert.ok(original.equals(archived), `Original content changed: ${path}`); unchanged++;
  } else {
    let expected = original.toString('utf8');
    for (const [from, to] of replacements[path] || []) { assert.ok(expected.includes(from)); expected = expected.replace(from, to); }
    if (path.endsWith('.html')) expected = withArchiveMetadata(path, expected);
    assert.equal(archived.toString('utf8'), expected, `Unexpected archive edit: ${path}`);
  }
}
const listedRepos = projects.filter(project => project.repo || project.private).map(projectKey);
assert.equal(new Set(projects.map(p => p.name)).size, projects.length);
assert.equal(new Set(listedRepos).size, listedRepos.length);
assert.deepEqual(snapshot.repositories.map(repo => repo.id || repo.name).sort(), listedRepos.sort(), 'Only explicitly listed projects may be published');
for (const repo of snapshot.repositories) {
  if (repo.private) {
    assert.deepEqual(Object.keys(repo).sort(), ['id', 'language', 'private']);
    assert.match(repo.id, /^[a-z0-9-]+$/);
  } else {
    assert.equal(repo.url, `https://github.com/${repo.name}`);
  }
}

function filesIn(dir) { return readdirSync(dir).flatMap(name => { const path = `${dir}/${name}`; return name.startsWith('.') || ['node_modules','artifacts'].includes(name) ? [] : statSync(path).isDirectory() ? filesIn(path) : [path]; }); }
const files = filesIn('.');
const projectPages = new Set(['./index.html', './de/index.html', './projects/index.html', './de/projects/index.html']);
const approvedTargets = new Set([
  ...snapshot.repositories.filter(repo => !repo.private).map(repo => repo.url),
  'https://my-life-graph-mu.vercel.app', 'https://kozlowskixy.itch.io/aquadefender'
]);
const apkFiles = new Map([['RepCounter', 'RepCounter.apk'], ['Gem Calculator', 'GemCalculator.apk']]);
const checksums = readFileSync('downloads/SHA256SUMS.txt', 'utf8').trim().split(/\r?\n/);
assert.equal(checksums.length, apkFiles.size);
for (const [title, name] of apkFiles) {
  const project = projects.find(p => p.name === title);
  assert.equal(project?.download, 'downloads/' + name);
  const apk = readFileSync(project.download);
  assert.equal(apk.readUInt32LE(0), 0x04034b50, `Invalid APK file: ${name}`);
  const digest = createHash('sha256').update(apk).digest('hex');
  assert.ok(checksums.includes(digest + '  ' + name), `APK checksum mismatch: ${name}`);
}
let checkedLinks = 0;
const ignoredOldFragments = [];
for (const file of files.filter(path => path.endsWith('.html'))) {
  const text = readFileSync(file, 'utf8');
  if (projectPages.has(file) || file === './archiv/index.html') {
    for (const filename of apkFiles.values()) {
      assert.ok(text.includes('/' + filename + '" download="' + filename + '"'), `Missing ${filename} in ${file}`);
    }
  }
  if (projectPages.has(file)) {
    assert.ok(!text.includes('noindex'), `Portfolio indexing disabled in ${file}`);
    for (const project of projects.filter(p => p.private)) {
      assert.ok(!project.repo && text.includes(`id="project-${project.id}"`), `Missing public ID for ${project.name}`);
    }
    for (const [, actions] of text.matchAll(/<div class="project-actions">([\s\S]*?)<\/div>/g)) {
      for (const [, link] of actions.matchAll(/href="(https:[^"]+)"/g)) {
        assert.ok(approvedTargets.has(link), `Unreviewed project destination in ${file}`);
        if (actions.includes('class="private-code"')) assert.notEqual(new URL(link).hostname, 'github.com');
      }
    }
  }
  assert.doesNotMatch(text, /<script\b[^>]*\bsrc\s*=\s*["']?\s*(?:[a-z]+:|\/\/)/i, `Third-party script in ${file}`);
  for (const [anchor] of text.matchAll(/<a\b[^>]*\btarget=["']_blank["'][^>]*>/gi)) {
    assert.match(anchor, /rel="noopener noreferrer"/, `Unprotected new tab in ${file}`);
  }
  if (file.startsWith('./archiv/')) {
    assert.ok(text.includes('<meta name="robots" content="noindex, nofollow">'), `Missing archive noindex in ${file}`);
    assert.ok(text.includes('<meta name="referrer" content="no-referrer">'));
    assert.ok(text.includes('http-equiv="Content-Security-Policy"'));
  }
  if (!file.startsWith('./archiv/') || file === './archiv/card-manager/index.html') {
    const policy = text.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
    assert.ok(policy && policy.index < text.indexOf('<script'), `Missing early CSP in ${file}`);
    assert.match(policy[1], /script-src 'self';/);
    assert.match(policy[1], /base-uri 'none'/);
    assert.match(policy[1], /form-action 'none'/);
    assert.match(text, /<meta name="referrer" content="no-referrer">/);
    assert.doesNotMatch(text, /\son\w+=["']|<script(?![^>]*\bsrc=)/i, `Inline script in ${file}`);
  }
  for (const match of text.matchAll(/\b(?:href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)) {
    const link = (match[1] ?? match[2] ?? match[3]).replaceAll('&amp;', '&').trim();
    if (!link || /^(?:https:\/\/|mailto:|tel:)/i.test(link)) continue;
    assert.doesNotMatch(link, /^\s*(?:[a-z][a-z0-9+.-]*:|\/\/)/i, `Unexpected URL scheme in ${file}`);
    const url = new URL(link, `https://portfolio.test/${file.replace(/^\.\//, '')}`);
    let target = resolve(root, '.' + decodeURIComponent(url.pathname));
    if (existsSync(target) && statSync(target).isDirectory()) target += '/index.html';
    assert.ok(existsSync(target), `${file} has missing target: ${link}`); checkedLinks++;
    if (url.hash && target.endsWith('.html')) {
      const fragment = decodeURIComponent(url.hash.slice(1));
      if (!fragment) continue;
      const targetText = readFileSync(target, 'utf8');
      const found = [...targetText.matchAll(/\bid=["']([^"']*)["']/g)].some(match => match[1] === fragment);
      if (!found && file.startsWith('./archiv/')) ignoredOldFragments.push(`${file}: ${link}`);
      else assert.ok(found, `${file} has broken section link: ${link}`);
    }
  }
}
const html = readFileSync('index.html','utf8');
const styles = readFileSync('styles.css','utf8');
for (const match of (html + styles).matchAll(/url\(['"]?([^)'"\s]+)['"]?\)/g)) assert.ok(existsSync(match[1]), `Missing CSS asset: ${match[1]}`);
for (const redirect of manifest.redirects) {
  const text = readFileSync(redirect.from,'utf8');
  assert.ok(text.includes('id="archive-target"'));
  assert.ok(!text.includes('http-equiv="refresh"'), 'Use redirect script to retain query and hash');
}
assert.equal((html.match(/<h1\b/g) || []).length, 1);
assert.ok(existsSync('.nojekyll'));
assert.ok(!existsSync('CNAME'));
for (const file of ['archiv/index.html', 'archiv/connect/index.html']) {
  const page = readFileSync(file, 'utf8');
  const script = page.match(/<script src="([^"]*serviceworker\.js)"/);
  assert.ok(script && resolve(dirname(file), script[1]) === resolve('archiv/serviceworker.js'));
}
assert.ok(readFileSync('archiv/serviceworker.js','utf8').includes("new URL('./archive-worker.js', document.currentScript.src)"));
assert.ok(!readFileSync('archiv/archive-worker.js','utf8').includes("addEventListener('fetch'"));
console.log(`PASS: ${originalTree.length} archive files, ${unchanged} byte-identical. Metadata, repairs and security edits verified.`);
console.log(`PASS: ${listedRepos.length} approved repository projects, ${projects.length - listedRepos.length} original site projects.`);
console.log(`PASS: ${checkedLinks} local HTML links/assets, CSS assets, ${manifest.redirects.length} bookmark redirects and static hosting configuration.`);
if (ignoredOldFragments.length) console.log('Pre-existing archive fragment placeholders retained:', ignoredOldFragments.join(', '));

// Language pages must keep the same approved projects and stable deep links.
const germanHtml = readFileSync('de/index.html', 'utf8');
assert.match(html, /<html lang="en"[^>]*>/);
assert.match(germanHtml, /<html lang="de"[^>]*>/);
const projectIds = page => [...page.matchAll(/class="project-row" id="([^"]+)"/g)].map(match => match[1]);
assert.equal(projectIds(html).length, projects.length);
assert.deepEqual(projectIds(germanHtml), projectIds(html));
assert.match(html, /hreflang="de" href="https:\/\/matooo3\.github\.io\/de\/"/);
assert.match(germanHtml, /rel="canonical" href="https:\/\/matooo3\.github\.io\/de\/"/);
for (const page of [html, germanHtml]) {
  assert.match(page, /<html[^>]*data-theme="dark"/);
  assert.ok(!page.includes('class="course-repos"'));
  assert.match(page, /class="language-switcher"/);
  assert.match(page, /Agentic Engineering/);
}
console.log('PASS: English default, German page, matching project links and language metadata.');
