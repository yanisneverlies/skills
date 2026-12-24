import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { build } from '../build.mjs';

// Kept here rather than as SKILL.md files, so nothing in the repo looks like a real skill.
const GOOD = `---
name: test-skill
description: Use when checking that the site can build a page from a skill, before a real one exists.
metadata:
  tagline: Exists only in the tests. <b>Not</b> bold.
---
# Test skill

Text with \`code\`, **bold** and [a reference](references/more.md).

## Steps

1. First step.
2. Second step, with [an outside link](https://example.com).

\`\`\`sh
echo "a long line that has to scroll inside its own box instead of pushing the page wider than the phone it is on"
\`\`\`

| Before | After | Why |
| --- | --- | --- |
| \`transition: all\` | \`transition: transform\` | Names the property |
`;

const MISMATCH = `---
name: two
description: The name doesn't match the folder.
---
`;

// Builds the site from { folder: 'SKILL.md text' }.
async function built(t, skills) {
  const dir = await mkdtemp(join(tmpdir(), 'skills-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const skillsDir = join(dir, 'skills');
  const out = join(dir, 'dist');
  for (const [name, text] of Object.entries(skills)) {
    await mkdir(join(skillsDir, name), { recursive: true });
    await writeFile(join(skillsDir, name, 'SKILL.md'), text);
  }
  await build({ skillsDir, out });
  return { out, page: (file) => readFile(join(out, file), 'utf8') };
}

test('with no skills, the home page says so', async (t) => {
  const { page } = await built(t, {});
  const home = await page('index.html');
  assert.match(home, /class="empty"/);
  assert.doesNotMatch(home, /class="skills"/);
});

test('a skill gets a row and its own page', async (t) => {
  const { out, page } = await built(t, { 'test-skill': GOOD });
  const home = await page('index.html');
  assert.match(home, /href="\/test-skill"/);
  assert.match(home, /&#60;b&#62;Not/);
  assert.doesNotMatch(home, /class="empty"/);

  const skill = await page('test-skill.html');
  assert.match(skill, /<h2>Steps<\/h2>/);
  assert.equal(skill.match(/<h1/g).length, 1);
  assert.match(skill, /skills\/blob\/main\/skills\/test-skill\/references\/more\.md/);
  assert.match(skill, /href="https:\/\/example\.com"/);
  assert.ok(!existsSync(join(out, 'pages.mjs')));
});

test('a name that differs from its folder stops the build', async (t) => {
  await assert.rejects(built(t, { one: MISMATCH }), /name is "two", but the folder is "one"/);
});
