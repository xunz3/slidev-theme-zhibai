---
theme: zhibai
layout: cover
lang: zh-CN
title: 如何减少检索等待？
subtitle: 让文档检索和用户画像读取并行执行
eyebrow: Engineering · 技术分享
date: 2026 · 秋
footer: 检索延迟 · 示例数据
authors:
  - name: 陈一
    institution: 搜索工程组
themeConfig:
  presentation:
    preset: songmo
---

---
layout: toc
sections:
  - title: 为什么慢
    subtitle: 还原一次请求
    slideNo: 3
  - title: 如何改
    subtitle: 并行执行两项独立任务
    slideNo: 4
  - title: 怎样验证
    subtitle: 复测延迟、错误率和排序结果
    slideNo: 5
---

---
layout: section
kicker: 观察 · Observation
---

# 谁在等谁？

一次请求花了 180 毫秒。检索用了 90 毫秒，读取画像用了 70 毫秒，最后 20 毫秒才开始排序。

---
layout: two-cols-header
columnRatio: 0.6
---

# 排序要等两份数据，检索不用等画像

::left::

```ts
const [documents, profile] = await Promise.all([
  retrieve(query),
  loadProfile(userId),
])

return rank(documents, profile)
```

::right::

## 同一次请求

- 串行耗时为 90 + 70 + 20
- 并行耗时为 90 + 20

两项任务同时开始，较慢的一项在第 90 毫秒返回。

::bottom::

这次请求可以省下 70 毫秒。整批请求的收益还要复测。

---
layout: two-cols
columnRatio: 0.47
---

# 怎样复测？

<Steps>

1. 固定索引与画像版本
2. 回放同一批查询
3. 逐条核对排序结果
4. 统计延迟和错误率

</Steps>

::right::

# 同一负载下的结果

| 指标 | 串行 | 并行 |
| --- | ---: | ---: |
| p50 延迟 | 180 ms | 110 ms |
| p95 延迟 | 430 ms | 280 ms |
| 错误率 | 0.2% | 0.2% |

示例回放共 10,000 次请求，成功请求的排序结果一致。

---
layout: fact
---

# 35%

p95 延迟由 430 毫秒降到 280 毫秒，降幅约为 35%。

---
layout: default
kicker: 上线 · Rollout
---

# 并行之后，下游能承受吗？

两项任务同时发起，瞬时并发量可能上升。

<Callout type="warning" title="继续观察高峰期">

缓存命中率下降时，画像服务可能先达到并发上限。

</Callout>

- 为检索和画像请求分别设置超时，取消已无用的工作。
- 先放开一小部分流量，记录下游排队时间和错误率。
- 若排序结果偏离基线或错误率超出预算，切回串行路径。

---
layout: end
---

# 少等 150 毫秒

这次回放里，p95 延迟下降了。下一步是在高峰流量下复测。
