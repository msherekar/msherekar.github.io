import { defineCollection, z } from 'astro:content';
import { glob, file } from 'astro/loaders';

const publications = defineCollection({
  loader: file('src/data/publications.json'),
  schema: z.object({
    id: z.string(),
    title: z.string(),
    authors: z.array(z.string()).min(1),
    journal: z.string(),
    journalFull: z.string(),
    year: z.number().int(),
    volume: z.string().optional(),
    pages: z.string().optional(),
    pmid: z.string(),
    doi: z.string().optional(),
    firstAuthor: z.boolean().default(false),
    role: z.string(),
    summary: z.string(),
    structures: z.array(z.string()).default([]),
  }),
});

const structures = defineCollection({
  loader: file('src/data/structures.json'),
  schema: z.object({
    id: z.string(),
    title: z.string(),
    method: z.string(),
    resolution: z.number().nullable(),
    organism: z.string(),
    deposited: z.string(),
    released: z.string(),
    publication: z.string(),
    note: z.string().optional(),
  }),
});

const positions = defineCollection({
  loader: file('src/data/positions.json'),
  schema: z.object({
    id: z.string(),
    role: z.string(),
    org: z.string(),
    orgNote: z.string().optional(),
    location: z.string().optional(),
    start: z.string(),
    end: z.string(),
    axis: z.enum(['wet', 'dry', 'hybrid']),
    description: z.string(),
    highlights: z.array(z.string()).default([]),
  }),
});

const education = defineCollection({
  loader: file('src/data/education.json'),
  schema: z.object({
    id: z.string(),
    degree: z.string(),
    field: z.string(),
    school: z.string(),
    location: z.string(),
    year: z.number().int(),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    // Position on the wet-lab <-> dry-lab axis, 0 = pure bench, 100 = pure compute.
    axis: z.number().int().min(0).max(100),
    summary: z.string(),
    repo: z.string().url().optional(),
    paper: z.string().url().optional(),
    stack: z.array(z.string()).default([]),
    status: z.enum(['active', 'complete', 'exploratory', 'archived']),
    year: z.number().int(),
    featured: z.boolean().default(false),
    order: z.number().int().default(99),
    draft: z.boolean().default(false),
  }),
});

const writing = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    canonical: z.string().url().optional(),
  }),
});

export const collections = { publications, structures, positions, education, projects, writing };
