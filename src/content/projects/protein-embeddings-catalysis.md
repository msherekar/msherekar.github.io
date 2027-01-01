---
title: 'Protein representations for enzyme catalysis'
axis: 70
summary: 'A comparison of embedding strategies for protein–substrate interactions, aimed at building models that predict catalytic behaviour rather than just sequence similarity.'
repo: 'https://github.com/msherekar/Protein_Embeddings'
stack: ['Protein language models', 'PyTorch', 'Representation learning', 'Enzymology']
status: 'active'
year: 2025
featured: false
order: 4
---

## The problem

Whether a machine learning model can say anything useful about enzyme catalysis
depends almost entirely on how the protein is represented before the model ever sees
it. There is no single correct encoding, and the literature offers many with little
agreement on which suits catalysis specifically.

## Approach

Implement and compare embedding strategies for protein–substrate interactions,
following the framing in Harding-Larsen et al., *Biotechnology Advances* (2024), and
evaluate them against catalytic outcomes rather than generic benchmarks.

This is the project where fourteen years of enzymology stops being background and
starts being the thing that picks the representation — knowing which physical features
actually govern turnover is what separates a considered encoding from an arbitrary one.
