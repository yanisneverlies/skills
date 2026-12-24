# skills

The agent skills I use, public so anyone can come and look. I'm not taking contributions.

A skill is a folder with a `SKILL.md` file that tells an AI coding agent how to do one kind of job.

| Skill | What it does | Status |
| --- | --- | --- |
| dissection | Takes a website or animation apart into smaller pieces to work out the recipe behind it. | Not uploaded yet |
| motion-depth | A checklist for web animations that should feel physical: windup, impact, depth, falloff. It also has the agent record the motion frame by frame and look at it before calling it done. | Not uploaded yet |

## The site

[skills.yanisneverlies.com](https://skills.yanisneverlies.com) is built from this repo. Each `skills/<name>/SKILL.md` becomes a row on the home page and a page at `/<name>`. The folder name and the `name` in the front matter have to match, and renaming both changes the address.

The site shows the skill's `description`, or a shorter line written for people if there is one:

```yaml
---
name: my-skill
description: When an agent should load this skill.
metadata:
  tagline: What it does, in one line.
---
```

`npm install && npm run build` writes the site to `dist/`, and `npm test` checks the build. The page templates and styles are in `site/`.
