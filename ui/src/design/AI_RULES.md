# Design rules: skill-hall

These rules come from the workbench system `skill-hall` (pinned in DESIGN-SOURCE next to this file). Follow
them on every change to the UI. They exist so the app looks designed, not assembled.

## Stack
- React + TypeScript + Tailwind CSS v4 + shadcn/ui, lucide icons. Build from shadcn components before writing your own;
  never re-implement a button, dialog, menu, tabs, popover or input.
- `theme.css` is imported first in the global stylesheet; it also defines the utilities below. It is generated: never edit it and never add a second palette.
- If `src/components/workbench` exists (the workbench's React kit), compose from it before writing a part of your
  own: app shell, page header, stats, run list, data table, approvals, chat, composer, command palette, empty,
  loading and error states. Never edit its files; wrap them. `KIT-SOURCE` there pins it.
- The system names no web font; keep the stacks as they are.

## Before you build a screen
1. Write a design direction in two sentences at the top of the task: the mood, the density, and the one moment
   the accent is for (the live thing, the primary action). Everything else stays neutral. Spend boldness in
   one place (one signature element), not everywhere.
2. Name two or three references for the screen: entries in the workbench's `catalog/build/index.html`, or
   real products that solve the same job. Borrow their layout and patterns, never their images or logos.
3. Sketch the hierarchy: what is read first (display face, large), what is scanned (mono, small), what is
   acted on (primary button, glow).

## Make it look designed
- Never ship a stock shadcn component. Restyle each one you use: radius, padding, weight, states. Pills for
  filters and primary actions, generous cards (`rounded-2xl`, `p-5`), quiet tables (rows, not grid lines).
- Type carries character: titles and key numbers in `font-display` (`tracking-tight`, `wb-num` for figures);
  data, ids, timestamps and labels in `font-mono` at `text-xs`; body in `font-sans`.
- Depth, not borders: cards `wb-lift` (hover `wb-hover-lift`), popovers and the composer `wb-float`, the
  primary action `wb-glow`, a page background `wb-wash`. Shadows are tokens; never write a shadow colour.
- Show life: running work gets `wb-live` (a pulse) and `wb-shimmer` on its progress; panels enter with
  `wb-enter` (stagger with `animation-delay`). All of it stops under `prefers-reduced-motion`.
- Add detail that carries meaning: icons on every nav item and state, avatars or initials for people and agents,
  a sparkline or delta beside each figure, timestamps, counts on nav items, and designed empty, loading and
  error states. No text-only walls.

## Every state, every detail (the workbench's kernel/polish.md; rule ids P1 to P38)
- A part that shows data draws loading (a skeleton the shape of the rows, inside `aria-busy`), empty (what
  will appear and how to start) and error (what failed and a Try again), not only the happy path. The kit's
  data parts take `loading`, `error` and `onRetry`; use them.
- Try worst-case data before you finish: a 60-character name, zero rows, 10,000 rows, a missing field.
- Motion: never `transition-all`; move transform and opacity; at or under 300 ms (`--wb-dur-micro`,
  `--wb-dur`, `--wb-dur-slow`); enter from scale 0.95 or more, never 0; `wb-press` on things you press.
- Numbers that line up or change use `wb-num` (tabular figures); headings get `text-balance`; large type
  `tracking-tight`; the ellipsis is `…`.
- Every input has a label or `aria-label`; submit is never pre-disabled (say what is missing instead); focus
  stays visible wherever an outline is removed. Full height is `h-dvh`, never `h-screen`.
- Real content only: no lorem ipsum, John Doe, Acme, round invented stats or filler verbs.

## Colour
- Semantic classes only: `bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`,
  `bg-primary text-primary-foreground`, `border-border`, `ring-ring`, `bg-destructive`; tints of a token are
  fine (`bg-primary/10`). The roles are there too, prefixed `wb-`: `bg-wb-panel`, `text-wb-ink`,
  `text-wb-accent`, status `text-wb-s-green` on `bg-wb-s-green-bg` (amber, blue, green, orange, purple, red).
- `chart-N` (and `wb-series-N`) are for marks: bars, lines, dots, swatches; never text, and never text on a tint of
  themselves. A person's or agent's initials go in `text-foreground` on `bg-muted`, or a status pair above.
- Never write a literal colour: no hex, no `rgb()`/`hsl()`/`oklch()` over a literal, no Tailwind palette class
  (`bg-blue-500`, `text-white`), no arbitrary `[#...]` value, no inline colour style.
- shadcn's `accent` is a quiet hover fill, not the brand colour; the brand colour is `primary`.
- Secondary text is `muted-foreground`. The `wb-dim` and `wb-muted` roles are deliberately low contrast and
  always need a text label.

## App feel
- App-first layout: a sidebar (shadcn `Sidebar`), one main view, details or chat on the right.
- Light and dark both work: toggle the `dark` class on `<html>`; never hard-code a theme.
- Keep focus visible (`ring`) and every target at least 40px.

## Before you finish
1. Screenshot every screen you touched, light and dark, wide and phone:
   `workbench shots <url> --out <dir> --paths /,#/runs` (needs Chrome or Chromium; name each route, hash routes
   such as `#/runs` included). It writes the shots and a `REVIEW.md` with the questions below.
2. Look at each shot and answer in `REVIEW.md`: Is the hierarchy obvious in one second? Is the accent only on
   the live thing and the primary action? Does anything look like a stock component? Is there a text-only wall
   or a blank state? Does dark read as well as light? Does the phone layout hold?
3. Fix what the answers find and shoot again. Then:
   `workbench lint src` (no literal colours),
   `workbench polish lint src` (no polish errors; a waiver names its rule and says why) and
   `workbench drift skill-hall src/design` (the copy is in sync; the directory this file came in).
   `workbench` is the workbench's command line (its README says how to install it; it runs without installing
   through `uvx` too).
