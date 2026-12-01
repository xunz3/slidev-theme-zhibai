# slidev-theme-zhibai

知白 (Zhibai) is a Chinese-first Slidev theme built around paper, ink, and generous space for ideas.

> 以留白，呈现所知。

Five presets support light and dark mode. Requires Slidev 52.15.2+ and Node.js 20.19+.

| Preset | Character | Structure |
| --- | --- | --- |
| `zhubai` · 朱白 (default) | Warm rice paper, ink, vermilion title rules and diamond bullets | Book cover with a vertical series label and a left-aligned title |
| `qingdai` · 青黛 | Moon-white paper and dark blue, centered titles between fine rules | Centered cover and chapter |
| `songmo` · 松墨 | Quiet monochrome typography, with vermilion reserved for seals and focus | Large left-aligned title on an ink cover |
| `ucas` | Scholarly blue and the original bilingual institutional signature | Centered academic cover |
| `ict` | Signal blue, mono labels, and a technical opening grid | Left-aligned signature, title and credits |

## Start a deck

Install the theme in a Slidev project:

```sh
pnpm add slidev-theme-zhibai
```

Select it in `slides.md`:

```md
---
theme: slidev-theme-zhibai
layout: cover
title: Make room for the idea.
subtitle: A clear opening for a thoughtful talk.
eyebrow: Research colloquium
date: September 2026
authors:
  - name: Your Name
    institution: Your Institution
themeConfig:
  presentation:
    preset: zhubai
---

Your argument starts here.

---
layout: default
---

# A useful title

Write ordinary Slidev Markdown.
```

## Configure a deck

Set deck-wide options in `themeConfig.presentation`. Override individual fields in a slide’s `presentation` frontmatter. All presets support light and dark mode.

| Option | Effect |
| --- | --- |
| `preset` | Select one of the five presets above. |
| `coverAlign` | Follow the preset (`auto`), or set `left` or `center` explicitly. |
| `density` | Set reading slides to `normal` (default), `spacious` for speaking, or `compact` for dense evidence. |
| `accent` | Supply a CSS color. Use `auto` on a slide to restore its preset color. |
| `showFooter`, `pageNumber` | Control footer visibility and page numbering. Set `footer` in frontmatter to change the text. |
| `seal` | Add a 1–4 character signature to covers, chapters, and closing slides. |

The [configuration reference](./docs/configuration.md) includes defaults, inheritance, legacy fields, and offline fonts.

## Write slides

A cover takes its title from frontmatter or a Markdown heading. On left-aligned covers, a short `eyebrow` runs vertically along the right edge, including alongside a cover image. Set `authors` in the **deck** frontmatter. Authors can share affiliations and include email addresses, as in the [English example](./examples/english-gallery.md).

Use `image` and `imageAlt` for a cover illustration, or put Markdown or a Vue component in the `::visual::` slot. The slot takes precedence over `image`. Use `background` for a full-slide image.

Layouts include `cover`, `intro`, `section`, `toc`, `default`, `center`, `two-cols`, `statement`, `quote`, `figure`, `image-left`, `image-right`, `code`, `references`, and `end`. For unequal columns, set `columnRatio: 0.6` in a `two-cols` or native `two-cols-header` slide.

Use `Authors`, `Badge`, `Callout`, `Figure`, `Kbd`, `Seal`, `Steps`, `Tag`, or `Timeline` directly in Markdown.

```md
<Figure src="/figures/result.png" alt="Error rates across four cohorts." caption="Held-out evaluation." treatment="framed" />
```

See the [demo deck](./example.md) and the [technical talk](./examples/technical-talk.md), [research report](./examples/research-report.md), and [course](./examples/course.md) templates.

## Development

Use Node.js 24 and pnpm 11.13.1 in this repository.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

`pnpm build` builds the demo. `pnpm build:preview` builds the interactive preset gallery and templates in `dist-preview/`. CI builds the demo, tests release tag handling, and validates the npm tarball. See the [release instructions](./docs/releasing.md).
