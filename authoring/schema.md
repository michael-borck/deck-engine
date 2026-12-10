# Authoring a deck

Two ways to make a deck:

- **Markdown** for content slides. Recommended.
- **HTML** for designed slides. Drop to it when you need SVG, a bespoke layout,
  or a precise visual. Both can live in the same deck.

The engine only cares about the final HTML contract. Markdown is a build-time
front end; it never reaches the browser.

## Source file

````markdown
---
title: The Human Edge
lang: en-AU
chapterNoun: SESSION
navNumbers: true
stage:
  orientation: landscape
chapters:
  - { label: JUDGE, time: "9:00", accent: "#E8B54D" }
  - { label: BRIEF, time: "11:00", accent: "#4FC9A8" }
theme: default
---
````

| Field | Meaning |
|---|---|
| `title` | document title; also used by the browser tab |
| `lang` | language tag, e.g. `en-AU` |
| `chapterNoun` | presenter wording: `SESSION`, `BLOCK`, `PART` |
| `navNumbers` | prefix the chapter rail with `01`, `02` (default `true`) |
| `stage.orientation` | deck default: `landscape` or `portrait` |
| `stage.width` / `stage.height` | optional size for the default orientation |
| `stage.sizes` | optional per-orientation sizes: `{ landscape: {width,height}, portrait: {width,height} }` |
| `presenter.name` | optional popup window name |
| `noindex` | add a `noindex` robots tag (default `false`) |
| `theme` | `default`, `notebook`, `plain`, `retro`, or a path to your own `.css` (default `default`) |
| `themes` | optional list limiting what `S` cycles through. `themes: [default]` locks the deck to one theme |
| `scheme` | `light` or `dark`. Leave it out to open in the theme's own (default: dark; notebook: light) |
| `chapters` | required list of `{ label, time, accent }`; add `accents: { light: "#8A5A00" }` to pick a chapter's colour on a named theme |

## Themes

The look is two choices: a **theme** and a **scheme** (light or dark).

| Theme | Opens | Other scheme |
|---|---|---|
| `default` | dark, formal | the same design on a cream page |
| `notebook` | light: sketchbook paper, hand-lettered headings, hand-drawn cards | the same notebook on a blackboard |
| `plain` | light: Times and Arial, black on white, square boxes, ruled tables, no animation | white on black |
| `retro` | dark: blue gradient, yellow shadowed titles, a word-art title slide, Comic Sans, bullets that fly in | white page, maroon titles, teal side panel |

`plain` and `retro` use one colour scheme throughout and ignore chapter accents.
They use system fonts, so the exact look depends on the computer.

While presenting, `S` steps to the next theme and `L` switches light/dark. Every
built deck can do both; the front matter only sets where it opens. `H` lists all
the keys on screen.

The slide vocabulary is the same in every theme. Notebook type is larger, so
check a tightly packed deck in both before switching in front of a room.

Chapter accents are adjusted to stay readable: darkened on a light page,
lightened on a dark one. To choose the colour yourself, give the chapter
`accents: { light: "#8A5A00" }` (or `dark`, or `notebook-light`).

A custom theme is one stylesheet scoped to `html[data-theme="name"]` that resets
the tokens in `theme/tokens.css`, with `--default-scheme:light` if it opens
light and an `html[data-theme="name"][data-scheme="..."]` block for its other
scheme. Point at it with `theme: path/to/name.css`; the file name is the theme
name. `theme/themes/notebook.css` is the worked example.

## Slides

Separate slides with a line that contains only `---`:

````markdown
# A title slide

The paragraph after the title becomes the subtitle.

---

## The next slide

Body text.
````

A horizontal rule inside a slide is rare; use `<hr>` if you need one.

### Slide metadata

Put an HTML comment at the top of a slide. It does not render.

````markdown
<!-- ch=0 | title=The gap | steps=3 | class=ex | min=25 | mode=spot | orientation=portrait | print-step=2 | id=s-gap -->
````

| Key | Maps to | Meaning |
|---|---|---|
| `ch` | `data-ch` | chapter index, zero-based |
| `title` | `data-title` | presenter title |
| `steps` | `data-steps` | reveal count; inferred if omitted |
| `min` | `data-min` | exercise timer length in minutes |
| `mode` | `data-mode` | `spot` for spotlight reveal |
| `orientation` | `data-orientation` | `portrait` or `landscape` override |
| `print-step` | `data-print-step` | step shown in print; all if omitted |
| `class` | section class | space-separated extra classes |
| `id` | `id` | stable anchor, useful for custom CSS |
| `private` | `data-private` | removed by a `--public` build |

## Titles and subtitles

- The first `#` or `##` heading in a slide becomes the title (`.t`).
- The first paragraph after it becomes the subtitle (`.sub`).
- Use an eyebrow with a fenced div:

````markdown
::: {.k}
The problem
:::
````

## Speaker notes

````markdown
::: notes
Say this. Then click.

- One cue per line.
- The presenter window shows the same content.
:::
````

For a talk you want word for word, add a second block:

````markdown
::: script
Good morning. This is the full text, written to be read.

[CLICK]{.cue} The second card appears here.

[NEXT SLIDE → The method]{.cue-slide}
:::
````

| Block | Opens with | For |
|---|---|---|
| `::: notes` | `n` | short cues to glance at |
| `::: script` | `Shift+N` | the full script, for rehearsal or a timed talk |

`V` switches between them in the presenter window and in the `M` drawer. A slide
with only one kind shows it in both views, so you can script just the slides
that need it. Inside either block, `.cue` and `.cue-slide` mark click and
slide-change prompts and `.pocket` makes a boxed aside. The presenter window has
`A−` / `A+` buttons for the text size.

`--public` removes every notes and script block. Never put private information
in a slide you publish; notes are only safe in the source repo.

## Incremental reveals

Add `reveal=N` to any element and `.st` to animate it:

````markdown
::: {.card .hi .st reveal=2}
The second reveal.
:::
````

The adapter turns `reveal=2` into `data-s="2"`. For ordinary reveals, elements
with `data-s <= step` get `.on`. For spotlight slides (`mode=spot`), the current
step gets `.lit` and the rest get `.dimd`.

If you omit `steps`, the engine uses the largest `data-s` on the slide.

## Layout vocabulary

| Class | Use |
|---|---|
| `.row .c2` / `.c3` / `.c4` | equal columns |
| `.card` | bordered content block |
| `.card.hi` | accent-tinted card |
| `.card.dim` | de-emphasised card |
| `.lab` / `.lab.a` | mono label; accent variant |
| `.h` / `.h.lg` | card heading |
| `.p` | body text |
| `.foot` | footer line pinned to the bottom |
| `.q` | quoted prompt or output |
| `.chip` / `.chip.a` | small pill |
| `.src` | source line |

Exercise slides use `class=ex` and `min=N`:

````markdown
::: {.exbar}
<span class="pill">Exercise 1</span><span class="mins">25 MIN · SOLO</span>
:::

::: {.exgrid}
::: {.steps}
1. First step.
2. Second step.
:::

::: {.card .hi}
The task or the debrief.
:::
:::
````

Markdown tables, fenced code, blockquotes, lists and links are styled by the
theme. A table becomes:

````markdown
| Block | What you do | Output |
|---|---|---|
| Open | Pick a task | A brief |
````

## Bespoke slides

Raw HTML and SVG pass through pandoc unchanged. Give the slide an `id` and scope
the CSS:

````markdown
<!-- ch=2 | id=s-matrix | title=The matrix -->
## The matrix

<div class="matrix">
  <div class="cell hi">Strong input</div>
</div>
````

````css
#s-matrix .matrix { display: grid; grid-template-columns: 1fr 1fr; }
````

Keep one-off CSS in `custom.css` next to the deck. Use theme tokens
(`var(--acc)`, `var(--ink)`, `var(--card)`) so bespoke slides follow the chapter
colour and whichever theme is active.

## Orientation

Set the default once in the front matter:

````yaml
stage:
  orientation: portrait
````

Override a single slide:

````markdown
<!-- ch=2 | orientation=landscape -->
````

The stage resizes and re-fits on every slide change. In portrait, the chapter
rail moves to the bottom. Print uses CSS named pages so a mixed deck paginates
at the right size in Chrome and Edge.

At runtime, `o` flips the current slide and `O` flips the deck default. Authored
per-slide overrides are kept; anything else follows the deck default. The toggle
is a manual override, not a reflow: content written for a wide canvas can
overflow in a narrow one.

## Build

````bash
python3 authoring/build_deck.py examples/keynote/deck.md
python3 authoring/build_deck.py examples/keynote/deck.md --public
python3 authoring/build_deck.py examples/keynote/deck.md -o dist/deck.html
````

- Output defaults to the source name with `.html`.
- `--public` removes speaker notes and `private=true` slides.
- Requires `pandoc` and `PyYAML`.
- The build computes relative paths back to `engine.css`, `theme/` and
  `engine.js`, so the output works from `file://`.

## Print and PDF

Open `deck.html?print` in Chrome and print to PDF with background graphics on.
The PDF uses the deck's own theme unless the address says otherwise:

| Address | PDF |
|---|---|
| `deck.html?print` | the theme and scheme from the front matter |
| `deck.html?print&scheme=light` | the same theme on a light page |
| `deck.html?print&theme=plain` | a black-on-white handout |

Or use headless Chrome, with the same address:

````python
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome")
    pg = b.new_page(viewport={"width": 1280, "height": 720})
    pg.goto("file:///path/to/deck.html?print")
    pg.wait_for_load_state("networkidle")
    pg.pdf(path="slides.pdf", width="1280px", height="720px", print_background=True)
    b.close()
````

## Limits

- One `notes` block and one `script` block per slide. Put them last on the
  slide; everything after the first one is treated as notes.
- The first paragraph after a title becomes `.sub`; start with a fenced div if
  you want it to stay body text.
- Mixed-orientation print relies on named pages, supported in Chrome and Edge.
  Test your other target browsers.
- No runtime dependencies and no network requests. Fonts are not bundled; use
  the fallback stacks or add local font files.
