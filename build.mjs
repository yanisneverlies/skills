// Builds skills.yanisneverlies.com into dist/.
// Every skills/<name>/SKILL.md becomes a row on the home page and a page at /<name>.

import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from 'marked';
import { parse } from 'yaml';
import { homePage, notFoundPage, skillPage } from './site/pages.mjs';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const RESERVED = new Set(['index', '404', 'fonts']);
const REPO = 'https://github.com/yanisneverlies/skills';

function parseSkill(folder, source) {
  const fail = (why) => { throw new Error(`skills/${folder}/SKILL.md: ${why}`); };

  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(folder)) fail('folder name must be lowercase letters, digits and single hyphens');
  if (RESERVED.has(folder)) fail(`"${folder}" is an address the site already uses`);

  const match = source.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)([\s\S]*)$/);
  if (!match) fail('must start with a front matter block between --- lines');

  const meta = parse(match[1]) ?? {};
  if (meta.name !== folder) fail(`name is "${meta.name}", but the folder is "${folder}"`);
  if (typeof meta.description !== 'string' || !meta.description.trim()) fail('description is missing');

  return {
    name: folder,
    // The description tells an agent when to load the skill. The tagline is for people.
    line: String(meta.metadata?.tagline ?? meta.description).trim(),
    // The page already shows the name as its heading.
    body: match[2].trim().replace(/^# .*(?:\r?\n|$)/, ''),
  };
}

export async function readSkills(dir) {
  if (!existsSync(dir)) return [];
  const folders = (await readdir(dir, { withFileTypes: true })).filter((e) => e.isDirectory());
  const skills = await Promise.all(folders.map(async ({ name }) => {
    const file = join(dir, name, 'SKILL.md');
    if (!existsSync(file)) throw new Error(`skills/${name} has no SKILL.md`);
    return parseSkill(name, await readFile(file, 'utf8'));
  }));
  return skills.sort((a, b) => a.name.localeCompare(b.name));
}

// Links to a skill's own files (references/x.md) have no page here, so they go to GitHub.
function render(skill) {
  const marked = new Marked({
    walkTokens(token) {
      if (token.type !== 'link' && token.type !== 'image') return;
      if (/^([a-z][a-z0-9+.-]*:|\/|#)/i.test(token.href)) return;
      const view = token.type === 'image' ? 'raw' : 'blob';
      token.href = new URL(token.href, `${REPO}/${view}/main/skills/${skill.name}/`).href;
    },
  });
  return marked.parse(skill.body)
    .replaceAll('<table>', '<div class="scroll"><table>')
    .replaceAll('</table>', '</table></div>');
}

export async function build({ skillsDir = join(ROOT, 'skills'), out = join(ROOT, 'dist') } = {}) {
  const skills = await readSkills(skillsDir);
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  await cp(join(ROOT, 'site'), out, { recursive: true, filter: (path) => !path.endsWith('.mjs') });
  await writeFile(join(out, 'index.html'), homePage(skills));
  await writeFile(join(out, '404.html'), notFoundPage());
  for (const skill of skills) {
    const source = `${REPO}/tree/main/skills/${skill.name}`;
    await writeFile(join(out, `${skill.name}.html`), skillPage(skill, render(skill), source));
  }
  return skills;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const skills = await build();
  console.log(`Built ${skills.length} skill page${skills.length === 1 ? '' : 's'}.`);
}
