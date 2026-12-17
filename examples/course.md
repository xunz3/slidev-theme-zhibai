---
theme: zhibai
layout: cover
lang: zh-CN
title: 为什么平均值还不够？
subtitle: 从两组成绩理解方差和标准差
eyebrow: Statistics · 课程讲义
date: 第 03 讲
footer: 统计学 · 平均值与波动
authors:
  - name: 林宁
    institution: 统计学基础
themeConfig:
  presentation:
    preset: qingdai
---

---
layout: default
kicker: 课前判断 · Warm-up
---

# 两组的平均分都是 80 分

现在随机抽一份试卷。你能判断它的分数离 80 分有多远吗？

<Callout type="question" title="先猜一猜">

哪一组更容易抽到低于 70 分的试卷？你还想知道什么？

</Callout>

---
layout: two-cols-header
---

# 同一个平均值，两种分布

::left::

## A 组

78，79，80，81，82

最低分和最高分只差 4 分。

::right::

## B 组

60，70，80，90，100

最低分和最高分相差 40 分。

::bottom::

随机抽取一份试卷，A 组没有低于 70 分的试卷，B 组有五分之一。

---
layout: default
kicker: 定义 · Variance
---

# 怎样把波动写成一个数？

把每个分数与平均分的差平方，再求平均，就得到这组成绩的总体方差。

$$
\sigma^2=\frac{1}{n}\sum_{i=1}^{n}(x_i-\mu)^2
$$

<Callout type="note" title="为什么要平方？">

A 组的偏差依次是 −2、−1、0、1、2。直接相加等于零，平方后相加得到 10。

</Callout>

---
layout: two-cols
columnRatio: 0.47
---

# 算一次 A 组的方差

<Steps>

1. 平均分为 80
2. 偏差平方为 4、1、0、1、4
3. 加起来得到 10
4. 除以人数，得到 10 ÷ 5 = 2

</Steps>

::right::

# B 组的波动有多大？

| 组别 | 平均分 | 总体方差 | 标准差 |
| --- | ---: | ---: | ---: |
| A | 80 | 2 | 1.41 分 |
| B | 80 | 200 | 14.14 分 |

方差开平方得到标准差。用分数作单位，B 组的标准差是 A 组的 10 倍。

---
layout: default
kicker: 练习 · Practice
---

# 每个人都加 10 分，会怎样？

先用 A 组验证，再试着解释给同桌听。

- 新的平均分是多少？
- 每个分数相对平均分的偏差变了吗？
- 方差和标准差会变吗？

<Callout type="tip" title="提示">

试着化简 $(x_i+10)-(\mu+10)$。

</Callout>

---
layout: quote
author: 练习答案
---

> 平均分升到 90 分。每个人离平均分的距离没变，所以方差和标准差也没变。

---
layout: end
---

# 80 分，波动多大？

下次看到一个平均值，试着找出它对应的标准差。
