---
title: This Deck Is the Manual
lang: en-AU
chapterNoun: PART
navNumbers: true
stage:
  orientation: landscape
chapters:
  - { label: START, time: "0:00", accent: "#E8B54D" }
  - { label: KEYS, time: "0:30", accent: "#4FC9A8" }
  - { label: EXTRAS, time: "1:30", accent: "#7FA8F0" }
---

<!-- ch=0 | title=Title | class=title -->
# This deck is the manual.

Press the keys as you read. Nothing here is a screenshot.

::: {.foot}
**Start here:** <kbd>→</kbd> to move. <kbd>N</kbd> opens the presenter.
<kbd>M</kbd> shows notes on this screen.
:::

::: notes
Welcome. This deck teaches itself. Press N now and you will see these notes in
the presenter window. Press M to show them on this screen instead.
:::

---

<!-- ch=0 | title=Move | steps=2 -->
::: {.k}
Move
:::

## Four ways through.

::: {.row .c2}
::: {.card .st reveal=1}
::: {.lab}
Next and back
:::

<kbd>→</kbd> <kbd>Space</kbd> <kbd>PageDown</kbd> forward.
<kbd>←</kbd> <kbd>PageUp</kbd> back.
:::

::: {.card .hi .st reveal=2}
::: {.lab .a}
Jump
:::

<kbd>Home</kbd> first. <kbd>End</kbd> last. <kbd>1</kbd>–<kbd>3</kbd> chapter.
:::
:::

::: {.foot}
**Try it now.** Press <kbd>→</kbd> to reveal the second card, then <kbd>→</kbd>
again to move on.
:::

::: notes
Every reveal is a step. Forward reveals the next element; forward again moves to
the next slide. Back does the reverse. The URL hash tracks the slide, so you can
share a link to slide 6 with #6.
:::

---

<!-- ch=1 | title=The second window | mode=spot | steps=3 -->
::: {.k}
Presenter
:::

## The second window.

Press <kbd>N</kbd> to open it.

::: {.row .c3}
::: {.card .st reveal=1}
::: {.lab}
Notes
:::

The full speaker notes, not the slide.
:::

::: {.card .st reveal=2}
::: {.lab}
Next
:::

The next slide title, so you can look ahead.
:::

::: {.card .hi .st reveal=3}
::: {.lab .a}
Clock
:::

Elapsed time, wall clock, and the exercise timer.
:::
:::

::: {.foot}
Press <kbd>N</kbd> now. If pop-ups are blocked, press <kbd>M</kbd> instead.
:::

::: notes
This is the slide to try it on. Press N. The presenter window forwards the arrow
keys, so you can keep navigating while it is focused. Press M to show the same
notes on this screen.
:::

::: script
These are the cues' longer cousin: a full script. Lowercase n opens the presenter
on the cues, Shift+N opens it on this script, and V switches between the two.
Most slides in this deck only have cues, so both views show the same thing there.
:::

---

<!-- ch=1 | title=Start the clock | class=ex | min=5 | steps=3 -->
::: {.exbar}
<span class="pill">Try it</span><span class="mins">5 MIN · ON THIS SLIDE</span>
:::

## Start the clock.

Press <kbd>T</kbd> to start, pause and resume.

::: {.row .c3}
::: {.card .st reveal=1}
::: {.lab}
Start
:::

<kbd>T</kbd> starts the countdown from the slide's <code>data-min</code>.
:::

::: {.card .st reveal=2}
::: {.lab}
Pause and reset
:::

<kbd>T</kbd> again pauses. <kbd>R</kbd> clears it.
:::

::: {.card .hi .st reveal=3}
::: {.lab .a}
Overrun
:::

At zero it keeps counting with a <b>+</b> and turns red.
:::
:::

::: {.foot}
**Try it.** Press <kbd>T</kbd>. The number appears top right.
:::

::: notes
Five minutes is short on purpose. Press T, then T again to pause, then R to clear.
The timer belongs to the slide that started it, so you can navigate away and
come back.
:::

---

<!-- ch=1 | title=The rehearsal view -->
::: {.k}
Notes
:::

## The rehearsal view.

Press <kbd>M</kbd> to show the notes here.

::: {.card}
The same notes, in a drawer across the bottom of the main screen. Useful when
the presenter window is blocked, or when you are rehearsing alone.
:::

::: {.foot}
Press <kbd>M</kbd> now. Press it again to hide.
:::

::: notes
This copy has notes. A public copy strips them; on that copy M explains why there
are none. That is deliberate.
:::

---

<!-- ch=1 | title=Cues or a script -->
::: {.k}
Notes
:::

## Cues to glance at. A script to *read.*

| In the Markdown | Key | For |
|:--|:--|:--|
| `::: notes` | <kbd>n</kbd> | Short prompts while you talk |
| `::: script` | <kbd>Shift</kbd>+<kbd>N</kbd> | The full text, for rehearsal or a timed talk |
| either | <kbd>V</kbd> | Switch between them |

::: {.foot}
**Try it.** Press <kbd>M</kbd>, then <kbd>V</kbd>. A slide with only one kind shows it in both views.
:::

::: notes
- Two blocks per slide, both optional.
- V switches; M and the presenter follow.
- A public build strips both.
:::

::: script
Every slide can carry two sets of notes. The cues are a few prompts you glance at
while you talk. The script is the whole thing, word for word, for rehearsing a
talk where every second is counted. Lowercase n opens the presenter on the cues,
Shift and N opens it on the script, and V switches at any time. The drawer on
this screen follows whichever one is active.
:::

---

<!-- ch=2 | title=Four looks -->
::: {.k}
Themes
:::

## Four looks. *One deck.*

::: {.row .c4}
::: {.card .hi}
::: {.lab .a}
default
:::

Dark and formal. Courses and client work.
:::

::: {.card}
::: {.lab}
notebook
:::

Sketchbook paper, hand-lettered. Talks and teaching.
:::

::: {.card}
::: {.lab}
plain
:::

Black on white, Times and Arial. Nothing moves.
:::

::: {.card}
::: {.lab}
retro
:::

The overdone 1990s slide show.
:::
:::

::: {.foot}
**Try it.** <kbd>S</kbd> steps through the themes. <kbd>L</kbd> switches light and dark.
Set where a deck opens with `theme:` and `scheme:` in the front matter.
:::

::: notes
Press S four times to go round. Press L on each to show its other scheme. The
Markdown never changes; a theme is one stylesheet. plain and retro ignore the
chapter colours on purpose.
:::

---

<!-- ch=2 | title=Make a PDF -->
::: {.k}
Print
:::

## A PDF in *any theme.*

| Add to the address | You get |
|:--|:--|
| `?print` | One slide per page, every step shown, in the deck's own theme |
| `?print&scheme=light` | The same, on a light page: kinder to a printer |
| `?print&theme=plain` | A plain black-on-white handout |

::: {.foot}
Then Chrome's Print, Save as PDF, with **Background graphics** ticked.
:::

::: notes
The PDF is the page printed from Chrome, so it uses whatever theme the address
asks for. The chapter rail, counter and timer are left out. Use Chrome or Edge.
:::

---

<!-- ch=2 | title=Three more keys | steps=3 -->
::: {.k}
Extras
:::

## Three more keys.

::: {.row .c3}
::: {.card .st reveal=1}
::: {.lab}
L
:::

Light for a bright room, <kbd>L</kbd> again for dark. <kbd>S</kbd> changes the theme. <kbd>H</kbd> lists every key.
:::

::: {.card .st reveal=2}
::: {.lab}
F
:::

Fullscreen the deck. <kbd>F</kbd> again to leave.
:::

::: {.card .hi .st reveal=3}
::: {.lab .a}
?print
:::

Add <code>?print</code> to the address to lay the deck out for a PDF.
:::
:::

::: {.foot}
**On the site:** every deck has the same keys. Nothing to install.
:::

::: notes
L swaps light and dark when the room is bright; S steps through the themes; H
shows the key list on any slide. B is for a blank
screen when you want the room to talk. F is fullscreen. ?print
is the PDF path: one slide per page, with all reveals visible.
:::

---

<!-- ch=2 | title=The whole keyboard -->
::: {.k}
Reference
:::

## The whole keyboard.

| Keys | Action |
|:--|:--|
| <kbd>→</kbd> <kbd>Space</kbd> <kbd>PageDown</kbd> <kbd>↓</kbd> | Next |
| <kbd>←</kbd> <kbd>PageUp</kbd> <kbd>↑</kbd> | Back |
| <kbd>Home</kbd> / <kbd>End</kbd> | First / last slide |
| <kbd>1</kbd>–<kbd>9</kbd> | Jump to a chapter |
| <kbd>n</kbd> / <kbd>N</kbd> | Presenter window: cues / full script |
| <kbd>V</kbd> | Switch cues and script |
| <kbd>M</kbd> | Notes on this screen |
| <kbd>S</kbd> / <kbd>L</kbd> | Next theme / light or dark |
| <kbd>T</kbd> / <kbd>R</kbd> | Start or pause the timer / reset it |
| <kbd>B</kbd> or <kbd>.</kbd> | Blank the screen |
| <kbd>F</kbd> / <kbd>H</kbd> | Fullscreen / show this list on any slide |
| <kbd>o</kbd> / <kbd>O</kbd> | Rotate this slide / the deck default |

::: notes
The same keys work while the presenter window is focused. The chapter number is
that chapter's position, not the slide number.
:::

---

<!-- ch=2 | title=Landscape or portrait -->
::: {.k}
Format
:::

## Landscape or portrait. *One source.*

::: {.row .c2}
::: {.card}
::: {.lab}
Set it once
:::

<code>stage.orientation</code> in the front matter sets the deck default.
:::

::: {.card .hi}
::: {.lab .a}
Override one slide
:::

<code>orientation=portrait</code> in that slide's metadata.
:::
:::

::: {.foot}
**Try it.** <kbd>o</kbd> rotates this slide; <kbd>O</kbd> flips the deck default.
This deck is pure landscape. The portrait example is on the site.
:::

::: notes
Portrait moves the chapter rail to the bottom and re-fits the type. The engine is
the same; only the canvas changes. Lowercase o is a live override for the current
slide. Uppercase O flips the deck default but keeps any orientation a slide was
authored with. On a phone, rotating the device is usually the better answer; the
key is for testing a layout or flipping one dense slide.
:::

---

<!-- ch=2 | title=Close | class=title -->
# That is the whole engine.

A chapter rail, notes, a presenter, a timer, print, and a canvas that scales.

::: {.foot}
Read <code>authoring/schema.md</code>, or open the other examples.
:::

::: notes
Close by opening the keynote and the portrait deck. Point out that both come from
the same Markdown and the same engine.
:::
