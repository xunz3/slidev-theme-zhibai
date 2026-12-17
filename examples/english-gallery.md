---
theme: zhibai
lang: en
fonts:
  italic: true
authors:
  - name: Alexandra Morgan
    institution: Institute for Computational Systems, Example University
    email: alexandra.morgan@example.org
  - name: Daniel Kim
    institution: Institute for Computational Systems, Example University
  - name: Sofia Martínez
    institution: Centre for Reliable Machine Learning, Example Institute
    email: sofia.martinez@example.org
footer: Systems & Evidence · illustrative data
themeConfig:
  presentation:
    preset: zhubai
layout: cover
title: How Much Is Better Retrieval Worth?
subtitle: Measuring search coverage and response time on the same queries
eyebrow: Research seminar · Systems & Evidence
date: October 2026
---

---
layout: section
kicker: QUESTION · MEASUREMENT
---

# What do six extra milliseconds buy?

Two retrieval methods, one set of queries, and a limit of ten results per query.

---
layout: default
kicker: RESEARCH QUESTION
---

# What counts as a successful search?

A query counts as a **hit** if any of the first ten results contains its *reference answer*.

- Run both methods on the same 100 queries.
- Count at most one hit per query.
- Measure response time from request to the last result.[^data]

<Callout type="note" title="One query, one vote">

Finding the answer three times still counts as one hit.

</Callout>

[^data]: All names, affiliations and measurements in this example are illustrative.

---
layout: two-cols-header
columnRatio: 0.6
---

# Compare coverage and cost together

::left::

<svg viewBox="0 0 540 265" role="img" aria-label="In 100 queries, the new method finds 89 answers and the baseline finds 73 at a limit of ten results.">
  <g fill="none" stroke="currentColor" opacity=".35">
    <path d="M65 20V220H460" />
    <path d="M65 20H460M65 120H460" stroke-dasharray="3 5" />
  </g>
  <g fill="currentColor" style="font-size: 18px" text-anchor="end">
    <text x="54" y="26">100%</text>
    <text x="54" y="126">50%</text>
    <text x="54" y="226">0%</text>
    <text x="460" y="250">10 results</text>
    <text x="65" y="250" text-anchor="start">1 result</text>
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

The solid line shows the new method. The dashed line shows the baseline.

::right::

| Method | Coverage | Mean time |
| --- | ---: | ---: |
| Baseline | 73% | 28 ms |
| New | 89% | 34 ms |

The new method finds 16 more answers per 100 queries and takes 6 ms longer on average.

::bottom::

The table shows results at the ten-result limit.

---
layout: two-cols
columnRatio: 0.55
---

# What the average conceals

The mean response time gives each request the same weight.

$$
\bar{x}=\frac{1}{n}\sum_{i=1}^{n}x_i
$$

Even a small change in the mean can hide a long wait for some users.

::right::

# How long do users wait?

| Measure | Baseline | New |
| --- | ---: | ---: |
| p50 latency | 24 ms | 29 ms |
| p95 latency | 46 ms | 63 ms |
| Mean | 28 ms | 34 ms |

At the 95th percentile, the gap grows to 17 ms.

---
layout: quote
author: Research notes
source: Systems & Evidence seminar
---

> The value of six milliseconds depends on the time a missed answer costs the person searching.

---
layout: code
---

# Can we recover those milliseconds?

```ts
const [documents, profile] = await Promise.all([
  retrieve(query),
  loadProfile(userId),
])
return rank(documents, profile)
```

If retrieval is independent of the user profile, the two requests can run in parallel. Measure the result before adopting the change.

---
layout: references
---

# What to save for the next run

1. **Query set.** Keep the 100 queries and their reference answers together.
2. **Run configuration.** Record the index revision and the ten-result limit.
3. **Request log.** Save each hit and its response time so the tail can be checked.

---
layout: end
---

# 16 more hits per 100 queries

The next test is whether parallel requests can narrow the 17 ms gap at the 95th percentile.
