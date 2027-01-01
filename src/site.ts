export const site = {
  name: 'Mukul Sherekar',
  initials: 'MS',
  role: 'Protein biochemist & AI engineer',
  tagline:
    'Fourteen years at the bench solving protein structures, now pointing that same structural intuition at machine learning for protein design.',
  description:
    'Mukul Sherekar — protein biochemist and AI/ML engineer. Four PDB depositions, five publications, and machine learning applied to protein design and multi-omics.',
  url: 'https://msherekar.github.io',
  email: 'mukulsherekar@gmail.com',
  cv: '/assets/documents/Bioinformatics_07262025.pdf',
  ogImage: '/og.png',
} as const;

export const socials = [
  { label: 'GitHub', href: 'https://github.com/msherekar', handle: '@msherekar' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/mukulsherekar', handle: 'mukulsherekar' },
  {
    label: 'Google Scholar',
    href: 'https://scholar.google.com/citations?user=kF57U7AAAAAJ&hl=en',
    handle: 'Publications',
  },
  {
    label: 'PubMed',
    href: 'https://pubmed.ncbi.nlm.nih.gov/?term=Sherekar+M%5BAuthor%5D',
    handle: 'Sherekar M',
  },
  { label: 'RCSB PDB', href: 'https://www.rcsb.org/search?request=%7B%22query%22%3A%7B%22type%22%3A%22terminal%22%2C%22service%22%3A%22full_text%22%2C%22parameters%22%3A%7B%22value%22%3A%22Sherekar%22%7D%7D%2C%22return_type%22%3A%22entry%22%7D', handle: '4 depositions' },
] as const;

export const nav = [
  { label: 'Work', href: '/work' },
  { label: 'Publications', href: '/publications' },
  { label: 'About', href: '/about' },
  { label: 'Writing', href: '/writing' },
  { label: 'Contact', href: '/contact' },
] as const;
