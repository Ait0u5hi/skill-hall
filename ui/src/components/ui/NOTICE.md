# Vendored shadcn/ui (Base UI)

These primitives come from shadcn/ui's Base UI sources (`apps/v4/registry/bases/base/ui`, repo commit of
2026-12-08) with the `nova` style's `cn-*` classes inlined, `IconPlaceholder` replaced by lucide icons and import
paths made local. That is what `npx shadcn add` writes; the CLI could not reach ui.shadcn.com from the cloud
container that built this. shadcn/ui is MIT licensed (Copyright (c) 2023 shadcn). Edit them as an app would; the
kit (`../workbench/`) is the part pinned to the workbench.
