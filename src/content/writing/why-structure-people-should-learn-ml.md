---
title: 'What crystallography taught me about model evaluation'
description: 'Structural biologists spend years learning not to believe their own maps. That habit transfers to machine learning more directly than it might look.'
pubDate: 2026-08-02
tags: ['structural biology', 'machine learning', 'methods']
draft: true
---

> This is a placeholder post so the writing section has something to render.
> Replace or delete it — it will not appear in the built site while `draft: true`.

Every crystallographer learns, usually painfully, that a map can look convincing and
still be wrong. You learn to hold back a test set before you know that is what it is
called — R-free exists precisely because refining against all your data will happily
produce a model that fits beautifully and means nothing.

The habits transfer. Overfitting, held-out validation, the difference between a metric
improving and a result being real: these are not new ideas to someone who has argued
with a difference map at two in the morning.

<!-- TODO(Mukul): write this properly, or delete the file. -->
