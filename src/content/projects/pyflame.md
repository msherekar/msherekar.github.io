---
title: 'PyFlame — a native tensor library for the Cerebras WSE'
axis: 100
summary: 'A Python-first tensor computation library targeting the Cerebras Wafer-Scale Engine, with lazy evaluation and automatic CSL kernel generation.'
repo: 'https://github.com/msherekar/PyFlame'
stack: ['C++', 'Python', 'CSL', 'Cerebras WSE', 'Compilers']
status: 'exploratory'
year: 2026
featured: false
order: 9
---

## The problem

Deep learning tooling is built around one vendor's accelerator. Running workloads on
specialised hardware like the Cerebras Wafer-Scale Engine usually means forcing
general-purpose frameworks onto an architecture they were never designed for, and
paying for the mismatch in throughput and developer experience.

## Approach

PyFlame is a tensor computation library designed natively for the WSE rather than
ported onto it:

- **Lazy evaluation** — computation graphs are built lazily and executed on demand
- **Automatic CSL code generation** — optimised kernels emitted for the target
  architecture rather than hand-written
- **Python-first API** familiar to anyone coming from the PyTorch world

Currently pre-release alpha; the APIs are still moving.

## Why it is here

This one is the furthest from biology on the page, and that is the point. Writing a
tensor library and a code generator is a different kind of engineering from training
models with one — it is the part of the stack most ML practitioners treat as a black
box.

Developed in collaboration with [OA Quantum Labs](https://oaqlabs.com).
