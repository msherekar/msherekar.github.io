---
title: 'Class imbalance in mammography CNN evaluation'
axis: 90
summary: 'ORISE fellowship work at the FDA on how imbalanced mammography datasets distort CNN training and evaluation, and what preprocessing and cost-sensitive strategies recover.'
repo: 'https://github.com/msherekar/Mammography'
stack: ['ConvNeXt', 'PyTorch', 'Transfer learning', 'Medical imaging']
status: 'complete'
year: 2024
featured: false
order: 7
---

## The problem

Mammography datasets are heavily imbalanced — the positive class is rare, which is
exactly what makes the task medically important and statistically awkward. A model can
score well on aggregate accuracy while being useless at the thing it exists to do. For
a regulator evaluating these algorithms, understanding that gap is the whole point.

## Approach

- Built preprocessing pipelines integrating **real and synthetic** mammography datasets
  to improve CNN robustness and generalisation
- Ran transfer-learning experiments with **ConvNeXtV1**, applying image augmentation,
  weighted sampling, and cost-sensitive learning
- Evaluated with ROC-AUC, confusion matrices, and uncertainty analysis rather than
  accuracy alone
- Documented the pipeline for reproducibility

## Context

Carried out as an ORISE Research Fellow at the U.S. Food and Drug Administration,
where the question is not "can we make this number go up" but "would we believe this
number if a manufacturer reported it".
