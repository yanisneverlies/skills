const SITE = 'https://skills.yanisneverlies.com';

const esc = (text) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function layout({ title, description, path, body }) {
  const url = path === undefined ? '' : `
  <link rel="canonical" href="${SITE}/${path}" />
  <meta property="og:url" content="${SITE}/${path}" />`;
  return `<!doctype html>
<html lang="en">

<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="theme-color" content="#fbfaf9" media="(prefers-color-scheme: light)" />
  <meta name="theme-color" content="#111111" media="(prefers-color-scheme: dark)" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />${url}
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="preload" href="/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="stylesheet" href="/styles.css" />
</head>

<body>
  <main>
${body}
  </main>
</body>

</html>
`;
}

// Same name on the row and on the page's heading, so the browser can move one into the other.
const morph = (name) => `style="view-transition-name: skill-${name}"`;

const row = ({ name, line }) => `      <li>
        <a class="skill" href="/${name}">
          <span class="skill-name" ${morph(name)}>${name}</span>
          <span class="skill-line">${esc(line)}</span>
        </a>
      </li>`;

export function homePage(skills) {
  const list = skills.length
    ? `    <ul class="skills">\n${skills.map(row).join('\n')}\n    </ul>`
    : '    <p class="empty">Still sealed. The first one isn’t out yet.</p>';
  return layout({
    title: 'Skills – Yanis',
    description: 'The agent skills Yanis uses.',
    path: '',
    body: `    <a class="back" href="https://yanisneverlies.com">Yanis</a>
    <h1>Skills</h1>
    <p class="lede">The ones I give my AI agents. Each is a set of instructions for doing one kind of job.</p>
${list}`,
  });
}

export function skillPage({ name, line }, html, source) {
  return layout({
    title: `${name} – Skills – Yanis`,
    description: line,
    path: name,
    body: `    <a class="back" href="/">Skills</a>
    <h1 ${morph(name)}>${name}</h1>
    <p class="lede">${esc(line)}</p>
    <p class="source"><a href="${source}">Source on GitHub</a></p>
    <article>
${html}    </article>`,
  });
}

export function notFoundPage() {
  return layout({
    title: 'Not found – Skills – Yanis',
    description: 'There is no skill at this address.',
    body: `    <a class="back" href="/">Skills</a>
    <h1>No such skill</h1>
    <p class="lede">Nothing lives at this address.</p>`,
  });
}
