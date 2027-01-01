---
title: 'Predicting CAR-T activity by fine-tuning protein language models'
axis: 85
summary: 'An independent implementation of a published CAR-T cytotoxicity prediction method whose authors released no code — fine-tuning ESM-2 on synthetically generated CAR sequences.'
repo: 'https://github.com/msherekar/CART'
paper: 'https://www.biorxiv.org/content/10.1101/2025.04.14.648747v1'
stack: ['ESM-2', 'PyTorch', 'Protein language models', 'Data augmentation']
status: 'complete'
year: 2025
featured: true
order: 3
---

## The problem

Chimeric antigen receptor design is bottlenecked by how expensive it is to measure
cytotoxicity. A 2025 BioRxiv preprint from Yoshida et al. proposed predicting activity
by fine-tuning protein language models on synthetically generated CAR sequences — a
genuinely useful idea, released without source code and without the underlying
cytotoxicity data.

## Approach

Rebuild the framework from the paper alone, then characterise where it is and is not
sensitive:

- Fine-tune **ESM-2** checkpoints from 8M through 3B parameters
- Generate CAR variants by **homologous domain recombination** to augment a small
  starting set
- Evaluate with k-fold cross-validation on Spearman correlation, Recall@K, and
  Precision@K
- Systematically sweep sequence diversity, model size, and training steps

## Result

Because the original cytotoxicity data was never released, exact reproduction of the
published numbers was never the goal. What the reimplementation provides is a working,
inspectable version of the method and an answer to the question the paper leaves open:
how much each knob — diversity, scale, training length — actually moves the metric.
