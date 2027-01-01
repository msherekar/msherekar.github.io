---
title: 'Reproducible pipelines for bulk RNA-seq and ATAC-seq'
axis: 80
summary: 'Two end-to-end workflow packages — Snakemake for bulk RNA-seq from FASTQ through pathway enrichment, and a containerised, cloud-capable ATAC-seq pipeline.'
repo: 'https://github.com/msherekar/bulkRNASeq'
stack: ['Snakemake', 'Docker', 'AWS', 'HISAT2', 'MACS2', 'GSEApy']
status: 'complete'
year: 2025
featured: false
order: 8
---

## Why pipelines

Most of the actual work in omics is not the model at the end — it is getting from raw
reads to a matrix you trust, the same way, twice. These two packages exist so that
step stops being the bottleneck.

## Bulk RNA-seq — [bulkRNASeq](https://github.com/msherekar/bulkRNASeq)

A Snakemake workflow running FASTQ to biological interpretation:

- Quality control with FastQC
- Alignment with HISAT2, quantification with Kallisto
- Gene-level counting with featureCounts
- Differential expression, then GO enrichment via GSEApy
- Automated report generation, orchestrated end to end by Snakemake

## ATAC-seq — [ATAC-Seq](https://github.com/msherekar/ATAC-Seq)

An end-to-end chromatin accessibility pipeline built for cloud execution:

- Cutadapt trimming, quality filtering, Bowtie2/BWA alignment, duplicate removal
- **Tn5 shift correction** and MACS2 peak calling
- AWS integration and S3 transfer for cloud processing, ENCODE data fetching
- Docker images for reproducible environments, with an automated test framework

## Related

[DEGCNN](https://github.com/msherekar/DEGCNN) reproduces the DEGNext CNN approach of
Kakati et al. for classifying differentially expressed genes, and shares the RNA-seq
preprocessing lineage above.
