export type PaperDomain =
  | 'physics'
  | 'biology'
  | 'quantum'
  | 'ai'
  | 'economics'
  | 'math'
  | 'general';

export type VisualEngineType =
  | 'wave-interference'
  | 'molecular-fold'
  | 'pipeline-flow'
  | 'metric-race'
  | 'network-graph'
  | 'diffusion-field'
  | 'attention-matrix'
  | 'impact-constellation';

export interface IngestedPaper {
  id: string;
  sourceLabel: string;
  title: string;
  authors: string[];
  year: number;
  venue: string;
  abstract: string;
  url?: string;
  citationCount?: number;
  topics: string[];
  domain: PaperDomain;
}

export interface PaperSearchHit {
  id: string;
  title: string;
  authors: string;
  year: number;
  venue: string;
  doi?: string;
  arxivId?: string;
  citations: number;
}

export interface AnimatedSceneSpec {
  id: string;
  stepNumber: number;
  role: 'problem' | 'mechanism' | 'evidence' | 'architecture' | 'impact';
  title: string;
  subtitle: string;
  durationSec: number;
  visualEngine: VisualEngineType;
  accentHex: string;
  narration: string;
  equationLatex?: string;
  keyNodes: string[];
  metrics: Array<{ label: string; value: number; unit?: string; isProposed?: boolean }>;
  levels: {
    kid: string;
    plain: string;
    undergrad: string;
    scientist: string;
  };
  sourceExcerpt: string;
}

export interface GeneratedAnimationPlan {
  paper: IngestedPaper;
  accentHex: string;
  tagline: string;
  generatedBy: 'instant' | 'ai-byok';
  scenes: AnimatedSceneSpec[];
  manimCode: string;
  motionMd: string;
  hyperframesHtml: string;
}

export const CROSS_DOMAIN_PRESETS: Array<{
  label: string;
  field: string;
  emoji: string;
  query: string;
  paper: IngestedPaper;
}> = [
  {
    label: 'LIGO Gravitational Waves',
    field: 'Physics',
    emoji: '🌌',
    query: '1602.03837',
    paper: {
      id: 'arxiv:1602.03837',
      sourceLabel: 'arXiv:1602.03837',
      title: 'Observation of Gravitational Waves from a Binary Black Hole Merger',
      authors: ['B. P. Abbott', 'R. Abbott', 'T. D. Abbott', 'LIGO Scientific Collaboration'],
      year: 2016,
      venue: 'Physical Review Letters',
      url: 'https://arxiv.org/abs/1602.03837',
      citationCount: 16400,
      topics: ['Gravitational Waves', 'General Relativity', 'Binary Black Holes', 'Laser Interferometry'],
      domain: 'physics',
      abstract:
        'On September 14, 2015, the two detectors of the Laser Interferometer Gravitational-Wave Observatory simultaneously observed a transient gravitational-wave signal sweeping upward in frequency from 35 to 250 Hz with a peak strain of 1.0e-21. The signal matches the waveform predicted by general relativity for the inspiral and merger of a pair of black holes of 36 and 29 solar masses located 1.3 billion light-years away, radiating 3.0 solar masses in gravitational waves with a significance greater than 5.1 sigma.',
    },
  },
  {
    label: 'AlphaFold 2',
    field: 'Biology',
    emoji: '🧬',
    query: '10.1038/s41586-021-03819-2',
    paper: {
      id: 'doi:10.1038/s41586-021-03819-2',
      sourceLabel: 'Nature · DOI 10.1038/s41586-021-03819-2',
      title: 'Highly accurate protein structure prediction with AlphaFold',
      authors: ['John Jumper', 'Richard Evans', 'Alexander Pritzel', 'Demis Hassabis', 'et al.'],
      year: 2021,
      venue: 'Nature',
      url: 'https://doi.org/10.1038/s41586-021-03819-2',
      citationCount: 52100,
      topics: ['Protein Folding', 'Structural Biology', 'Evoformer', '3D Equivariance'],
      domain: 'biology',
      abstract:
        'Proteins are essential to life, and understanding their structure can facilitate a mechanistic understanding of their function. In CASP14, AlphaFold predicted three-dimensional atomic protein structures directly from amino acid sequences with a median backbone accuracy of 0.96 Angstrom RMSD95 compared to 2.8 Angstrom for the next best method. The neural network jointly embeds multiple sequence alignments and pairwise residue geometries through an iterative Evoformer and equivariant Structure Module.',
    },
  },
  {
    label: 'CRISPR-Cas9 Gene Editing',
    field: 'Biotech',
    emoji: '✂️',
    query: '10.1126/science.1225829',
    paper: {
      id: 'doi:10.1126/science.1225829',
      sourceLabel: 'Science · DOI 10.1126/science.1225829',
      title: 'A Programmable Dual-RNA-Guided DNA Endonuclease in Adaptive Bacterial Immunity',
      authors: ['Martin Jinek', 'Krzysztof Chylinski', 'Ines Fonfara', 'Emmanuelle Charpentier', 'Jennifer A. Doudna'],
      year: 2012,
      venue: 'Science',
      url: 'https://doi.org/10.1126/science.1225829',
      citationCount: 21500,
      topics: ['CRISPR-Cas9', 'Gene Editing', 'RNA-Guided Endonuclease', 'Molecular Biology'],
      domain: 'biology',
      abstract:
        'Clustered regularly interspaced short palindromic repeats (CRISPR) provide bacteria with adaptive immunity against viruses. We demonstrate that the Cas9 endonuclease can be programmed with a single chimeric guide RNA (sgRNA) engineered by fusing crRNA and tracrRNA to cleave virtually any double-stranded DNA sequence adjacent to a short PAM motif with high specificity, enabling programmable site-specific genome engineering.',
    },
  },
  {
    label: 'Quantum Supremacy',
    field: 'Quantum',
    emoji: '⚛️',
    query: '1910.11333',
    paper: {
      id: 'arxiv:1910.11333',
      sourceLabel: 'arXiv:1910.11333',
      title: 'Quantum supremacy using a programmable superconducting processor',
      authors: ['Frank Arute', 'Kunal Arya', 'Ryan Babbush', 'John M. Martinis', 'et al.'],
      year: 2019,
      venue: 'Nature',
      url: 'https://arxiv.org/abs/1910.11333',
      citationCount: 9800,
      topics: ['Quantum Computing', 'Superconducting Qubits', 'Random Circuit Sampling', 'Hilbert Space'],
      domain: 'quantum',
      abstract:
        'Using the programmable Sycamore processor with 53 functional superconducting qubits spanning a computational state space of dimension 2^53 (~10^16), we sample the output of a pseudo-random quantum circuit one million times in 200 seconds. Our benchmarks show that the equivalent verification task on a state-of-the-art classical supercomputer would require days to thousands of years, crossing an experimental milestone in quantum computational advantage.',
    },
  },
  {
    label: 'DDPM Diffusion Models',
    field: 'Generative AI',
    emoji: '🌊',
    query: '2006.11239',
    paper: {
      id: 'arxiv:2006.11239',
      sourceLabel: 'arXiv:2006.11239',
      title: 'Denoising Diffusion Probabilistic Models',
      authors: ['Jonathan Ho', 'Ajay Jain', 'Pieter Abbeel'],
      year: 2020,
      venue: 'NeurIPS 2020',
      url: 'https://arxiv.org/abs/2006.11239',
      citationCount: 24300,
      topics: ['Diffusion Models', 'Score Matching', 'Image Generation', 'Markov Chain'],
      domain: 'ai',
      abstract:
        'We present high quality image synthesis results using diffusion probabilistic models inspired by nonequilibrium thermodynamics. By progressively adding Gaussian noise across 1000 forward steps and training a U-Net to predict the added noise via a simplified reweighted variational objective, our model achieves a state-of-the-art FID score of 3.17 on CIFAR-10 and generates sharp 256x256 images via iterative reverse denoising.',
    },
  },
  {
    label: 'PageRank Web Graph',
    field: 'Networks / CS',
    emoji: '🕸️',
    query: '10.1016/s0169-7552(98)00110-x',
    paper: {
      id: 'doi:10.1016/s0169-7552(98)00110-x',
      sourceLabel: 'WWW7 · Stanford 1998',
      title: 'The Anatomy of a Large-Scale Hypertextual Web Search Engine',
      authors: ['Sergey Brin', 'Lawrence Page'],
      year: 1998,
      venue: 'Computer Networks & ISDN Systems',
      url: 'https://doi.org/10.1016/s0169-7552(98)00110-x',
      citationCount: 28900,
      topics: ['PageRank', 'Information Retrieval', 'Web Graph', 'Eigenvector Centrality'],
      domain: 'economics',
      abstract:
        'We present Google, a prototype large-scale search engine exploiting the hyperlink graph structure of the World Wide Web. By modeling a random surfer with damping factor 0.85 across 24 million web pages, PageRank computes global importance as the principal eigenvector of the link transition matrix, dramatically outperforming pure keyword frequency matching in relevance and spam resistance.',
    },
  },
];

export function detectDomain(text: string, topics: string[] = []): PaperDomain {
  const blob = `${text} ${topics.join(' ')}`.toLowerCase();
  const scores: Record<Exclude<PaperDomain, 'general'>, number> = {
    ai: (blob.match(/\b(neural|transformer|diffusion|reinforcement|language model|llm|deep learning|machine learning|computer vision|image classification|zero-shot|pre-?training|contrastive|attention|embedding|gradient descent|cnn|imagenet|natural language)\b/g) ?? []).length,
    quantum: (blob.match(/\b(quantum|qubit|qubits|entanglement|hilbert|superconducting|decoherence|sycamore)\b/g) ?? []).length,
    physics: (blob.match(/\b(gravitational|black hole|relativity|interferometer|photon|particle physics|cosmology|astrophysics|thermodynamics|fluid dynamics|laser|plasma|ligo)\b/g) ?? []).length,
    biology: (blob.match(/\b(protein|proteins|dna|rna|crispr|genome|genomic|cellular|clinical|cancer|molecule|molecular|enzyme|biology|biological|drug|vaccine|medicine|endonuclease|amino acid|casp14)\b/g) ?? []).length,
    economics: (blob.match(/\b(market|economics|economic|inflation|game theory|auction|pricing|pagerank|hyperlink|web search|finance|equilibrium|fiscal|monetary)\b/g) ?? []).length,
    math: (blob.match(/\b(theorem|proof|riemannian|topology|prime number|algebraic|combinatorics|differential equation|conjecture|cohomology)\b/g) ?? []).length,
  };

  let best: PaperDomain = 'general';
  let bestScore = 0;
  for (const [domain, score] of Object.entries(scores) as Array<[Exclude<PaperDomain, 'general'>, number]>) {
    if (score > bestScore) {
      bestScore = score;
      best = domain;
    }
  }
  return best;
}

function reconstructAbstract(inverted: Record<string, number[]> | null | undefined): string {
  if (!inverted) return '';
  const words: string[] = [];
  for (const [word, positions] of Object.entries(inverted)) {
    for (const pos of positions) {
      words[pos] = word;
    }
  }
  return words.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
}

export function extractArxivId(input: string): string | null {
  const trimmed = input.trim();
  // Match URLs like https://arxiv.org/abs/1706.03762v5 or bare IDs like 1706.03762 or quant-ph/0001001
  const urlMatch = trimmed.match(/arxiv\.org\/(?:abs|pdf|html)\/([a-z\-]+\/\d{7}|\d{4}\.\d{4,5})(?:v\d+)?/i);
  if (urlMatch) return urlMatch[1];
  const bareNew = trimmed.match(/^(?:arxiv:)?(\d{4}\.\d{4,5})(?:v\d+)?$/i);
  if (bareNew) return bareNew[1];
  const bareOld = trimmed.match(/^(?:arxiv:)?([a-z\-]+\/\d{7})(?:v\d+)?$/i);
  if (bareOld) return bareOld[1];
  return null;
}

export function extractDoi(input: string): string | null {
  const trimmed = input.trim();
  const match = trimmed.match(/(?:doi\.org\/|doi:)?(10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+)/i);
  return match ? match[1].replace(/[.,;]$/, '') : null;
}

async function fetchOpenAlexByDoi(doi: string): Promise<IngestedPaper | null> {
  const url = `https://api.openalex.org/works/https://doi.org/${encodeURIComponent(doi)}`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const d = await res.json();
  const abstract = reconstructAbstract(d.abstract_inverted_index);
  const topics: string[] = (d.topics ?? [])
    .slice(0, 5)
    .map((t: { display_name?: string }) => t.display_name)
    .filter(Boolean);
  const title: string = d.title || d.display_name || doi;
  const authors: string[] = (d.authorships ?? [])
    .slice(0, 6)
    .map((a: { author?: { display_name?: string } }) => a.author?.display_name)
    .filter(Boolean);

  return {
    id: d.id || `doi:${doi}`,
    sourceLabel: doi.startsWith('10.48550/arXiv.') ? `arXiv:${doi.replace('10.48550/arXiv.', '')}` : `DOI ${doi}`,
    title,
    authors: authors.length ? authors : ['Research Authors'],
    year: d.publication_year || new Date().getFullYear(),
    venue: d.primary_location?.source?.display_name || 'Scientific Publication',
    abstract: abstract || `${title}. Topics: ${topics.join(', ')}.`,
    url: d.primary_location?.landing_page_url || `https://doi.org/${doi}`,
    citationCount: d.cited_by_count,
    topics,
    domain: detectDomain(`${title} ${abstract}`, topics),
  };
}

async function fetchSemanticScholarByArxiv(arxivId: string): Promise<IngestedPaper | null> {
  const fields = 'title,abstract,authors,year,venue,fieldsOfStudy,tldr,citationCount';
  const res = await fetch(
    `https://api.semanticscholar.org/graph/v1/paper/ARXIV:${encodeURIComponent(arxivId)}?fields=${fields}`
  );
  if (!res.ok) return null;
  const d = await res.json();
  const title = d.title || `arXiv:${arxivId}`;
  const abstract = d.abstract || d.tldr?.text || '';
  const topics: string[] = d.fieldsOfStudy ?? [];
  const authors: string[] = (d.authors ?? [])
    .slice(0, 6)
    .map((a: { name?: string }) => a.name)
    .filter(Boolean);

  return {
    id: `arxiv:${arxivId}`,
    sourceLabel: `arXiv:${arxivId}`,
    title,
    authors: authors.length ? authors : ['arXiv Authors'],
    year: d.year || new Date().getFullYear(),
    venue: d.venue || 'arXiv Preprint',
    abstract: abstract || `${title}.`,
    url: `https://arxiv.org/abs/${arxivId}`,
    citationCount: d.citationCount,
    topics,
    domain: detectDomain(`${title} ${abstract}`, topics),
  };
}

export async function searchPapersOpenAlex(query: string): Promise<PaperSearchHit[]> {
  const res = await fetch(
    `https://api.openalex.org/works?search=${encodeURIComponent(query)}&per-page=5&sort=cited_by_count:desc`
  );
  if (!res.ok) return [];
  const data = await res.json();
  return (data.results ?? []).map((w: Record<string, unknown>) => {
    const authorships = (w.authorships as Array<{ author?: { display_name?: string } }>) ?? [];
    const authorStr =
      authorships
        .slice(0, 3)
        .map((a) => a.author?.display_name)
        .filter(Boolean)
        .join(', ') + (authorships.length > 3 ? ' et al.' : '');
    const doiRaw = typeof w.doi === 'string' ? w.doi.replace('https://doi.org/', '') : undefined;
    const arxivId =
      doiRaw && doiRaw.startsWith('10.48550/arXiv.')
        ? doiRaw.replace('10.48550/arXiv.', '')
        : undefined;
    const primaryLoc = w.primary_location as { source?: { display_name?: string } } | undefined;
    return {
      id: String(w.id ?? Math.random()),
      title: String(w.title ?? w.display_name ?? 'Untitled Paper'),
      authors: authorStr || 'Unknown Authors',
      year: Number(w.publication_year ?? 2024),
      venue: primaryLoc?.source?.display_name || 'Preprint / Journal',
      doi: doiRaw,
      arxivId,
      citations: Number(w.cited_by_count ?? 0),
    };
  });
}

export async function ingestPaperFromInput(rawInput: string): Promise<IngestedPaper> {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error('Paste an arXiv URL/ID, DOI, paper title, or paper text.');
  }

  // 1. Check built-in presets first for instant offline reliability
  const preset = CROSS_DOMAIN_PRESETS.find(
    (p) => p.query.toLowerCase() === trimmed.toLowerCase()
  );
  if (preset) return preset.paper;

  // 2. arXiv URL or ID (OpenAlex first — CORS-clean & generous limits; Semantic Scholar fallback only if needed)
  const arxivId = extractArxivId(trimmed);
  if (arxivId) {
    const oaPaper = await fetchOpenAlexByDoi(`10.48550/arXiv.${arxivId}`).catch(() => null);
    if (oaPaper && oaPaper.abstract.length > 80) {
      return oaPaper;
    }
    const s2Paper = await fetchSemanticScholarByArxiv(arxivId).catch(() => null);
    if (s2Paper) {
      return {
        ...s2Paper,
        topics: oaPaper?.topics?.length ? oaPaper.topics : s2Paper.topics,
        citationCount: oaPaper?.citationCount ?? s2Paper.citationCount,
      };
    }
    if (oaPaper) return oaPaper;
    throw new Error(`Could not fetch arXiv:${arxivId}. Try pasting the paper abstract directly!`);
  }

  // 3. Any DOI (Nature, Science, NEJM, Economics, IEEE, etc.)
  const doi = extractDoi(trimmed);
  if (doi) {
    const oaPaper = await fetchOpenAlexByDoi(doi);
    if (oaPaper) return oaPaper;
    throw new Error(`Could not resolve DOI ${doi}. Try searching by title or pasting the abstract.`);
  }

  // 4. Long pasted text / abstract (> 140 chars or multi-line)
  if (trimmed.length > 140 || trimmed.includes('\n')) {
    const lines = trimmed
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const title = lines[0].length < 160 && lines.length > 1 ? lines[0] : 'Custom Research Paper';
    const abstract = lines.length > 1 && lines[0].length < 160 ? lines.slice(1).join(' ') : trimmed;
    const domain = detectDomain(`${title} ${abstract}`);
    return {
      id: `custom:${Date.now()}`,
      sourceLabel: 'Custom Pasted Paper',
      title,
      authors: ['Pasted Manuscript'],
      year: new Date().getFullYear(),
      venue: 'Custom Text Input',
      abstract,
      topics: [domain.toUpperCase(), 'Visual Storyboard'],
      domain,
    };
  }

  // 5. Short query -> Search OpenAlex and load top hit
  const hits = await searchPapersOpenAlex(trimmed);
  if (hits.length > 0 && hits[0].doi) {
    const loaded = await fetchOpenAlexByDoi(hits[0].doi);
    if (loaded) return loaded;
  }
  throw new Error(
    `No paper found for "${trimmed}". Paste an arXiv ID (e.g. 1602.03837), DOI, or raw abstract.`
  );
}
