# Vendored shadcn/ui (Base UI)

These primitives come from shadcn/ui's Base UI sources (`apps/v4/registry/bases/base/ui`, repo commit of
2026-12-08) with the `nova` style's `cn-*` classes inlined, `IconPlaceholder` replaced by lucide icons and import
paths made local. That is what `npx shadcn add` writes; the CLI could not reach ui.shadcn.com from the cloud
container that built this. shadcn/ui is MIT licensed (Copyright (c) 2023 shadcn). Edit them as an app would; the
kit (`../workbench/`) is the part pinned to the workbench.

`collapsible.tsx` and `trace.tsx` (added 2026-12-16 for the kit's run trace) are copied from the workbench app, which
vendors them from the same Base UI sources (their first line names the file).

`attachment.tsx`, `code-block.tsx` and `marker.tsx` (added 2026-12-17, needed by the kit's chat pane and code block)
are copied the same way from the workbench app, which vendors them from shadcn/ui at a pinned commit (their first
line names it).
