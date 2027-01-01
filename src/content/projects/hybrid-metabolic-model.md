---
title: 'Hybrid neural-mechanistic model of Vibrio natriegens metabolism'
axis: 60
summary: 'Extending a neural-mechanistic genome-scale modelling approach from E. coli to V. natriegens — the fastest-growing known bacterium, and a host I helped characterise at the bench.'
repo: 'https://github.com/msherekar/hGSMM'
stack: ['Genome-scale metabolic models', 'Neural networks', 'COBRA', 'Python']
status: 'active'
year: 2025
featured: false
order: 5
---

## The problem

Genome-scale metabolic models encode what an organism's biochemistry can do, but they
predict poorly without extensive manual tuning. Faure et al. (*Nature Communications*,
2023) showed that coupling a neural network to the mechanistic model improves
predictive power for *E. coli*. *Vibrio natriegens* — faster-growing, increasingly used
as a production host — has no equivalent.

## Approach

Port the hybrid neural-mechanistic framework to *V. natriegens*, which means
reconstructing the metabolic model for the organism and retraining the neural component
against its growth data.

## Why this one

This project sits directly on the seam this whole site is about. I was a co-author on
the *Microbial Cell Factories* study evaluating *V. natriegens* as a recombinant protein
production host — so the organism whose metabolism is being modelled here is one I
worked with experimentally. The wet-lab knowledge is not decoration on the modelling;
it is what makes the model's assumptions checkable.
