import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

// Refresh only the explicitly approved inventory. New repositories must be
// deliberately added to data/repositories.json before they can be published.
const path = 'data/repositories.json';
const approved = JSON.parse(readFileSync(path, 'utf8'));
const keys = approved.repositories.map(repo => repo.id || repo.name);
if (new Set(keys).size !== keys.length) throw new Error('Duplicate approved repository');
const repositories = approved.repositories.map(entry => {
  if (entry.private === true) {
    if (!/^[a-z0-9-]+$/.test(entry.id || '')) throw new Error('Missing private project ID');
    return { id: entry.id, private: true, language: entry.language };
  }
  const { name } = entry;
  if (entry.private !== false || !name) throw new Error('Missing public repository name or visibility');
  const repo = JSON.parse(execFileSync('gh', ['api', `repos/${name}`], { encoding: 'utf8' }));
  if (repo.full_name !== name) throw new Error(`Repository identity changed: ${name}`);
  if (repo.private !== false) throw new Error('Repository visibility changed. Review the public inventory before refreshing.');
  return { name, private: repo.private, language: repo.language, url: repo.html_url };
});
// Write only after every approved repository was fetched successfully.
writeFileSync(path, JSON.stringify({ captured: new Date().toISOString().slice(0, 10), repositories }, null, 2) + '\n');
console.log(`Updated ${repositories.filter(repo => !repo.private).length} approved public repositories.`);
