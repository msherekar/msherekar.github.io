---
title: 'Gliaent — an MCP-based integrated analysis environment'
axis: 95
summary: 'A desktop bioinformatics workbench built on Model Context Protocol servers, with hybrid routing that sends deterministic work to local Python instead of through the model.'
repo: 'https://github.com/msherekar/ecosystem'
stack: ['MCP', 'Electron', 'React', 'TypeScript', 'Python']
status: 'active'
year: 2025
featured: true
order: 6
---

## The problem

Multi-omics analysis means stitching together RNA-seq, scRNA-seq, ATAC-seq, proteomics,
and imaging tools that were never designed to share a context. Wrapping them in an LLM
agent helps with discovery but introduces a new failure mode: routing deterministic
computation through a language model is slow, expensive, and non-reproducible.

## Approach

A modular architecture where each analysis domain is its own Model Context Protocol
server, coordinated by an agent layer:

- **Scalable MCP architecture** so new analysis techniques can be added without the
  agent losing unified access or context awareness
- **Hybrid routing** that decides whether a request should call a local Python function
  directly or go through LLM function calling — bypassing the model entirely for
  deterministic operations
- **Dynamic server discovery** so new analysis servers can be added, configured, and
  loaded with no changes to the core system
- Electron and React front end over the MCP backend

## Why the routing matters

The interesting design decision here is the one that uses *less* AI. A differential
expression calculation has exactly one correct answer and no need for a language model
in the path. Deciding which requests genuinely need the model — and building the system
so that choice is explicit rather than incidental — is what keeps the tool both fast
and reproducible.
