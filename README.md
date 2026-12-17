# 知白 · Zhibai

A Chinese-first Slidev theme for research talks, classes and technical presentations. Covers work with a title alone. Reading slides keep their headings in the same place across layouts, densities and color modes.

[中文配置指南](./docs/configuration.md) · [Demo](./example.md) · [Examples](./examples/)

## Start a deck

Use Slidev 52.15.2 or later and Node.js 20.19 or later. In a Slidev project, install the theme.

```sh
pnpm add slidev-theme-zhibai
```

Save the following as `slides.md` and run `pnpm exec slidev`.

```md
---
theme: zhibai
layout: cover
lang: zh-CN
title: 置信度可靠吗？
subtitle: 数据变了，模型还能兑现它的承诺吗？
themeConfig:
  presentation:
    preset: zhubai
---

---
layout: default
kicker: 校准 · Calibration
---

# 一百次预测里，多少次会成真？

如果模型校准得好，标为 80% 的预测，每一百次中应该有约八十次正确。
```

## Choose a style

| `preset` | Typography | Example |
| --- | --- | --- |
| `zhubai` 朱白 (default) | Left-aligned serif titles, warm paper and vermilion chapter numbers | [Research report](./examples/research-report.md) |
| `qingdai` 青黛 | Centered covers and chapters, blue ink and fine rules | [Statistics class](./examples/course.md) |
| `songmo` 松墨 | Bold sans-serif titles, dark opening and closing pages, monochrome tables | [Technical talk](./examples/technical-talk.md) |

Two institutional editions use the same field. `ucas` adds the UCAS bilingual signature to Qingdai’s centered composition. `ict` pairs Songmo’s type with the ICT signature and a blue grid on the cover, chapters and closing slide.

Set defaults in `themeConfig.presentation`. Override individual fields in a slide’s `presentation` block. The [configuration guide](./docs/configuration.md) covers alignment, density, colors, footers, seals and offline fonts.

## Write slides

- **Cover** — Set `title` or write a Markdown heading. Add an optional `eyebrow`, `subtitle`, `date` and deck-level `authors`. The [English example](./examples/english-gallery.md) shows shared affiliations.
- **Figures** — Use `image` and `imageAlt` beside a cover title, `::visual::` for a chart or component, or `background` for a full-slide image. The slot takes precedence over `image`.
- **Reading pages** — Start with `# Title`. A `kicker` sits beside the heading. Use `two-cols-header` for a shared heading, `two-cols` for independent headings and `image-left` or `image-right` for a figure beside text.
- **Chapters** — `section` numbers chapters in order. A `toc` slide can collect these automatically or use an explicit `sections` list. See the [Chinese example](./examples/preset-gallery.md) and [technical talk](./examples/technical-talk.md).

You can also use `Authors`, `Badge`, `Callout`, `Figure`, `Kbd`, `Seal`, `Steps`, `Tag` and `Timeline` directly in Markdown.

## Development

Use Node.js 24 and pnpm 11.13.1. Run `pnpm install --frozen-lockfile`, then `pnpm dev` to open [example.md](./example.md).

| Command | Result |
| --- | --- |
| `pnpm build` | Build the demo in `dist/`. |
| `pnpm build:preview` | Generate both preset comparisons, downloads and three templates in `dist-preview/`. Serve this directory over HTTP. |
| `pnpm test:layout` | Check layouts in Chromium. Run `pnpm exec playwright install chromium` if the browser is missing. |
| `pnpm test:release` and `pnpm package:check` | Validate release tags and the npm tarball. See [releasing](./docs/releasing.md). |

Edit each gallery once in `examples/`. The preview build renders it in every preset. Keep local design studies, drafts and screenshots in `.artifacts/`.
