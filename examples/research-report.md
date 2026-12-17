---
theme: zhibai
layout: cover
lang: zh-CN
title: 数据变了，置信度还可靠吗？
subtitle: 固定模型，比较两组测试数据上的排序与校准
eyebrow: Research colloquium · 研究报告
date: 2026 · 秋
footer: 置信度与校准 · 示例数据
authors:
  - name: 陈一
    institution: 系统研究组
themeConfig:
  presentation:
    preset: zhubai
---

---
layout: toc
sections:
  - title: 问题与假设
    slideNo: 3
  - title: 方法与实验
    slideNo: 4
  - title: 结果与边界
    slideNo: 5
  - title: 参考文献
    slideNo: 7
---

---
layout: section
kicker: 研究问题 · Research question
---

# 排序准确，概率就可靠吗？

我们猜测，测试数据的分布变化后，模型仍能区分样本，但置信度会偏离实际正确率。

---
layout: default
kicker: 方法 · Calibration
---

# 置信度与正确率相差多少？

把预测按置信度分成 $M$ 组。对每个非空组 $B_m$，计算正确率与平均置信度的绝对差，再按样本占比加权。[^ece]

$$
\operatorname{ECE}=\sum_{m=1}^{M}\frac{|B_m|}{n}
\left|\operatorname{acc}(B_m)-\operatorname{conf}(B_m)\right|
$$

固定模型和分箱规则，在原分布与变化后的分布上各测试 12 个批次。

[^ece]: 预期校准误差（ECE）的定义见 Guo 等（2017），文末附原文。

---
layout: two-cols-header
columnRatio: 0.54
presentation:
  density: compact
---

# 排序指标略降，校准误差增至三倍

::left::

| 指标 | 原分布 | 变化后 |
| --- | ---: | ---: |
| AUROC | 0.91 | 0.88 |
| ECE | 0.03 | 0.09 |
| 90% 区间覆盖率 | 89% | 73% |

两组均为示例数据，使用相同的测试预算。

::right::

## 怎样读这组数？

AUROC 下降 0.03。与此同时，置信度与实际正确率之间的平均绝对差从 3 个百分点升至 9 个百分点。

<Callout type="note" title="还要看分组结果">

ECE 取了绝对值，无法告诉我们模型究竟偏自信还是偏保守。

</Callout>

---
layout: default
kicker: 边界 · Limitations
presentation:
  density: spacious
---

# 这次实验能说明什么？

在这组数据和分箱条件下，单看 AUROC 会漏掉校准误差的变化。

- 改变分箱数后，误差还会增至三倍吗？
- 如果类别比例也改变，结论是否成立？
- 在不同批次上，估计值波动多大？

---
layout: references
---

# 参考文献

1. Guo, C., Pleiss, G., Sun, Y., & Weinberger, K. Q. (2017). *On Calibration of Modern Neural Networks*. ICML. [原论文](https://proceedings.mlr.press/v70/guo17a.html)

本文借用论文中的校准误差定义。表中数字为演示构造，与论文的实验结果无关。

---
layout: end
---

# 排序与校准，分开检验

更换测试数据后，重新检查置信度与实际正确率是否一致。
