# 知白配置指南

在文稿开头设置 `theme: zhibai` 即可使用。[研究报告](../examples/research-report.md)、[课程讲义](../examples/course.md)和[技术分享](../examples/technical-talk.md)都可以直接作为起点。

## 选择风格

| `preset` | 封面与章节 | 阅读页 |
| --- | --- | --- |
| `zhubai` 朱白 | 左起宋体标题、竖排眉题、朱色章号 | 暖白底、短朱线、朱色页码 |
| `qingdai` 青黛 | 标题与署名居中，细线衬托眉题和章号 | 靛蓝标题线、居中引文 |
| `songmo` 松墨 | 墨底开场与收尾、粗体章号 | 无衬线标题、等宽标签、黑白图表 |

需要机构署名时，把同一个字段设为 `ucas` 或 `ict`。UCAS 沿用青黛的中轴构图，ICT 沿用松墨的无衬线排版。机构标识只出现在封面、章节和结束页。

## 全局与单页设置

全局写在 `themeConfig.presentation`，单页用 `presentation` 覆盖所需字段。例如，整份文稿用青黛，只有对照页改用紧凑排版。

```md
---
theme: zhibai
layout: cover
lang: zh-CN
title: 为什么平均值还不够？
themeConfig:
  presentation:
    preset: qingdai
---

---
layout: two-cols-header
columnRatio: 0.6
presentation:
  density: compact
  showFooter: false
---

# 同一个平均值，两种分布

::left::

A 组　78，79，80，81，82

::right::

B 组　60，70，80，90，100
```

| 字段 | 默认值 | 用法 |
| --- | --- | --- |
| `preset` | `zhubai` | 选择上面的三种风格或两个机构版 |
| `coverAlign` | `auto` | 跟随预设，或指定 `left`、`center` |
| `density` | `normal` | `spacious` 放大正文，`compact` 收紧表格和列表 |
| `accent` | `auto` | CSS 颜色，作用于链接、结构色和图表，保留预设纸色、墨色、朱色标记与语义色 |
| `showFooter` | `auto` | 跟随布局，或用 `true`、`false` 控制整个页脚 |
| `pageNumber` | `true` | 设为 `false` 只隐藏页码 |
| `seal` | 无 | 用 1–4 个字符在封面、章节和结束页署印，单页设为 `false` 可隐藏 |

每个字段独立继承。省略或无效的字段沿用上一级设置。切换单页风格会保留全局强调色，单页写 `accent: auto` 可恢复该风格的颜色。对齐方式同理。

## 封面与署名

- 用 `title` 或 `# 标题` 写题目。两者都有时优先显示 Markdown 标题。可补充 `subtitle`、`eyebrow` 和 `date`。
- 左对齐封面把不超过 40 个字符的眉题竖排在右侧。较长的眉题和居中封面的眉题横排在标题上方。
- 在文稿开头用 `authors` 填写姓名、机构和邮箱。多人共用机构时会合并显示，见[英文示例](../examples/english-gallery.md)。
- 封面默认只排文字。用 `image` 和 `imageAlt` 在标题旁放图，或在 `::visual::` 中写表格、图表和组件。插槽优先于 `image`。整页背景使用 `background`。

```md
---
layout: cover
---

# 两组的平均分都是 80 分

::visual::

| 组别 | 最低分 | 最高分 |
| --- | ---: | ---: |
| A | 78 | 82 |
| B | 60 | 100 |
```

## 目录、章节与内容页

- `toc` 自动收集 `section`，也可以用 `sections` 指定条目与跳转页。8 项起分两栏，先读左栏。设置 `lang: zh-CN` 后默认标题为「目录」。
- `section` 按顺序编号。`kicker` 只写眉题，省略时保留章号，设为 `false` 同时隐藏章号和眉题。
- 用 `# 标题` 开始阅读页。正文、目录、图版、图文与 `two-cols-header` 的标题共用左上角起点。正文的 `kicker` 放在标题右侧。整页居中用 `center`。
- `two-cols-header` 的共享标题写在 `::left::` 之前。`two-cols` 支持各栏独立标题、`gap` 与 `reverse`。两者都可用 `columnRatio` 指定左栏比例，范围为 0.2–0.8，默认等宽。
- `image-left` 和 `image-right` 把图片放在通栏标题下方。图片默认占双栏可用宽度的 58%，用 `mediaRatio` 在 30–70 之间调整。
- 正文页标题下只放图片时，单图等比适配，多图按两列排列，奇数张时最后一张跨两列。支持 Obsidian 图片、Markdown 图片和普通 `<img>`。行内图片、指定尺寸或样式的 `<img>` 和自定义网格保留原有排版。
- `references` 为普通 Markdown 文献列表提供排版。正文过长时可以滚动，导出前请检查分页。

## 页脚

在文稿或单页的顶层 frontmatter 写 `footer`。页脚文字依次取单页 `footer`、全局 `footer`、全局 `title`。写 `footer: false` 可只保留页码。文字和页码都隐藏时会释放页脚空间。

`showFooter: auto` 在内容页、`fact` 和 `two-cols-header` 显示页脚，在 `cover`、`section`、`end`、`full`、`image` 及 iframe 系列布局隐藏页脚。`none` 由作者完全控制。

## 字体与离线演示

主题沿用 [Slidev 的字体配置](https://sli.dev/custom/config-fonts)。默认使用 Source Sans 3、Source Serif 4、JetBrains Mono、Noto Sans SC 和 Noto Serif SC，加载 400、600、700 三种正体字重。

使用系统已安装的字体时，可以在文稿开头关闭自动字体请求。请按演示设备调整字体名，并提前准备本地图片和嵌入内容。

```yaml
fonts:
  provider: none
  sans: Noto Sans SC
  serif: Noto Serif SC
  mono: JetBrains Mono
```

## 兼容字段

单页 `presentation` 下的字段优先，其次是页级别名、组件参数、全局设置和默认值。页级别名包括 `presentationPreset`、`presentationCoverAlign`、`accent`、`pageNumber`、`seal`。页脚按 `showFooter`、`presentationChrome`、`chrome` 的顺序解析。全局 `showFooter` 优先于 `chrome`，后者接受 `auto`、`on`、`off` 或布尔值。
