# Portfolio redesign brief (branch `redesign-3d`)

The overseer session owns this file. Builders read it and do not edit it. If something here is wrong or impossible, stop and report it; do not work around it silently.

## Goal

`/` becomes one portfolio about Gokulkumar M, a full-stack developer: a dark, cinematic page with one real-time 3D scene behind it, hand-picked Showcases (no GitHub repo fetch), and the Playgrounds and games as the stars. Kesav's page at `/kesavamuthu` keeps working exactly as today.

Use the words in `CONTEXT.md` (Showcase, Playground, Intro, Resume). Read `CLAUDE.md` first.

## Rules for every builder

- Touch only the files your task lists as yours. Never touch `src/pages/typing/index.tsx` or `docs/adr/*` (the owner has uncommitted work there), `public/games/*`, or `src/pages/tictaktoe3d/*`.
- Do not commit, push, switch branch, or stash. Do not start a dev server or a browser; the overseer does the visual checks.
- Heavy commands (npm install, `npm run build`, `npx tsc -b`, `npm run lint`) must be run as `~/.claude/tools/gentle-run -- <command>`, started in the background, one at a time. A hook blocks them otherwise. The Mac has 8 GB; do not run two at once.
- React stays on 18. Do not upgrade React, three, Vite or MUI.
- New code uses no MUI and no Tailwind classes: plain CSS files, every selector scoped under `.gk`, colours and sizes from the tokens only. New animation code imports from `motion/react` (the `motion` package), not `framer-motion`.
- Formatting: tabs, single quotes, 120 columns, trailing commas. TypeScript strict; no `any` in new code.
- No emoji in the UI. No invented facts: all copy comes from `content.ts`, and `content.ts` only states what this brief or the repo's code shows.
- No `console.log`, no `alert`.
- Finish by running type check and lint through gentle-run and report the real output, plus the list of files you changed and anything you were unsure about.

## Look and feel

- Mood: deep-space dark, calm, precise. One glowing object, lots of black, thin lines, large type. Not a neon arcade.
- Tokens (define in `tokens.css` under `.gk`):
  - `--gk-bg: oklch(0.13 0.03 270)`, `--gk-bg-raised: oklch(0.18 0.035 270)`, `--gk-line: oklch(1 0 0 / 0.1)`
  - `--gk-text: oklch(0.96 0.01 270)`, `--gk-text-dim: oklch(0.72 0.03 270)`
  - `--gk-violet: oklch(0.66 0.24 292)`, `--gk-cyan: oklch(0.82 0.14 205)`, `--gk-warm: oklch(0.8 0.15 60)` (rare highlight)
  - Fonts: `Outfit` for headings (weights 500 to 800), `Inter` for body (both already loaded in `src/index.css`), `ui-monospace` stack for small uppercase labels.
  - Type scale with `clamp()`: display `clamp(2.75rem, 8vw, 7rem)`, h2 `clamp(2rem, 4.5vw, 3.5rem)`, body `1.0625rem/1.65`.
  - Spacing: section padding `clamp(5rem, 12vh, 9rem)` vertical, content max width `1120px`, side gutter `clamp(1.25rem, 5vw, 3rem)`.
  - Radius `20px` cards, `999px` pills. Motion easing `cubic-bezier(0.22, 1, 0.36, 1)`.
- Each section starts with a small mono label like `01 / WORK` in `--gk-cyan`, then a large heading.
- Text must stay readable over the 3D scene: sections after the Intro sit on a soft dark veil (`--gk-bg` at about 70% with a blur), never raw text over bright geometry.
- Focus outlines visible (2px `--gk-cyan`). All interactive things reachable by keyboard. Contrast at least 4.5:1 for body text.

## Page structure (top to bottom)

1. `Nav` fixed top: logo left; links Work, About, Skills, Contact; a Resume button. Becomes a glass bar after scrolling 40px. On phones: a menu button opening a full-screen list.
2. `Intro` (id `home`), full viewport: label, the name as display type, one-line role, two buttons (See my work, Get in touch), a scroll hint. The 3D core sits right of the text on desktop and behind/above it on phones.
3. `Showcases` (id `work`): 5 tilting cards.
4. `About` (id `about`): short text plus the three jobs as a timeline.
5. `Skills` (id `skills`): grouped skill pills.
6. `Contact` (id `contact`): big line, email button, LinkedIn, GitHub, LeetCode, Resume. Footer line.

## The 3D scene

One `<Canvas>` fixed behind the whole page (`position: fixed; inset: 0; z-index: 0; pointer-events: none`). Pointer and scroll are read from `window`, so the page scrolls normally and anchors work. No drei `ScrollControls`.

- The core: an icosahedron-based blob with slow organic distortion and an iridescent violet-to-cyan surface, inside a thin wireframe shell that rotates the other way, with two or three thin tilted orbit rings.
- Around it: a particle field (depth, slight drift, a few brighter points).
- Pointer: camera parallax (small, damped) and the core leans toward the pointer.
- Scroll (progress 0 to 1 from `lib/scroll.ts`): Intro has the core large on the right; through Work it drifts left, shrinks and dims so cards read clearly; through About and Skills the camera glides through the particle field; at Contact the core returns, centred and low, brighter.
- Bloom on `high` quality only.
- Everything animated in `useFrame` with damping; no React state updates per frame. Pause rendering when the tab is hidden (`frameloop` control).

Quality tiers from `lib/quality.ts` (`useQuality()` returns `'high' | 'low' | 'static'`):
- `static`: `prefers-reduced-motion: reduce` or WebGL unavailable. No Canvas at all; a CSS gradient backdrop (`.gk-backdrop`) instead.
- `low`: coarse pointer, or viewport under 768px, or `navigator.hardwareConcurrency <= 4`. dpr 1, about a third of the particles, no post-processing.
- `high`: dpr up to 1.75, bloom.

## File layout and ownership

```
src/pages/portfolio/
  index.tsx            shell: composes everything            (foundation)
  tokens.css           tokens + base styles under .gk         (foundation)
  content.ts           all copy and data, typed               (foundation)
  lib/scroll.ts        scroll store                           (foundation)
  lib/quality.ts       useQuality()                           (foundation)
  lib/useReveal.ts     reveal-on-view hook                    (foundation)
  scene/Scene.tsx      default export, the Canvas             (task 3a)
  scene/*              scene parts                            (task 3a)
  sections/Intro.tsx + intro.css                              (task 3a)
  sections/Showcases.tsx + showcases.css                      (task 3b)
  components/TiltCard.tsx, components/showcaseArt/*           (task 3b)
  sections/Nav.tsx + nav.css                                  (task 3c)
  sections/About.tsx + about.css                              (task 3c)
  sections/Skills.tsx + skills.css                            (task 3c)
  sections/Contact.tsx + contact.css                          (task 3c)
```

The foundation creates every file above, with working but plain stubs for the task 3 files, so the three parallel tasks only replace their own files and never edit the shell.

### Contracts

- `lib/scroll.ts`: `export const scrollState = { progress: 0, y: 0, vh: 0 }` (plain mutable object, updated by one passive scroll/resize listener that `index.tsx` installs via `useScrollSync()`), plus `sectionProgress(id: string): number` giving 0 to 1 for how far the viewport centre has passed through that section.
- `lib/useReveal.ts`: `useReveal<T extends HTMLElement>()` returns a ref; adds class `is-in` once when 15% visible. `tokens.css` defines `.gk-reveal` (starts 24px down and transparent, transitions in) and respects reduced motion.
- `Scene.tsx`: `export default function Scene({ quality }: { quality: 'high' | 'low' })`. The shell loads it with `React.lazy` inside `Suspense` and does not render it for `static`.
- Section components take no props and read from `content.ts`.
- The shell opens the existing `ResumeModal` (`src/components/resumeModal`) and `VideoBGEffectModal` through `React.lazy`, and exposes `openResume()` / `openVideoEffect()` through a small context `PortfolioActions` exported from `index.tsx`'s sibling `lib/actions.ts` (foundation owns it).

## Content (the only facts allowed)

- Name: Gokulkumar M. Role: Full-Stack Developer. Based in Bengaluru, India.
- One-liner: builds fast, interactive web apps with React and TypeScript; currently working on the chat interface of an AI video generation platform.
- Email `gokulkumar2908@gmail.com`; LinkedIn `https://www.linkedin.com/in/gokulkumar-m/`; GitHub `https://github.com/gokul2908`; LeetCode `https://leetcode.com/u/gokulkumar`; Resume `/assets/pdf/Resume_Gokulkumar.pdf`. No phone number anywhere in the site code.
- Jobs:
  - Meetup Systems, React developer (consulting), Mar 2025 to present: chat-based interface for an AI video generation platform with JSON-schema-validated data flow; front-end for real-time voice customisation and video preview; a chatbot answering property questions from vector embeddings of webpage data.
  - Wow Media Pvt Ltd, React Developer, Oct 2022 to Mar 2025: admin panels and dashboards in React and Angular; video-based Q&A platforms; in-browser video recording with face detection, crop, trim and background effects (MediaRecorder, MediaPipe); performance work on FCP, LCP and Speed Index; GitHub CI/CD.
  - Zilogic Systems, Software Engineer, Nov 2021 to Oct 2022: mobile apps in React Native and Kivy syncing with Bluetooth devices; a pill-tracker app; a welding-machine monitor over WebSocket and JSON-RPC; test automation with Python and Robot Framework.
- Skills, grouped: Front end (JavaScript, TypeScript, React, Next.js, Angular, Three.js); Back end (Node.js, Express, MySQL, Python); Media and real-time (MediaPipe, WebRTC, MediaRecorder); Tooling (Git, GitHub Actions CI/CD).
- Showcases, in this order. Write each one's two-sentence description and tech list from the code itself (read the source; do not guess features):
  1. Typing Trainer, Playground, `/typing` (router link). Source `src/pages/typing/index.tsx`, `CONTEXT.md`.
  2. 3D Tic-Tac-Toe, Playground, `/tictactoe`. Source `src/pages/tictaktoe3d/index.tsx`.
  3. Neon Drift, game, `/games/neon-drift.html` (plain `<a>`, static page).
  4. Orb Rush, game, `/games/orb-rush.html` (plain `<a>`).
  5. Video Background Effect, tool, opens `VideoBGEffectModal`. Source `src/components/videobgeffectmodal/`.

## Routing after the foundation

- `/` → new portfolio. `/gokul` → redirect to `/` (the Resume PDF links there).
- `/typing`, `/tictactoe` unchanged.
- `/:name` → old `Homepage`, but only for names in `user_details.ts` other than `gokul`; any unknown name redirects to `/`.
- Delete `src/pages/users/` (replaced). In `user_details.ts` remove `contactNo` from Gokul's record and any code that only served it. Update the Routing part of `CLAUDE.md`.
- The old global light `body` background in `src/index.css` must not show on the new page: the `.gk` root paints its own background and the shell sets `document.documentElement` class `gk-root` while mounted (removed on unmount) for scrollbar and overscroll colours.

## Acceptance checklists

Foundation:
- [ ] `@react-three/fiber@^8.18`, `@react-three/drei@^9.122`, `@react-three/postprocessing@^2.19` installed; React still 18.
- [ ] Routes behave as listed above; `/kesavamuthu` renders as before.
- [ ] All files in the layout exist; stubs render every section with real content from `content.ts` in plain style; stub `Scene` shows a simple lit mesh.
- [ ] No phone number in `src/`. No GitHub API call on `/`.
- [ ] Type check, lint (no new errors), build pass.

3a Scene and Intro:
- [ ] Matches "The 3D scene" above, including scroll choreography and pointer response.
- [ ] `low` tier has no post-processing and fewer particles; no per-frame React state.
- [ ] Geometries and materials are created once (memo) and disposed on unmount.
- [ ] Intro text is real HTML (selectable, one `h1`), readable at 375px and 1440px wide.

3b Showcases:
- [ ] 5 cards from `content.ts`; each has a type tag (Playground / Game / Tool), title, description, tech pills, and one clear action.
- [ ] Tilt follows the pointer with a moving glare, springs back on leave, is disabled for coarse pointers and reduced motion; keyboard focus gives the same lifted state.
- [ ] Each card's art panel is a small CSS/SVG illustration of that Showcase (keyboard rows with a heat tint; a flat 3x3 board tilted in perspective; a neon perspective road; floating orbs; a figure cut out from a blurred backdrop). No stock photos, no emoji.
- [ ] Router links use `Link`; static games use `<a>`; the tool opens through `PortfolioActions`.
- [ ] One column at 375px, two from about 720px; no horizontal scroll.

3c Nav, About, Skills, Contact:
- [ ] Nav behaviour as in "Page structure"; active link follows the section in view; phone menu traps focus and closes on Escape and on link click.
- [ ] About timeline shows the three jobs from `content.ts`; Skills shows the groups; Contact has all five links and opens the Resume through `PortfolioActions`.
- [ ] Sections use `.gk-reveal` and sit on the dark veil.
- [ ] Works at 375px and 1440px; no horizontal scroll.
