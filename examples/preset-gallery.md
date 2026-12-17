---
theme: zhibai
layout: cover
title: 让证据清晰可见
subtitle: 用一次检索实验，比较覆盖率与响应时间
eyebrow: 研究笔记 · Evidence in context
date: 2026 · 秋
lang: zh-CN
footer: 检索实验 · 示例数据
authors:
  - name: 陈一
    institution: 系统研究组
themeConfig:
  presentation:
    preset: zhubai
---

---
layout: section
kicker: 问题与方法
---

# 多等 6 毫秒，能得到什么？

在同一组查询上，比较两种检索方法。

---
layout: default
kicker: 问题 · Research question
---

# 怎样比较两种检索方法？

每条查询都有一份标注答案。我们关心的是**能找到多少答案，要等多久**。

- 两种方法都使用同一批 100 条查询。
- 每次检索最多返回 10 条结果。
- 记录命中答案的查询数和平均响应时间。[^source]

<Callout type="note" title="怎样算命中？">

只要返回结果中含有标注答案，这条查询就算命中一次。

</Callout>

[^source]: 以下数字均为示例。响应时间从收到查询开始，直到返回最后一条结果。

---
layout: two-cols-header
columnRatio: 0.6
---

# 检索预算相同，覆盖率相差 16 个百分点

::left::

<svg viewBox="0 0 540 265" role="img" aria-label="每次最多返回 10 条结果时，100 条查询中新方法命中 89 条，基线命中 73 条。">
  <g fill="none" stroke="currentColor" opacity=".35">
    <path d="M65 20V220H460" />
    <path d="M65 20H460M65 120H460" stroke-dasharray="3 5" />
  </g>
  <g fill="currentColor" style="font-size: 18px" text-anchor="end">
    <text x="54" y="26">100%</text>
    <text x="54" y="126">50%</text>
    <text x="54" y="226">0%</text>
    <text x="460" y="250">返回 10 条</text>
    <text x="65" y="250" text-anchor="start">返回 1 条</text>
  </g>
  <g fill="none" stroke-width="4">
    <path d="M65 182L153 126L240 88L328 60L460 42" stroke="var(--presentation-chart-1)" />
    <path d="M65 190L153 154L240 116L328 94L460 74" stroke="var(--presentation-chart-2)" stroke-dasharray="8 6" />
  </g>
  <g fill="currentColor" style="font-size: 20px; font-weight: 600">
    <text x="474" y="48">89%</text>
    <text x="474" y="80">73%</text>
  </g>
</svg>

实线为新方法，虚线为基线。

::right::

| 方法 | 覆盖率 | 平均耗时 |
| --- | ---: | ---: |
| 基线 | 73% | 28 ms |
| 新方法 | 89% | 34 ms |

平均多等 6 毫秒，100 条查询中多命中 16 条。

::bottom::

表中列出检索上限为 10 条时的结果。

---
layout: quote
author: 研究笔记
---

> 多等 6 毫秒值不值得，取决于一次漏检会让人多花多少时间。

---
layout: fact
---

# 89%

新方法在 100 条查询中命中 89 条，每次最多返回 10 条。
