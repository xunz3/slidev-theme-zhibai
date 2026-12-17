---
theme: ./
layout: cover
lang: zh-CN
title: 置信度可靠吗？
subtitle: 数据变了，模型还能兑现它的承诺吗？
eyebrow: 研究笔记 · Field notes
date: 2026 · 秋
footer: 置信度与校准 · 示例数据
authors:
  - name: 陈一
    institution: 系统研究组
themeConfig:
  presentation:
    preset: zhubai
    seal: 知白
---

---
layout: section
kicker: 研究问题 · Research question
---

# 排序准确，概率就可靠吗？

把模型的分数和实际发生的频率放在一起看。

---
layout: default
kicker: 方法 · Calibration
---

# 一百次预测里，多少次会成真？

如果模型的置信度校准得好，标为 **80%** 的预测，每一百次中应该有约八十次正确。

- 按置信度区间对预测分组。
- 分别计算各组的平均置信度和实际正确率。
- 用各组的样本占比加权，汇总两者差值的绝对值。

<Callout type="note" title="预期校准误差（ECE）">

在同一套分组规则下，数值越小，预测的置信度与实际正确率越接近。

</Callout>

---
layout: two-cols
columnRatio: 0.48
---

# 分布变化之后

排序能力略降，校准误差却增至原来的三倍。

<Callout type="warning" title="读表时注意">

AUROC 衡量排序能力，无法直接反映概率偏差。

</Callout>

::right::

# 两组测试结果

| 测试集 | AUROC | ECE | 90% 区间覆盖率 |
| --- | ---: | ---: | ---: |
| 原分布 | 0.91 | 0.03 | 89% |
| 变化后 | 0.88 | 0.09 | 73% |

每组 12 个测试批次。

---
layout: fact
---

# 73%

标称 90% 的预测区间，在分布变化后只覆盖了 73% 的真实值。

---
layout: code
kicker: 复核 · Review
---

# 哪些批次需要人工复核？

```ts
const needsReview =
  calibrationError > 0.05 || coverage90 < 0.85

if (needsReview) {
  routeBatchToManualReview()
}
```

阈值仅供演示。实际使用时，先在验证集上选定阈值，再用独立测试集评估。

---
layout: two-cols
---

# 从发现到复核

<Steps>

1. **记录**分布变化和样本量。
2. **比较**排序、校准与覆盖率。
3. **复核**超出阈值的批次。

</Steps>

::right::

# 留下复现线索

<Callout type="tip" title="保存同一份评估协议">

一并记录分箱方式、阈值来源和测试时间窗。

</Callout>

<Tag>校准</Tag> <Tag>覆盖率</Tag> <Badge marker>待复核</Badge>

---
layout: end
---

# 让每个概率，都有证据。
