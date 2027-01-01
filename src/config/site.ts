// ─────────────────────────────────────────────────────────────────────────────
//  SITE CONTENT — edit your copy here. This is the single place for the text of
//  the site, apart from the research write-ups (src/content/research/).
//  Change a value, save, and the site updates.
// ─────────────────────────────────────────────────────────────────────────────

export const site = {
  name: "Arden Tsang",
  // The name in full: the title of the home page, and its browser tab.
  fullName: "Arden Si Heng Tsang",
  // Follows the full name, all of it in brackets because it is the same name again.
  // On the home page it is drawn from outlines (src/components/ChineseName.astro),
  // so no Chinese font is loaded.
  nameZh: "(曾善蘅)",
  // The line above the name on the home page.
  eyebrow: "Computational physics & machine learning",
  // The home hero paragraph. One sentence (or clause) per line for readability;
  // the lines are joined with single spaces at build time.
  // Proportion rule: this states what Arden is AT. The sections below are the
  // linked list, so don't enumerate the record or the quantum-gravity routes
  // here -- those live on their own pages (/research/gravity is offline for now).
  // NOTE: this string is rendered with set:html on the home page, so it may
  // contain a link. Keep any markup to a plain <a>.
  intro: [
    "I am doing the MASt in Astrophysics at Cambridge, after a BSc in Physics",
    "with Theoretical Physics at King's College London.",
    "I aim to understand what neural networks learn from physical systems,",
    "and use that to make AI safer and to find new physics.",
  ].join(" "),
  // The second paragraph: the statement of aims from the top of the CV,
  // with the technical-epistemics line folded in. Plain text. Set it to "" and
  // the paragraph disappears.
  aims: [
    "I want to steer powerful technologies toward understanding the cosmos, and to make sure that,",
    "as machines take on more of science, our understanding and oversight keep pace.",
    "To that end I work on technical epistemics for science, so that we can trust autonomous science",
    "and one day point it at the hardest problems: climate, alignment, quantum gravity.",
    "As an academic, I hope to lead research that brings physics to the study of intelligence",
    "and AI to theoretical physics, and to teach.",
    "Alongside research, I want to advise on the governance of machine-enabled science.",
  ].join(" "),
  // What I am doing now: the list on the home page, papers first. One entry per
  // point. Rendered with set:html, so an entry may hold a plain <a>.
  now: [
    '<a href="https://arxiv.org/abs/2603.24607">Physics at the Edge</a> (co-author, accepted for publication in EPJC) ' +
      "benchmarks quantised neural networks with EdgeAI for a neutrino experiment at King's. " +
      "I also build mechanistic interpretability tooling and quantum machine learning for it.",
    '<a href="https://chemrxiv.org/doi/full/10.26434/chemrxiv.15012403/v1">Continuous Metaheuristic Optimization of Carbon Nanoclusters</a> ' +
      "(joint first author, preprint) searches for their most stable structures with a particle swarm.",
    '<a href="https://openreview.net/forum?id=bg86hkkv7G">Verification Belongs in the Lab</a> (sole author), presented at the ' +
      "NeurIPS 2026 AI for Science workshop, is the paper behind Eden, the verification layer for automated laboratories that I run, " +
      'supported by a <a href="https://blog.cosmos-institute.org/p/announcing-80-new-cosmos-grantees">Cosmos Institute grant</a>.',
    '<a href="https://arxiv.org/abs/2612.45622">Pathways to Harm from AI in Satellite Systems</a> (co-author, preprint) analyses how AI ' +
      "in ground operations can cost operators control of a satellite constellation, even when a human approves every command. " +
      "I was a scientific advisor on the SPAR project behind it.",
    "For my Part III project, with Dr Alex Jenkins and Prof. Hiranya Peiris, I model the " +
      "gravitational-wave background from massive black hole binaries.",
  ],
  // Public contact address, written out in full under Contact.
  email: "arden.tsang@gmail.com",
  // The formatted CV, served from public/cv/.
  cv: "/cv/Arden_Tsang_CV.pdf",
};

// ── The papers, each shown as a printed sheet at the top of its page. `authors`
// and `lines` are rendered with set:html, so they may hold <b> and a plain <a>.
export interface Paper {
  title: string;
  href: string;
  authors: string;
  lines: string[];
}
export const papers = {
  edge: {
    title: "Physics at the Edge: Benchmarking Quantisation Techniques and the Edge TPU for Neutrino Interaction Recognition",
    href: "https://arxiv.org/abs/2603.24607",
    authors: "S. Vergani, <b>A. S. H. Tsang</b>, et al.",
    lines: [
      "Co-author. Accepted for publication in EPJC. arXiv:2603.24607",
      "Poster, AI for Science Conference, Alan Turing Institute, London, March 2026",
    ],
  },
  carbon: {
    title: "Continuous Metaheuristic Optimization of Carbon Nanoclusters: Global Minima and Finite-Temperature Thermodynamic Stability",
    href: "https://chemrxiv.org/doi/full/10.26434/chemrxiv.15012403/v1",
    authors: "<b>A. S. H. Tsang</b>, A. Kuchmina, C. de Tomas, et al.",
    lines: ["Joint first author. ChemRxiv preprint, November 2026"],
  },
  satellites: {
    title: "Pathways to Harm from AI in Satellite Systems: An Interdisciplinary Analysis for AI Safety and Space Governance",
    href: "https://arxiv.org/abs/2612.45622",
    authors: "A. Acker, C. Allen-Ede, L. Chambers, …, <b>A. S. H. Tsang</b>, …, S. Vergani",
    lines: [
      "Co-author. Preprint, December 2026. arXiv:2612.45622",
      "Written in SPAR, the Supervised Program for Alignment Research",
    ],
  },
  // Served from public/papers/. The filename is what lands in the reader's
  // downloads, so it carries the term the paper actually uses. Swap `href` for
  // the arXiv URL once it exists and the local copy can go.
  eden: {
    title: "Verification Belongs in the Lab: Scalable Oversight and Steering for Machine-Generated Science",
    href: "/papers/alethic-complexity.pdf",
    authors: "<b>Arden S. H. Tsang</b>",
    lines: [
      'Sole author. Poster at the <a href="https://ai4sciencecommunity.github.io/neurips26.html">AI for Science workshop, NeurIPS 2026</a>, Sydney, December 2026',
    ],
  },
} satisfies Record<string, Paper>;

export interface ResearchArea {
  slug: string;
  label: string;
  short: string; // compact label for the list of pages at the foot
  eyebrow?: string; // the line above the title: "Research Direction - …"
  paper?: keyof typeof papers; // the paper shown at the top of the page
  blurb: string;
  // true = taken off the live site. No page is built for it and it leaves the
  // home page and the menus, while its entry here and its write-up in
  // src/content/research/ stay in the repo. Delete the flag to bring it back.
  offline?: boolean;
}

// Order = display order on the home page and in the menus. Lead with the current
// focus; reorder freely. This is the full list, including anything offline; the
// site reads `researchAreas` below, which is the live subset.
const allResearchAreas: ResearchArea[] = [
  {
    slug: "neutrino",
    label: "Neutrinos & machine learning",
    short: "Neutrinos",
    eyebrow: "Baryogenesis",
    paper: "edge",
    blurb:
      "Machine learning that runs inside the detector: quantised CNNs, graph networks and interpretability for LArTPC triggers.",
  },
  {
    slug: "materials",
    label: "Computational molecular & materials physics",
    short: "Materials",
    eyebrow: "The Emergent Structure of Matter",
    paper: "carbon",
    blurb:
      "Stochastic search and DFT for carbon nanoclusters and atmospheric clusters.",
  },
  {
    slug: "ai",
    label: "Interpretability & AI safety",
    short: "AI safety",
    eyebrow: "Inside the Black Box",
    paper: "satellites",
    blurb:
      "Frontier AI carries a non-trivial chance of catastrophic outcomes, and the systems taking on the most consequential decisions are the ones we can least explain. I work on understanding them.",
  },
  {
    // Formerly "cosmology". OFFLINE for now: while it is, /research/gravity and
    // /research/cosmology both redirect to the home page (astro.config.mjs).
    // To restore: delete `offline` here and put the redirects back as noted there.
    offline: true,
    slug: "gravity",
    label: "Quantum gravity",
    short: "Gravity",
    eyebrow: "Genesis",
    blurb:
      "The routes to quantum gravity that make contact with data: cosmological correlators, holography, gravity from entropy, gravitationally induced entanglement.",
  },
];

// What the site builds and links: the home page, the menus and the
// /research/<slug> routes all read this.
export const researchAreas: ResearchArea[] = allResearchAreas.filter((a) => !a.offline);

// ── Eden — the venture (a standalone page at /eden, NOT a research direction).
// Thesis + problem + an honest status line; no named people, no unverified
// numbers (kept deliberately to what's safe to say in public).
export const eden = {
  slug: "eden",
  eyebrow: "What I'm building",
  title: "Eden",
  // Public artefacts linked from the /eden page header. The layer repository is
  // private; add it here when it opens.
  repo: {
    label: "The benchmark: contract, targets, scorer and harness",
    href: "https://github.com/ArdenTSH/verification-layer-benchmark",
  },
  // The grant, shown in the /eden header under the repository line. "Funded"
  // links the announcement that names me; the two names link the organisations
  // that run the programme together.
  funding: {
    announcement: "https://blog.cosmos-institute.org/p/announcing-80-new-cosmos-grantees",
    cosmos: "https://www.cosmos-institute.org/",
    fire: "https://www.fire.org/",
    programme: "AI x Truth-Seeking grant",
    // Plain text that follows the funding sentence in the same line. Delete it
    // and the line ends at the grant.
    after:
      "I was selected for SYNC 3.0, the eight-week venture programme of Founders at the University of Cambridge, in October 2026. I am invited to the Cosmos Symposium in Austin in February 2027.",
    // The grant card, shown once at the foot of the page. Remove this line and
    // the figure disappears; nothing else depends on it.
    card: "/images/cosmos-grant.jpg",
    cardAlt:
      "Cosmos Institute and FIRE grant card: Grounded Verification Benchmark, Arden Tsang, AI x Truth-Seeking grant winner.",
  },
  // What the home page says about it.
  teaser:
    "Scalable oversight for autonomous science. A model proposes the checks, a small trusted kernel decides, and the audited record that leaves is what steering a laboratory consumes.",
  // The /eden page header lead. Drawn from the paper's introduction.
  lead:
    "Machine-generated science has a verification bottleneck, and autonomous laboratories widen it, because a machine that runs experiments produces results and not only hypotheses. They also change what verification can be. Systems that check machine-generated claims work over the record as published, and a laboratory can do what literature cannot, which is perform the measurement that would settle the question. Eden takes verification of autonomous science to belong in the laboratory. Aletheia is the layer that does it.",
  // Section headings follow the paper. `parts` render as sub-sections: the first
  // follows the section's text directly, the rest stand on their own.
  sections: [
    {
      heading: "Alethic complexity",
      body: [
        "Alethic complexity is what it costs to turn what is true into what is known. Most of that cost sits after a result exists, in the observations, the adjudicative work and the trusted code that a verdict on it requires.",
        "The paper measures the trusted code, the observations in part, and the adjudicative work not yet. Eden builds that measurement as infrastructure.",
      ],
    },
    {
      heading: "The benchmark",
      body: [
        "In November 2023 an autonomous laboratory reported synthesising 41 new inorganic compounds in seventeen days. An independent re-examination of the deposited evidence disputed much of that record within months, and in January 2026 the original authors' correction adjudicated the claims one by one. The disagreement ran compound by compound, between deposited evidence and named rival explanations, and both adjudicating sources published their reasoning at that granularity, which is what supplies per-claim reference labels.",
        "The benchmark asks whether a verifier, given only the deposited evidence the expert panels held, independently reaches the findings they published. It supplies 95 targets across six groups, 55 from the evidence deposited with the original claims and 40 more from an analysis performed after the dispute. The deposits are public, so the record rebuilds and the grounding can be checked by the same criteria the benchmark applies to a verifier. An outside verifier needs none of this project's layer, models, primitives or code: it submits one file, and the same scorer and rubric that produced the results below produce its score.",
      ],
      parts: [
        {
          heading: "The verification contract",
          body: [
            "The contract fixes what counts as having checked a claim. A claim is one assertion about one compound together with the evidence deposited alongside it. A rival is an alternative account of that same evidence, which a verifier deciding for the claim would have to rule out.",
            "No verdict affirms a claim. A refutation cites evidence a third party can re-examine and an affirmation does not, so the grammar inherits the falsifiability asymmetry: a check refutes with a witness, or it abstains. Verification is only ever the emergent statement that every rival was refuted and nothing refuted the claim. Every verdict declares the conditions under which it holds, and a refutation counts only when an independent checker re-establishes it.",
          ],
        },
      ],
    },
    {
      heading: "Aletheia: the verification layer",
      body: [
        "The layer is built on the asymmetry of scalable oversight, that an overseer can be weaker than what it oversees when checking is cheaper than producing. So it separates proposing from deciding. A model writes checks and proposes rivals, and it is untrusted until a program sharing no code with it re-establishes the result.",
        "Proof assistants have the same shape: a kernel small enough to audit, proof terms that are re-checkable objects, and search procedures that may be arbitrary because nothing they produce is trusted until the kernel accepts it. Abstention is the default output, since unfalsified is the default condition of a claim, and an abstention carries a request for the evidence that would settle the question.",
      ],
      parts: [
        {
          heading: "The trusted base",
          body: [
            "What must be trusted is a set of libraries small enough to read: the functions a check may call to read evidence, the tests that decide whether a proposed rival is admissible, the methods that turn a hypothesis into a predicted observation, the methods that say how much observation separates two hypotheses, and one checker predicate per class of evidence. In Aletheia that comes to 2,164 lines of code.",
            "A record drawing on other instruments or other kinds of claim is adjudicated by adding entries. That is by design. These libraries should be expanded in versions, upheld openly, sourced communally, and remain human-legible.",
          ],
        },
      ],
    },
    {
      heading: "Results",
      body: [
        "Most of the 55 first-stage targets sit in one group that is largely earnable by restating the claim. The comparison carrying the weight is the 20 targets outside it, the ones the claim alone cannot reach. There the layer reaches 20; the unlayered baseline, given the same number of model calls and 2.4 times the layer's output tokens, reaches 15.",
        "The sharper result is about where verification has to happen. The second stage is scored against the pass or flag decisions of an external comparator. From the evidence available when the claims were made, no verifier reproduces those decisions, including the comparator itself. Granted the one analysis the layer asked for, a re-refinement of data already deposited, it agrees with the comparator on all 40 compounds.",
      ],
      parts: [
        {
          heading: "Steering",
          body: [
            "When the layer abstains it names the follow-up that would settle the question, committed in the same completion as the check, and what it names depends on what it already holds. Claims that had not been given the re-refinement asked for it in 75 of 79 cases. Claims that had been given it asked for it in 11 of 87, and asked instead for higher-resolution diffraction in 54.",
            "What the layer is shown to do here is decompose, seal, re-establish, and abstain with a request. Pricing a claim against a rival well enough for the price to decide anything is demonstrated as a mechanism and is not yet evaluated as a method.",
          ],
        },
        {
          heading: "Scalable oversight",
          body: [
            "What must be trusted for a refutation to count is 697 lines of code, standard library only, sharing no code with the layer or with the models that wrote the checks. It holds one predicate per class of evidence, so it grows with the number of evidence classes rather than the number of claims, and adding compounds adds none of it. The trusted code needed to adjudicate a fixed share of the record grows far more slowly than the record.",
          ],
        },
      ],
    },
    {
      heading: "Outlook",
      body: [
        "The measurements are one record. Three conjectures generalise them, and each is stated with what would refute it.",
      ],
      parts: [
        {
          heading: "The kernel",
          body: [
            "Every artifact the layer reads stands in for a measurement made under conditions the layer cannot check. Calibration, specimen identity, instrument state and specimen history enter as declared assumptions. A kernel for empirical claims would have to reach the experiment, where the only trusted kernel is nature itself, and an autonomous laboratory is what would put an experiment within a verifier's reach. The first conjecture is that such a kernel can be built at all. An argument that no empirical primitive can authenticate itself would refute it.",
          ],
        },
        {
          heading: "Scalability",
          body: [
            "The second conjecture is that the slow growth measured here holds wherever the record comes from: the cost of oversight tracks the variety of a record and not its volume. A domain in which the number of kinds of evidence grows with the number of claims would refute it.",
          ],
        },
        {
          heading: "The laboratory advantage",
          body: [
            "The third conjecture is that verification inside the laboratory reaches what verification over the published record cannot. It has a formal ancestor, since for causal graphs verifying a proposed answer is proven to need fewer interventions than finding one, and interventions are the resource an autonomous laboratory spends. If it holds, verifiers belong where the discriminating measurement can be run, and a verification layer becomes standard laboratory equipment rather than a stage of publication. Two findings would refute it: a domain in which the discriminating experiment costs more than the claim is worth, and a domain in which the published record suffices at scale.",
          ],
        },
        {
          heading: "Hypothesis generation",
          body: [
            "The proposer sits outside the trusted base and what it proposes is priced. For any admissible rival the trusted base returns the measurement that would separate it from the claim, so proposing becomes a search for the admissible alternative that costs the most to exclude. That objective is a number, so a proposer can be trained against it. Any hypothesis worth proposing contradicts something, which makes the rival slot an interface for hypothesis generation: a proposal may come from any system, is admitted and priced like any other, and is excluded from the verdict. High-throughput machine-generated science can therefore be used without being trusted. The open problem is an admission gate that holds against models that game it.",
          ],
        },
        {
          heading: "Representation",
          body: [
            "Aggregating into one row per claim cannot express that a verdict on one claim obliges a re-check of another. Which verdicts carry that obligation and how far it propagates is what a representation has to make computable, and it is the open question the typed-graph programmes are closest to answering.",
          ],
        },
        {
          heading: "Steering policies",
          body: [
            "Several claims stand open at once, each residual names a measurement, and a laboratory has one instrument. Choosing among residuals is an allocation problem this work leaves untouched, and the measurement budget should follow what a claim is worth rather than a fixed count per instance.",
            "The record a steering policy would train on is different in kind from the published literature, because it keeps what publication filters out: refutations, abstentions, and the rivals that survived. Failed syntheses have already outperformed human intuition as training data once. Whether a policy trained on an audited record steers better than one trained on the literature is a measurable question.",
          ],
        },
        {
          heading: "The libraries",
          body: [
            "This instance holds libraries for one class of measurement, so the libraries are where the architecture grows, and how they grow determines what the architecture is worth. They should be open source, versioned, and kept by the communities whose measurements they encode, the way mathematics keeps a shared library of formal proofs: a verdict cites the library version it was decided under, a library change names the verdicts it reopens, and what the trusted base contains is public in the same sense as the claims it judges. What is open is transfer, whether libraries of this shape carry from one domain to another.",
          ],
        },
        {
          heading: "Safety",
          body: [
            "An autonomous laboratory acts on its own results without waiting for review, so an interpretation determines what is synthesised next. The layer supplies what a safety policy needs and does not itself provide: a point at which a proposed action can be stopped, and the evidence trail on which stopping it can be justified. That matters most in areas such as biosecurity. Hazard models, containment and instrument state sit outside the layer. How an evidence-admission contract composes with an action-permission contract is open, and that composition decides whether an audited record can govern what a laboratory does next.",
          ],
        },
      ],
    },
    {
      heading: "Why this",
      body: [
        "Every research role I have taken has involved the same step, where a number coming off an instrument has to become a claim about the world. A trigger deciding in microseconds what to keep. A network asserting an energy no one will ever measure directly. A spectrum that either is, or is not, that molecule.",
        "A model that is confidently wrong looks the same as one that is right, until something checks. Automating that check is what makes automating the science worth doing. It is the same instinct that pulls me toward interpretability: get the legible structure out of a system rather than trust it because it sounds right.",
      ],
    },
  ],
};

export interface ContactLink {
  label: string;
  href: string;
}

// Profile links, listed under the e-mail address (mirrors the CV).
export const contactLinks: ContactLink[] = [
  { label: "Google Scholar", href: "https://scholar.google.co.uk/citations?user=yJ3dzdAAAAAJ&hl=en" },
  { label: "Inspire HEP", href: "https://inspirehep.net/authors/3136464" },
  { label: "ORCID", href: "https://orcid.org/0009-0008-0782-5394" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/arden-tsang-22224b2a0/" },
  { label: "GitHub", href: "https://github.com/ArdenTSH" },
];

// ── The drawings: what the label beside each one says. `caption` is the full
// text, `short` is the one for phones, and "{collision}" stands for the kind of
// collision on show. `colours` are the ways of colouring the drawing, each with
// the key that explains it; the page opens in the one named by `opens`. The
// colours themselves are set in the drawing (src/components/*Field.astro), so a
// new colour has to be changed in both places.
export interface Drawing {
  caption: string;
  short: string;
  opens?: string;
  colours?: { name: string; mode: string; key?: { name: string; colour: string }[] }[];
  detector?: { hide: string; show: string };
  next?: string;
}
export const drawings: Record<string, Drawing> = {
  neutrino: {
    caption:
      "Sketch of neutrino interactions in liquid argon. The pale copy is the charge collected at the readout plane. Drag to turn it",
    short: "Neutrinos in liquid argon",
    opens: "type",
    colours: [
      {
        name: "By particle",
        mode: "type",
        key: [
          { name: "muons and pions", colour: "#1f6a74" },
          { name: "protons", colour: "#2f4886" },
          { name: "showers", colour: "#a23a2a" },
          { name: "knock-on electrons", colour: "#86660f" },
          { name: "muon-decay electrons", colour: "#b0531a" },
        ],
      },
      {
        name: "By track or shower",
        mode: "topology",
        key: [
          { name: "tracks", colour: "#2f4886" },
          { name: "showers", colour: "#a23a2a" },
        ],
      },
      { name: "Off", mode: "plain" },
    ],
  },
  materials: {
    caption: "A particle swarm looking for the lowest point of an energy landscape",
    short: "A swarm looking for the lowest point",
    opens: "off",
    colours: [
      {
        name: "By depth",
        mode: "depth",
        key: [
          { name: "high", colour: "#c6e296" },
          { name: "low", colour: "#0c1a3c" },
        ],
      },
      { name: "Off", mode: "off" },
    ],
  },
  ai: {
    caption: "Coarse-graining: detail is averaged away from right to left",
    short: "Coarse-graining, right to left",
  },
  eden: {
    caption: "CERN for AI. {collision}. Drag to turn",
    short: "CERN for AI. {collision}",
    opens: "colourful",
    colours: [
      {
        name: "By momentum",
        mode: "colourful",
        key: [
          { name: "low momentum", colour: "hsl(220, 54%, 32%)" },
          { name: "high momentum", colour: "hsl(10, 54%, 32%)" },
        ],
      },
      {
        name: "By particle",
        mode: "quiet",
        key: [
          { name: "leptons", colour: "#a23a2a" },
          { name: "photons", colour: "#3d7446" },
          { name: "jets", colour: "hsl(40, 62%, 34%)" },
          { name: "other hadrons", colour: "hsl(206, 40%, 36%)" },
        ],
      },
      { name: "Off", mode: "muted" },
    ],
    detector: { hide: "Hide detector", show: "Show detector" },
    next: "New collision",
  },
};
