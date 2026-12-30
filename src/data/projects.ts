/**
 * Featured project case studies.
 *
 * VERIFICATION POLICY
 * Every metric in this file was read out of the repository it describes, at the
 * commit cloned on 25 Dec 2026. `metricsVerified` records where each number came
 * from. `limitations` records what the repository does NOT demonstrate; these are
 * deliberate and must not be removed to make a project look stronger.
 *
 * No project in this file claims users, customers, revenue or production traffic.
 */
import type { SceneName } from '@/three/scenes';

export type CaseStudyMetric = {
  label: string;
  value: string;
  note?: string;
};

/** A real screenshot committed to the project's repository, cropped to 16:10. */
export type ProjectMedia = { file: string; width: number; alt: string; caption: string };

/** Paired measurements that exist in the repository. `max` fixes the bar scale when it is not relative. */
export type ComparisonData = {
  title: string;
  before: string;
  after: string;
  rows: {
    label: string;
    before: { amount: number; text: string };
    after: { amount: number; text: string };
    change: string;
    max?: number;
  }[];
  source: string;
};

/** Copied verbatim from the public repository; `path` is linked so it can be checked. */
export type CodeSnippet = { path: string; lang: 'python' | 'sql'; note: string; code: string };

export type Project = {
  slug: string;
  name: string;
  tagline: string;
  category: string;
  period: string;
  /** A 3D illustration of how the project works, for the projects that lead the page. */
  visual?: { scene: SceneName; layout: 'banner' | 'split' | 'stack' | 'panorama'; caption: string };
  repo: string;
  liveUrl?: string;
  liveLabel?: string;
  status: 'Prototype' | 'Working system' | 'Research build' | 'Hackathon build';
  stack: string[];
  /** Pipeline stages in order, condensed from the architecture below. */
  flow: string[];
  /** 1. What problem it solves. */
  problem: string;
  /** 2. Why the problem matters. */
  why: string;
  /** 3. What was personally built. */
  built: string[];
  /** 4. System architecture, as an ASCII diagram from the repo or derived from source. */
  architecture: { caption: string; diagram: string };
  /** 6. Important implementation decisions. */
  decisions: { title: string; body: string }[];
  /** 7 + 8. Engineering challenges and how they were addressed. */
  challenges: { challenge: string; resolution: string }[];
  /** 9. Measured results. */
  metrics: CaseStudyMetric[];
  metricsVerified: string;
  media?: ProjectMedia[];
  comparisons?: ComparisonData[];
  snippet?: CodeSnippet;
  /** 10. What could be improved next. */
  next: string[];
  limitations: string[];
};

export const projects: Project[] = [
  {
    slug: 'tenderlens',
    name: 'TenderLens',
    tagline:
      'Tells an MSME whether it can legally bid on a government tender, and shows the exact line on the exact page behind every answer.',
    category: 'Agentic AI · Document Intelligence · AWS',
    period: 'Oct 2026',
    repo: 'https://github.com/ari2612sarkar/tenderlens',
    liveUrl:
      'https://partyrock.aws/u/soviet1991/OCmIbF0Qg/TenderLens-Lite%253A-Government-Bid-Eligibility-Checker',
    liveLabel: 'TenderLens Lite (PartyRock)',
    status: 'Working system',
    stack: [
      'Python 3.12',
      'AWS Lambda',
      'Step Functions',
      'Amazon Bedrock',
      'Claude',
      'DynamoDB',
      'S3',
      'Textract',
      'AWS CDK',
      'React',
      'TypeScript',
      'Tailwind',
    ],
    visual: {
      scene: 'tenderlens',
      layout: 'banner',
      caption:
        'Two agents quote exact lines from the tender. Code checks every quote against its page before a rule reads it.',
    },
    flow: ['Extract text', 'Two agents', 'Verify quotes', 'Apply rules', 'Report'],
    problem:
      'A government tender on GeM or CPPP is a 10–200 page bilingual PDF with the eligibility rules (turnover thresholds, similar-work experience, certifications, MSE and startup exemptions) buried in annexures and boilerplate. A small firm has to read all of it just to learn whether it is allowed to bid.',
    why:
      'India procures at very large scale through GeM and CPPP with explicit preferences for micro and small enterprises: EMD exemptions and relaxed turnover and experience criteria. Those preferences only help a firm that can find them. The practical outcome is that small firms skip tenders they could have won, or spend days preparing bids they were never eligible for.',
    built: [
      'The two-agent extraction layer on Amazon Bedrock: an eligibility agent that emits typed rules (`min_avg_turnover`, `similar_work`, `requires_cert`, MSE/startup exemptions) and a risk agent that finds clauses such as uncapped liquidated damages. Both run in parallel and every item must carry a verbatim quote and a page number.',
      'The grounding verifier: code fuzzy-matches each quoted span against the page it cites (±1 page), requires any number in the quote to appear on that page, and re-parses amounts from the original text so "₹ 2.5 Crore" and "50 Lakh (s)" are cross-checked against the structured value.',
      'The deterministic rule engine that produces the actual verdict: Indian financial-year arithmetic, MSE and startup exemptions, and similar-work thresholds (3×40%, 2×50%, 1×80% of estimated cost), with unit tests over the decision core.',
      'The AWS Step Functions pipeline, Lambda handlers and the single AWS CDK stack that provisions the whole system, plus the React + Vite + Tailwind front end.',
    ],
    architecture: {
      caption: 'Serverless pipeline; the decision core is deterministic and separately testable.',
      diagram: `Browser ── CloudFront ──┬── S3 (React app)
                        └── /api/* ── API Gateway ── Lambda (api)
                                                       │ start
                                                       ▼
   Step Functions: ExtractText ─► Parallel[EligibilityAgent, RiskAgent]
                   ─► VerifyGrounding ─► EvaluateRules ─► Summarize ─► SaveReport
                          │                     │
                Textract (scanned)      Claude on Amazon Bedrock

   S3 (tenders, page text) · DynamoDB (analyses, profiles, rate limits, TTL)`,
    },
    decisions: [
      {
        title: 'The model never says "eligible"',
        body:
          'The language model only extracts typed rules with citations. The verdict comes from a deterministic rule engine evaluating those rules against the company profile. This is the whole architecture in one sentence, and it is what makes the output defensible: the part that can hallucinate cannot decide, and the part that decides is unit-tested.',
      },
      {
        title: 'Anything unverified can only ever produce "Check"',
        body:
          'If a quote fails to fuzzy-match its cited page, or a number in the quote is absent from that page, the rule is marked unverified. An unverified rule is structurally incapable of producing "eligible" or "ineligible". It degrades to "Check", which asks the user to confirm against the tender. Failure is routed into a safe state instead of a confident guess.',
      },
      {
        title: 'Amounts are re-parsed, not trusted',
        body:
          'Indian tender documents write money as "₹ 2.5 Crore", "50 Lakh (s)", "Rs. 25,00,000". A dedicated amount parser normalises these from the original page text and cross-checks against whatever the model emitted, so a unit error cannot silently move a threshold by two orders of magnitude.',
      },
      {
        title: 'Each pipeline stage is a visible state',
        body:
          'Step Functions rather than one long Lambda: every stage has its own retries for throttling and transient Bedrock errors, and a catch-all marks the analysis failed with a readable reason instead of timing out silently.',
      },
    ],
    challenges: [
      {
        challenge:
          'A model asked for structured output from a 200-page bilingual PDF will occasionally invent a requirement that reads perfectly plausibly.',
        resolution:
          'Require a verbatim quote plus page number on every extracted item, then verify it in code against the extracted page text. Grounding is a separate pipeline stage with its own tests, so hallucinated requirements are caught mechanically rather than by review.',
      },
      {
        challenge:
          'Tool-based structured extraction still returns malformed or schema-violating payloads some of the time.',
        resolution:
          'A validation-and-repair round against the typed schema, plus a client-side refusal fallback, so a single bad generation does not fail the analysis.',
      },
      {
        challenge:
          'Eligibility arithmetic depends on Indian financial years and on exemption rules that interact: an MSE may be exempt from a turnover floor but not from a similar-work requirement.',
        resolution:
          'Financial-year handling and the exemption lattice were pulled into their own modules (`fy.py`, `evaluate.py`, `amounts.py`, `taxonomy.py`) with dedicated unit tests, so the interaction is specified in tests rather than implied by control flow.',
      },
      {
        challenge: 'Many real tender pages are scans, so there is no text layer to quote from.',
        resolution:
          'Amazon Textract runs on pages where extraction finds no text, producing page text that the grounding stage can verify quotes against on the same terms as native pages.',
      },
    ],
    metrics: [
      { label: 'Decision-core tests', value: '65', note: 'pytest functions across 7 test modules' },
      { label: 'Typed rule kinds', value: 'Eligibility + risk', note: 'turnover, similar-work, certification, exemptions' },
      { label: 'Live sample tenders', value: '4', note: 'real GeM bid documents committed to the repo' },
      { label: 'MSME schemes ingested', value: '6', note: 'PMEGP, CGTMSE, SISFS, Stand-Up India, ZED, PPP-MSE' },
    ],
    metricsVerified:
      'Test count from `pytest` functions in backend/tests (7 files). Sample tenders and scheme sources counted from data/samples and data/schemes/sources in the repository.',
    media: [
      {
        file: 'tenderlens-verdict',
        width: 942,
        alt: 'TenderLens Lite compliance table listing each tender requirement, the company position, a status and the cited tender page',
        caption: 'TenderLens Lite checking a real GeM bid against a demo company. Each row cites the tender page it relies on.',
      },
    ],
    snippet: {
      path: 'backend/tenderlens/grounding.py',
      lang: 'python',
      note: 'The check behind every citation. A quote passes only if each number in it appears on the cited page, or one directly beside it, and the wording matches there too.',
      code: String.raw`def quote_on_page(quote: str, page: int, pages: dict[int, str]) -> bool:
    q = _normalize(quote or "")
    if not q:
        return False
    candidates = _candidates(page, pages)
    if len(q) < _MIN_FUZZY_LEN:
        return any(q in c for c in candidates)
    numbers = re.findall(r"\d+(?:\.\d+)?", q)
    for c in candidates:
        if all(n in c for n in numbers) and fuzz.partial_ratio(q, c) >= _THRESHOLD:
            return True
    return False`,
    },
    next: [
      'Deploy the full AWS stack. `scripts/deploy.sh` and the CDK stack exist and the PartyRock Lite version is live, but the production serverless stack has not been deployed, so there are no end-to-end latency or cost figures yet.',
      'Build a labelled evaluation set of tenders with known eligibility outcomes, to report extraction precision and recall rather than only the grounding guarantee.',
      'Extend the rule taxonomy beyond GeM and CPPP to state procurement portals, which use different threshold conventions.',
    ],
    limitations: [
      'The full AWS production stack is not deployed. The live link is the PartyRock "Lite" version built on Amazon Bedrock, not the Step Functions pipeline.',
      'No labelled accuracy benchmark exists yet for the extraction agents. The current guarantee is grounding (every claim is traceable), not measured extraction accuracy.',
      'Built for the AWS Builder Center "Zero to Shipped" (2026) challenge. Per the repository, the codebase was developed with Claude Code as the implementing agent.',
    ],
  },
  {
    slug: 'ragent',
    name: 'RAGent',
    tagline:
      'An agentic conversational RAG system over PDFs that grades its own retrieval, refines when the evidence is weak, and refuses when the documents do not contain the answer.',
    category: 'LLM Systems · Retrieval · Evaluation',
    period: 'Jul 2026 - Aug 2026',
    repo: 'https://github.com/ari2612sarkar/RAGent',
    status: 'Working system',
    stack: [
      'Python 3.12',
      'FastAPI',
      'LangGraph',
      'LangChain',
      'FAISS',
      'Sentence Transformers',
      'Cross-Encoder',
      'PyMuPDF',
      'SQLite',
      'Streamlit',
    ],
    visual: {
      scene: 'ragent',
      layout: 'split',
      caption:
        'A query pulls its nearest passages and a reranker puts them in order. When nothing is close, the system declines to answer.',
    },
    flow: ['Analyse query', 'Route', 'Retrieve', 'Grade', 'Answer or refuse'],
    problem:
      'A naive RAG pipeline answers every question the same way: embed, retrieve top-k, generate. It cannot tell a follow-up from a new question, cannot tell "summarise this document" from "compare these two", and, most damagingly, cannot tell weak retrieval from good retrieval, so it answers confidently from irrelevant passages.',
    why:
      'The failure mode that matters in document QA is not a wrong answer, it is a confident wrong answer with a citation attached. A system that cannot recognise its own bad retrieval cannot refuse, and a system that cannot refuse cannot be trusted on documents where the answer genuinely is not present.',
    built: [
      'A LangGraph state machine that routes each request to one of four behaviours (QA, summarise, compare, clarify) and rewrites follow-up questions into standalone queries using per-session conversational memory held in a SQLite checkpointer.',
      'A retrieval grading step: a cross-encoder scores retrieved passages against a threshold, and insufficient evidence triggers a bounded refinement loop that tries new query strategies before either answering or refusing.',
      'A full evaluation harness (retrieval, routing, conversation and latency benchmarks) that writes timestamped JSON and Markdown results into the repository, so every number in the README is reproducible from committed artefacts.',
      'The rebuild itself: the project started as a broken "production RAG" prototype with missing modules, LangChain 0.x APIs that no longer import, unused memory, mismatched metadata keys, and an index overwritten on every upload and reloaded on every query. It was rebuilt module by module.',
    ],
    architecture: {
      caption: 'LangGraph state machine with self-grading retrieval and a bounded refinement loop.',
      diagram: `START ──► analyze_query ──┬─ follow-up ──► rewrite_query ──┐
                         └─ self-contained ─────────────────┴──► route
                                                                  │
            ┌────────────────┬──────────────┬─────────────────────┤
            ▼                ▼              ▼                     ▼
         retrieve        summarize       compare              clarify
            │                │              │                     │
            ▼                │              │                     │
     grade_retrieval         │              │                     │
       │          │          │              │                     │
  sufficient   insufficient  │              │                     │
       │          ▼          │              │                     │
       │    refine_query ──► retrieve (bounded retries)           │
       ▼                                                          │
  generate_answer ────────────► finalize ◄────────────────────────┘ ──► END`,
    },
    decisions: [
      {
        title: 'Rerank the top 10, not the top 20',
        body:
          'The cross-encoder dominates retrieval cost at roughly 50 ms per query–passage pair on CPU. Reranking 20 candidates scored marginally better (Hit@1 0.583 vs 0.567, MRR 0.709 vs 0.700) for more than double the latency. Ten candidates was chosen as the default: on a 60-question set the quality difference is about one question, and p50 retrieval latency drops 53.8%.',
      },
      {
        title: 'Comparison retrieves per document, not globally',
        body:
          'A single global top-5 covered both relevant papers in only 30% of the multi-document questions. So the `compare` route retrieves inside each document separately instead of trusting one global ranking, a routing decision taken directly from an evaluation result.',
      },
      {
        title: 'The grading threshold sits in the middle of the stable region, not at the best point',
        body:
          'A threshold of −0.5 was chosen because the region −1.0 to −0.5 was optimal with both 10 and 20 rerank candidates, rather than tuning to the single best point of one sweep. A tuned cosine threshold grades as well on this set, but its usable window is narrow: moving it from 0.40 to 0.50 swings unanswerable rejection from 67% to 92%.',
      },
      {
        title: 'Failed grading refines before it refuses',
        body:
          'An answerable question that fails grading is not refused immediately. It enters the bounded refinement loop first. Refusal is the terminal state after the system has tried and failed, not its first response to a low score.',
      },
    ],
    challenges: [
      {
        challenge: 'Retrieval was slow and it was not obvious which stage was responsible.',
        resolution:
          'Per-stage timings showed the cross-encoder at ~98% of retrieval time (1,458 of 1,492 ms mean). Micro-benchmarks then ruled out thread count (best setting ≤10% faster), sequence truncation (pairs are ≤240 tokens against a 512 limit) and batching, isolating candidate count as the only real lever.',
      },
      {
        challenge: 'Chunk size materially changes retrieval quality and there is no default worth trusting.',
        resolution:
          'An ablation measured dense Hit@5 at three sizes: 500 chars 0.817, 800 chars 0.850, 1200 chars 0.783. 800/120 became the default on measured evidence.',
      },
      {
        challenge:
          'Evaluating the LLM-based router exhausted Hugging Face free-tier credits mid-run on every provider tried.',
        resolution:
          'Recorded as unmeasured rather than estimated. Each run consumed ~7 credits before returning 402, and the remaining 17 of 24 calls fell back to rules, which would have made the LLM row a silent copy of the rules row. The README states this explicitly instead of reporting the number.',
      },
    ],
    metrics: [
      { label: 'Hit@1 reranked', value: '0.567', note: 'up from 0.533 dense-only, 60 questions' },
      { label: 'MRR@10', value: '0.700', note: 'up from 0.672 dense-only' },
      { label: 'Retrieval p50 latency', value: '−53.8%', note: '1,457.5 ms → 673.2 ms' },
      { label: 'Retrieval p95 latency', value: '−55.1%', note: '2,050.4 ms → 920.0 ms' },
      { label: 'Unanswerable rejected', value: '0.917', note: 'balanced accuracy 0.850 at threshold −0.5' },
      { label: 'Router accuracy (rules)', value: '0.833', note: '24 requests, <1 ms added latency' },
      { label: 'Test functions', value: '135', note: 'across 12 test modules' },
    ],
    metricsVerified:
      'All figures read from the evaluation tables in the repository README and the committed result artefacts under evaluation/results (retrieval_20260925_023707_final, latency_retrieval_baseline/optimized_20260925, routing_20260925_022835). Test functions counted from the test suite.',
    comparisons: [
      {
        title: 'Retrieval latency',
        before: 'Rerank 20 candidates',
        after: 'Rerank 10 candidates',
        rows: [
          { label: 'Retrieval p50', before: { amount: 1457.5, text: '1,457.5 ms' }, after: { amount: 673.2, text: '673.2 ms' }, change: '−53.8%' },
          { label: 'Retrieval p95', before: { amount: 2050.4, text: '2,050.4 ms' }, after: { amount: 920, text: '920.0 ms' }, change: '−55.1%' },
          { label: 'Cross-encoder p50', before: { amount: 1421.7, text: '1,421.7 ms' }, after: { amount: 644.9, text: '644.9 ms' }, change: '−54.6%' },
        ],
        source: '34 fixed queries run one after another, with one warm-up query excluded. Retrieval stage only.',
      },
      {
        title: 'Ranking quality',
        before: 'Dense retrieval only',
        after: 'With reranking, top 10',
        rows: [
          { label: 'Hit@1', before: { amount: 0.533, text: '0.533' }, after: { amount: 0.567, text: '0.567' }, change: '+0.034', max: 1 },
          { label: 'MRR@10', before: { amount: 0.672, text: '0.672' }, after: { amount: 0.7, text: '0.700' }, change: '+0.028', max: 1 },
          { label: 'Hit@5', before: { amount: 0.85, text: '0.850' }, after: { amount: 0.867, text: '0.867' }, change: '+0.017', max: 1 },
        ],
        source: '60 questions, so the Hit@1 gain is about two questions. Reranking buys it with roughly 0.7 s of CPU time per query.',
      },
    ],
    snippet: {
      path: 'app/graph.py',
      lang: 'python',
      note: 'The edge that decides what happens after retrieval is graded. Weak evidence goes back for refinement, and the attempt cap is what keeps that loop bounded.',
      code: String.raw`def _after_grade(self, state: RAGState) -> str:
    if state["grade"] == "sufficient" or state["attempts"] >= self.settings.max_retrieval_attempts:
        return "generate_answer"
    return "refine_query"`,
    },
    next: [
      'Measure end-to-end latency including generation. Only the retrieval stage is benchmarked; the README is explicit that full-graph latency is not yet measured.',
      'Measure retrieval quality with the LLM query rewrite enabled; it is currently unmeasured for underspecified follow-ups.',
      'Run the 24-call LLM router evaluation on a paid provider so the LLM routing row can be reported honestly.',
    ],
    limitations: [
      'End-to-end latency including Mistral generation is not measured; the −53.8% figure is the retrieval stage only.',
      'The LLM router row is unmeasured because free-tier credits ran out mid-evaluation. The rules router is the default and the only measured one.',
      'The evaluation set is 60 questions plus 12 unanswerable over a small PDF corpus: enough to make design decisions, not enough to be a benchmark.',
    ],
  },
  {
    slug: 'productiq',
    name: 'ProductIQ',
    tagline:
      'A six-agent product-intelligence engine that goes from a metric anomaly to a root cause to a costed recommendation, with a SQL layer that cannot write.',
    category: 'Multi-Agent Systems · Backend · Analytics',
    period: 'Mar 2026 - Jun 2026',
    repo: 'https://github.com/ari2612sarkar/ProductIQ',
    status: 'Working system',
    stack: [
      'Python 3.11',
      'FastAPI',
      'LangGraph',
      'SQLAlchemy',
      'PostgreSQL',
      'Redis',
      'Qdrant',
      'sqlglot',
      'SciPy',
      'StatsModels',
      'Prometheus',
      'Grafana',
      'Docker',
    ],
    visual: {
      scene: 'productiq',
      layout: 'stack',
      caption:
        'One anomaly, three specialists. The SQL agent’s query has to clear a validator before it reaches the database.',
    },
    flow: ['Anomaly', 'Investigate', 'Safe SQL', 'Root cause', 'Decision'],
    problem:
      'A product team sees DAU drop 4% and then spends two days in SQL working out why. The data needed to answer it (events, experiments, feedback, payments) exists, but connecting "the metric moved" to "this is what changed and this is what to do" is manual every single time.',
    why:
      'The expensive part of product analytics is not computing the metric, it is the investigation after it moves. That work is repetitive and well-specified enough to be a system, but it requires giving an agent access to a production database, which is exactly where naive implementations become dangerous.',
    built: [
      'Six coordinating agents (SQL, feedback, experiment, root-cause, decision and an orchestrator) composed with LangGraph, so an anomaly flows from detection through investigation to a recommendation.',
      'A SQL safety layer built on `sqlglot`: queries are parsed to an AST, checked against 18 forbidden keyword and schema patterns, limited on joins and subqueries, and grounded against a table allowlist before any execution on a read-only path.',
      'A FastAPI service of 24 endpoints across 7 route modules (metrics, anomalies, SQL, investigations, feedback, experiments, health) over 16 SQLAlchemy entities.',
      'Deterministic experiment statistics (proportion, mean and ratio tests via SciPy and StatsModels) so experiment readouts do not depend on a model, and a metrics pipeline computing DAU/WAU/MAU, retention and revenue snapshots.',
      'Operational tooling: Prometheus and Grafana wiring, structured logging and tracing, health endpoints, Docker Compose services and a CI workflow.',
    ],
    architecture: {
      caption: 'Anomaly → investigation → decision, with the SQL agent behind a validation gate.',
      diagram: `Product Data ──► Metric Engine ──► Anomaly Detection ──► Investigation Agent
                                                          │
                      ┌───────────────────────────────────┤
                      ▼                                   ▼
                 SQL Agent ◄──► Feedback Agent ◄──► Experiment Agent
                      │
          ┌───────────┴───────────┐
          │  sqlglot validator    │  parse → forbidden keywords (18)
          │  read-only executor   │  → join/subquery limits → allowlist
          └───────────┬───────────┘
                      ▼
               Root Cause Agent ──► Decision Agent ──► Recommendation`,
    },
    decisions: [
      {
        title: 'Validate the AST, not the string',
        body:
          'The query is parsed with `sqlglot` into an AST and the AST is walked to collect referenced tables and columns and to count joins and subqueries. String matching alone is defeated by comments and whitespace; AST analysis is what makes complexity limits and table grounding meaningful rather than cosmetic.',
      },
      {
        title: 'Two layers of subquery defence',
        body:
          'Nested SELECTs are counted by regex *before* parsing as well as in the AST walk. The regex pass is deliberately crude so that it still fires on SQL malformed enough to fail the parser. A query that cannot be parsed cannot be analysed, so it must not be the only gate.',
      },
      {
        title: 'Table allowlist warns, forbidden keywords block',
        body:
          'Writes, DDL, `pg_sleep`, `pg_catalog`, `information_schema`, `dblink` and large-object functions are hard errors. A table outside the allowed schema is a warning, not an error, because legitimate cross-schema reads exist. The severity split is deliberate: block what can mutate or exfiltrate, flag what is merely unusual.',
      },
      {
        title: 'Experiment statistics are deterministic, not generated',
        body:
          'Proportion, mean and ratio tests run through SciPy and StatsModels. An LLM decides what to investigate and how to explain it; it never computes the significance of a result.',
      },
    ],
    challenges: [
      {
        challenge:
          'Giving an agent SQL access to an analytics database is the point of the project and also its main risk.',
        resolution:
          'Defence in depth rather than one check: AST parsing, 18 forbidden keyword and schema patterns matched on word boundaries, a pre-parse subquery guard, join and subquery complexity limits, a row cap of 10,000, a 30-second statement timeout, and execution on a read-only path. A dedicated test module covers the validator.',
      },
      {
        challenge: 'Six agents sharing state can disagree about what the data says.',
        resolution:
          'An orchestrator owns the investigation state and the agents read from it, so the root-cause and decision agents reason over one shared view rather than re-querying independently.',
      },
      {
        challenge:
          'Realistic data volumes are needed for the metrics work to mean anything, but ingesting 110M events locally is impractical.',
        resolution:
          'Public datasets are used as the source (an e-commerce behaviour dataset of 110M+ events; the Upworthy Research Archive of 32,487 A/B tests with 538M assignments) and the ingestion script takes a `--sample` bound, defaulting to 100,000 events for a local run. The repository is explicit that it is a portfolio engineering project, not a production SaaS.',
      },
    ],
    metrics: [
      { label: 'FastAPI endpoints', value: '24', note: 'across 7 route modules' },
      { label: 'SQLAlchemy entities', value: '16', note: 'counted by __tablename__ declarations' },
      { label: 'SQL safety controls', value: '18', note: 'forbidden keyword and schema patterns' },
      { label: 'Agents', value: '6', note: 'SQL, feedback, experiment, root-cause, decision, orchestrator' },
      { label: 'Row cap / timeout', value: '10,000 / 30 s', note: 'enforced on every query' },
      { label: 'Test functions', value: '22', note: 'across 4 test modules' },
    ],
    metricsVerified:
      'Endpoints counted from @router decorators in api/routes (3+3+2+5+3+4+4 = 24, excluding 2 in main.py). Entities from 16 __tablename__ declarations in db/. Safety controls from the 18 comma-separated patterns in `sql_forbidden_keywords` in config/settings.py. Row cap and timeout from sql_max_rows and sql_query_timeout in the same file.',
    snippet: {
      path: 'agents/sql_agent/validator.py',
      lang: 'python',
      note: 'The crude check runs before the parser on purpose, so it still fires on SQL that is too malformed to parse.',
      code: String.raw`# Guardrail for nested SELECT patterns, including malformed SQL.
inline_subquery_count = len(re.findall(r"\(\s*SELECT\b", sql_upper))
if inline_subquery_count > self.max_subqueries:
    errors.append(f"Too many subquery expressions: {inline_subquery_count} (max: {self.max_subqueries})")

# 1. Parse SQL
try:
    parsed = sqlglot.parse_one(sql, dialect="postgres")`,
    },
    next: [
      'Report agent-level evaluation results. An `evaluation/` package exists with sql_eval, rag_eval, agent_eval and e2e_eval suites, but no result artefacts are committed, so there are no accuracy figures to publish.',
      'Benchmark the full investigation path end to end on a known-cause dataset, to measure whether root-cause conclusions are actually correct rather than merely well-formed.',
      'Run ingestion at full dataset scale to validate the metrics pipeline beyond the 100,000-event local sample.',
    ],
    limitations: [
      'The 110M events, 32,487 experiments and 538M assignments are the sizes of the public source datasets, not volumes this system has processed. A local run ingests a bounded sample, 100,000 events by default.',
      'The evaluation suites exist but no results are committed, so no agent accuracy is claimed.',
      'Presented in its own README as an engineering portfolio project, not a production service. It has no users.',
    ],
  },
  {
    slug: 'forgegpt',
    name: 'ForgeGPT',
    tagline:
      'A ~17M-parameter decoder-only language model written from scratch on a 4 GB GPU: no nn.Transformer, no pretrained weights, and a report that states what has not been measured.',
    category: 'Deep Learning · Systems · From Scratch',
    period: 'Sept 2025 - Jan 2026',
    repo: 'https://github.com/ari2612sarkar/Forge_GPT',
    status: 'Research build',
    stack: ['Python 3.11', 'PyTorch', 'CUDA', 'AMP fp16', 'pytest', 'GGUF'],
    visual: {
      scene: 'forgegpt',
      layout: 'stack',
      caption:
        'Causal attention, row by row. Each token sees only itself and what came before, then climbs eight transformer blocks.',
    },
    flow: ['Tokenise', 'Attention', 'Block', 'Train loop', 'Quantise'],
    problem:
      'Calling a transformer API teaches you nothing about why it works. Byte-level BPE, RoPE, RMSNorm, SwiGLU, weight tying, gradient accumulation and quantisation are each a specific decision with a specific consequence, and those consequences are invisible when the implementation is a library import.',
    why:
      'Understanding the failure modes of the parts (that tying makes every embedding row receive gradient on every step, that gradient accumulation silently multiplies your effective learning rate if the loss scaling is wrong, that reporting a BPE per-token loss against a char-level baseline compares nothing) is the difference between using these systems and being able to debug them.',
    built: [
      'The core path by hand: byte-level BPE (pair counting, merging, priority-order encode), softmax and cross-entropy from log-sum-exp, RoPE with the interleaved-pair convention, causal multi-head attention, RMSNorm, SwiGLU, weight tying, the training loop, sampling and the serve-time decoding controls.',
      'An architecture sized to the hardware: 8 layers, d_model 384, 6 heads, context 256, 8192 BPE vocab. That is ~17.3M parameters within a 4 GB VRAM budget using AMP fp16 and gradient accumulation.',
      'A phase-gated test suite of 267 test functions across 10 modules, where each phase has acceptance tests that must pass before the next phase is implemented.',
      'A running engineering report (`REPORT.md`) that records every decision with its reference, its consequence in the code, and, explicitly, which numbers do not exist yet.',
      'INT8/INT4 quantisation, GGUF export, a latency and quality benchmark harness, and a local serving path with token streaming.',
    ],
    architecture: {
      caption: 'Phase-gated build; each stage has acceptance tests that gate the next.',
      diagram: `Phase 0  Scaffold + baseline floor   ──► bigram floor 2.4819 nats/char
Phase 1  Byte-level BPE (by hand)    ──► 8192 vocab, 3.897 chars/token (held out)
Phase 2  Math primitives (by hand)   ──► softmax · cross_entropy · RoPE
Phase 3  Causal self-attention       ──► 17/17 tests green
Phase 4  TransformerBlock            ──► RMSNorm + SwiGLU
Phase 5  DecoderLM + weight tying    ──► n_layer 8 → 17.31M params
Phase 6  Training loop               ──► AdamW · warmup+cosine · grad accum · AMP
Phase 7  Quantize · GGUF · serve     ──► INT8/INT4 · KV cache · streaming

        every phase: acceptance tests must pass before the next begins`,
    },
    decisions: [
      {
        title: 'Weight tying, and owning its consequence',
        body:
          'The output projection shares the embedding matrix: 3.1M parameters, ~23% of this model. It also means the shared tensor accumulates gradient from both paths, so every embedding row gets a gradient on every step even for token ids absent from the batch. A test pins exactly that: feed a batch using only ids < 10 and assert unused embedding rows still receive gradient.',
      },
      {
        title: 'RoPE interleaved-pair, not the Llama split',
        body:
          'Rotary embeddings use the interleaved `(2i, 2i+1)` convention from Su et al. 2021 §3.4, not the Llama `(i, i+d/2)` split, and are applied to q and k only, never v, so attention scores depend only on the relative offset. A test asserts invariance under an equal positional shift.',
      },
      {
        title: 'Decoupled weight decay on matrices only',
        body:
          'Following Loshchilov & Hutter 2017 Algorithm 2: L2-in-the-loss passes through Adam\'s 1/√v̂, so parameters with large historical gradients get decayed less. AdamW applies the decay outside the adaptive term. The code puts decay on `p.dim() >= 2` only, never on RMSNorm gains, and a test asserts every parameter appears in exactly one optimizer group exactly once, which `named_parameters()` gives you and walking `modules()` does not.',
      },
      {
        title: 'The sharpest test is gradient accumulation equivalence',
        body:
          'Four micro-batches of 2 must produce the same gradient as one batch of 8, with lr 0 and clipping off. This pins the 1/N loss scaling. Without it the effective learning rate is silently 4× and the only symptom is an unexplained training plateau: a bug that looks like a hyperparameter problem forever.',
      },
    ],
    challenges: [
      {
        challenge:
          'A BPE per-token loss cannot be compared against a char-level bigram baseline, but that is exactly the comparison the project needs to make.',
        resolution:
          'Convert to bits-per-char on the same held-out split: `bpc = total_val_nats / (ln2 × total_val_chars)`. `TokenMeta` stores the exact character counts of both splits so the conversion uses measured values rather than an estimate, and the transformer must beat the bigram\'s 3.5806 bits/char on the same split.',
      },
      {
        challenge:
          'The corpus is far too small for the model to be compute-optimal, which would make any headline loss misleading.',
        resolution:
          'Compute the shortfall and print it at the top of every run. At 13.77M tied parameters, Chinchilla-optimal (Hoffmann et al. 2022, ~20 tokens/param) is 275,351,040 tokens against 223,780 available, a ~1230× shortfall. The conclusion recorded is that the project is data-limited, not compute-limited, so the defence of the held-out number is early stopping, not more steps.',
      },
      {
        challenge: 'Training a 17M-parameter model within 4 GB of VRAM.',
        resolution:
          'Micro-batch 8 with gradient accumulation 4 at context 256 gives an effective batch of 8,192 tokens per step. Only `batch_size` costs VRAM. Accumulation raises the effective batch for free, which is the first knob to reach for on an OOM, before gradient checkpointing.',
      },
    ],
    metrics: [
      { label: 'Parameters', value: '17.31M', note: 'n_layer 8, d_model 384, tied head' },
      { label: 'VRAM budget', value: '4 GB', note: 'GTX 1650, AMP fp16' },
      { label: 'Bigram floor to beat', value: '3.5806 bits/char', note: 'val loss 2.4819 nats/char' },
      { label: 'BPE compression', value: '3.897 chars/token', note: 'held-out split, 8192 vocab' },
      { label: 'Test functions', value: '267', note: 'across 10 modules, phase-gated' },
      { label: 'Chinchilla shortfall', value: '≈1230×', note: '223,780 tokens vs 275.4M optimal' },
    ],
    metricsVerified:
      'Parameter count and architecture from src/config.py (n_layer 8, d_model 384, d_head 64, vocab 8192) and the parameter table in REPORT.md. Baseline floor, BPE compression ratio and the Chinchilla table are measured results recorded in REPORT.md Phases 0, 1 and 6. Test functions counted from the test suite.',
    snippet: {
      path: 'src/train.py',
      lang: 'python',
      note: 'The division by N is the line the equivalence test pins. Without it, accumulating over four micro-batches multiplies the learning rate by four without any error.',
      code: String.raw`optimizer.zero_grad(set_to_none=True)
losses = []
for x, y in micro_batches:
    with torch.autocast(device_type=device_type, dtype=torch.float16,
                        enabled=amp and device_type == "cuda"):
        _, loss = model(x, y)
    losses.append(loss.item())
    scaled_loss = loss / N
    scaler.scale(scaled_loss).backward()`,
    },
    next: [
      'Complete the full training run. REPORT.md states no training run has been recorded, so there is no trained-model loss, perplexity, bits-per-char or peak-VRAM figure yet. The two slow acceptance tests exist and have not been run.',
      'Publish INT8/INT4 quality and latency deltas once training produces a checkpoint to quantise.',
      'Move to a larger corpus, which is the only way to close the data shortfall, at the cost of invalidating the Phase 1 compression number.',
    ],
    limitations: [
      'No trained checkpoint, benchmark result or plot is committed. REPORT.md states explicitly that no full training run has happened, so no loss, perplexity, tokens/sec or quantisation quality figure is claimed here.',
      'The corpus is TinyShakespeare, so generations continue in that style and are not instruction-following.',
      '`enable_gradient_checkpointing` is deliberately left unimplemented, with the intended two-line approach documented in place.',
    ],
  },
  {
    slug: 'weather-aware-truck-routing',
    name: 'Weather-Aware Truck Routing',
    tagline:
      'Compares truck routes by the weather forecast at the time the truck will actually be at each point, not the weather now.',
    category: 'Full Stack · Geospatial · Decision Support',
    period: 'Dec 2026',
    repo: 'https://github.com/ari2612sarkar/Weather_Awareness_Truck_Routing_System',
    status: 'Working system',
    stack: [
      'Python',
      'Django',
      'Django REST Framework',
      'React',
      'TypeScript',
      'Vite',
      'Leaflet',
      'Valhalla',
      'Open-Meteo',
      'Redis',
      'gunicorn',
    ],
    visual: {
      scene: 'routing',
      layout: 'panorama',
      caption:
        'Weather moves over three candidate routes, and the least exposed one leads.',
    },
    flow: ['Trip', 'Routes', 'Road ETAs', 'Forecast', 'Risk rank'],
    problem:
      'A dispatcher choosing between truck routes can see the weather along each one right now. What matters is the weather at each point at the hour the truck will actually reach it, and on a long haul that is a different forecast entirely.',
    why:
      'High winds are a load-dependent hazard: the same gust is a different risk to an empty trailer than to a loaded one. A route that looks clear at dispatch can put a truck into a wind corridor six hours later, and the information needed to see that is available but not aligned in time.',
    built: [
      'A Django + DRF backend that geocodes endpoints, requests up to three genuine truck-profile alternatives from Valhalla, places checkpoints every 10, 25 or 50 road miles along the actual road geometry, estimates arrival time at each, and fetches the hourly Open-Meteo forecast for that place at that hour.',
      'A risk engine classifying wind, rain and snow against explicit thresholds, with load-weight wind rules applied on top, aggregating distance-weighted risk miles per route and ranking lexicographically so the safest route wins on High miles before anything else.',
      'A React + TypeScript + Leaflet front end showing all routes, risk-coloured checkpoints with a details panel, and a corridor heatmap with a 0–48 hour slider where hour h is departure + h hours in the trip timezone.',
      'Honest degradation throughout: missing provider data shows risk as Unknown, never Low; if Valhalla returns fewer than three alternatives the UI says how many came back; provider outages get an explicit retry state.',
    ],
    architecture: {
      caption: 'All domain logic server-side; the client only presents. 49 hourly frames ship in one response.',
      diagram: `React (Vite, static)                Django + DRF (gunicorn)
  Trip form ──► API client ──POST──► RouteAnalysisView
  Dashboard ◄──┐                      │ validation · throttling · error envelope
  Leaflet map ◄┘                      ▼
                                 RouteAnalysisService
                                      ├─► OpenMeteoGeocoder   (Photon / Nominatim)
                                      ├─► ValhallaRouteProvider (or OSRM)
                                      ├─► Checkpoint sampler + ETA
                                      ├─► OpenMeteoProvider    (hourly @ ETA)
                                      ├─► Risk engine ──► Route ranker
                                      └─► Heatmap builder ──► Presenter
                                              │
                                        Cache (memory / Redis)

  No database: DATABASES = {}. Only provider responses are cached.`,
    },
    decisions: [
      {
        title: 'The forecast is matched to the ETA, not the departure',
        body:
          'Each checkpoint carries its own arrival estimate, and the hourly forecast is fetched for that place at that hour. This is the entire premise of the tool, and it is why checkpoints are placed on the real road geometry rather than on a straight line. A wrong position gives a wrong ETA, which gives the right forecast for the wrong moment.',
      },
      {
        title: 'The client never classifies weather',
        body:
          'Risk levels, scores and colours all come from the backend. Moving the 48-hour slider makes no network request because all 49 hourly frames arrive in the single analysis response. The UI is a renderer, and there is exactly one implementation of the risk rules.',
      },
      {
        title: 'Missing data is Unknown, never Low',
        body:
          'When a provider returns nothing for a checkpoint, the risk is reported as Unknown and the UI says so. Defaulting absent data to Low would make the safest-looking route the one with the least information, the exact inversion a safety tool must not have.',
      },
      {
        title: 'Ranking is lexicographic, not a weighted score',
        body:
          'Routes are compared on High-risk miles first, then lower tiers. A single blended score would let a long stretch of Moderate outweigh a short stretch of High, which is not how a dispatcher makes that call. The ranking also produces a plain-language reason: "Route B has fewer High miles…".',
      },
    ],
    challenges: [
      {
        challenge: 'A route is a polyline, not a sequence of weather-queryable points.',
        resolution:
          'A checkpoint sampler walks the returned road geometry at a chosen road-mile interval and computes a cumulative ETA at each point, so every weather query has both a real position on the road and a real arrival hour.',
      },
      {
        challenge: 'Three external providers (geocoder, router, forecast), any of which can be slow or down.',
        resolution:
          'Every provider sits behind an interface with a cache (memory or Redis) and a defined failure state. Partial weather, provider outage with retry, forecast-horizon exceeded and not-found are all explicit UI states rather than a generic error.',
      },
      {
        challenge: 'Timezones: a departure time, a 48-hour slider and hourly forecasts must all agree.',
        resolution:
          'Departure is taken in a chosen IANA timezone and slider hour h is rendered as an absolute time in the trip timezone, so the hour shown to the dispatcher is the hour the forecast was fetched for.',
      },
    ],
    metrics: [
      { label: 'Test functions', value: '104', note: 'across 14 test modules' },
      { label: 'Route alternatives', value: 'up to 3', note: 'genuine Valhalla truck-profile routes' },
      { label: 'Forecast horizon', value: '0–48 h', note: '49 hourly frames in one response' },
      { label: 'Checkpoint intervals', value: '10 / 25 / 50 mi', note: 'on real road geometry' },
      { label: 'Load weight range', value: '1–100,000 lb', note: 'drives the wind risk rules' },
    ],
    metricsVerified:
      'Test functions counted from the backend test suite (14 modules). Route alternatives, forecast horizon, checkpoint intervals and load range from the feature specification in the repository README.',
    snippet: {
      path: 'backend/routing/services/route_ranker.py',
      lang: 'python',
      note: 'Lexicographic ranking. The key is a tuple of criteria in order of severity, so a lower tier can never outvote a higher one, and routes without forecast data are never ranked at all.',
      code: String.raw`def _sort_key(item: RankingInput) -> tuple[float, ...]:
    return tuple(criterion.value(item) for criterion in CRITERIA)


def rank_routes(candidates: Sequence[RankingInput]) -> RankingResult:
    assessable = [c for c in candidates if c.summary.average_risk is not None]
    unassessable = [c for c in candidates if c.summary.average_risk is None]

    # Python's sort is stable: exact ties keep the routing provider's order.
    ordered = sorted(assessable, key=_sort_key)`,
    },
    next: [
      'Add a real evaluation: replay historical trips against recorded forecasts and actual conditions to measure how often the recommended route was in fact the safer one.',
      'Support multi-day hauls, which exceed the 48-hour forecast horizon the system currently refuses to extrapolate past.',
      'Add driver hours-of-service breaks to the ETA model, since a mandated stop changes every downstream arrival time.',
    ],
    limitations: [
      'Risk thresholds are explicit engineering rules, not a model fitted to accident data. The tool is decision support, and the repository states it never invents routes, weather or a recommendation.',
      'No deployed public instance; it runs locally against live provider APIs.',
      'Accuracy depends entirely on Valhalla and Open-Meteo; the system presents provider output and its own classification of it, nothing more.',
    ],
  },
  {
    slug: 'llm-inference-lab',
    name: 'LLM Inference Lab',
    tagline:
      'An inference observatory for local LLMs: TTFT, TPOT and throughput on every request, SJF scheduling with three-tier backpressure, and a VRAM circuit breaker.',
    category: 'LLM Infrastructure · Systems · Observability',
    period: 'May 2026',
    repo: 'https://github.com/ari2612sarkar/LLM_Inference_Lab',
    status: 'Research build',
    stack: ['Python 3.10+', 'FastAPI', 'SSE', 'Ollama', 'SQLite', 'nvidia-ml-py', 'Vanilla JS'],
    visual: {
      scene: 'inference',
      layout: 'split',
      caption:
        'The shortest jobs run first. When memory runs high the breaker closes and the queue waits.',
    },
    flow: ['Request', 'SJF queue', 'VRAM breaker', 'Stream', 'Log'],
    problem:
      'Running a local LLM is one command. Knowing how it behaves (time to first token, inter-token latency, what happens to both when eight requests arrive at once, and how close the GPU is to falling over) requires instrumentation that running it does not give you.',
    why:
      'Serving characteristics, not model quality, are what break a local deployment. A model that is comfortable alone will thrash under concurrency, and without per-request TTFT/TPOT and queue-depth data there is no way to tell whether a slowdown is the model, the scheduler or VRAM pressure.',
    built: [
      'An inference engine that streams from Ollama over SSE and stamps TTFT, TPOT and tokens/sec on every reply, with every run persisted to SQLite so measurements can be queried longitudinally rather than read off a console.',
      'A shortest-job-first priority queue with three-tier backpressure (NORMAL → THROTTLING → SHEDDING) and a VRAM circuit breaker that sheds load before the GPU is exhausted rather than after.',
      'A stress-test endpoint that fires N parallel requests and plots queue depth, VRAM and GPU utilisation over time, so concurrency behaviour is observable rather than inferred.',
      'A VRAM simulator computing model footprint as P × (Q/8) × (1 + overhead) before pulling a model, plus GPU-tier presets so the codebase makes no assumption about the card it runs on.',
      'A five-tab dashboard (Chat, Benchmark, Compare, Research Log, Stress Test) with live GPU charts, served from the same FastAPI app.',
    ],
    architecture: {
      caption: 'Every request passes the scheduler and is measured; nothing leaves the machine.',
      diagram: `Dashboard (Chat · Benchmark · Compare · Research Log · Stress Test)
                          │ HTTP + SSE
                          ▼
┌─────────────────────── FastAPI (backend/main.py) ────────────────────────┐
│  ┌─────────────────────┐        ┌──────────────────────┐                 │
│  │ SJF scheduler       │        │ Persistent log       │                 │
│  │  · priority queue   │        │  · inference_runs    │                 │
│  │  · backpressure     │        │  · load_tests        │  SQLite         │
│  │    NORMAL→THROTTLE  │        └──────────────────────┘                 │
│  │    →SHEDDING        │                                                 │
│  │  · VRAM breaker     │                                                 │
│  └──────────┬──────────┘                                                 │
│             ▼                                                            │
│  ┌─────────────────────┐        ┌──────────────────────┐                 │
│  │ Inference engine    │        │ GPU monitor          │                 │
│  │  · streams Ollama   │        │  · nvidia-ml-py      │                 │
│  │  · TTFT/TPOT/TPS    │        │  · nvidia-smi fallbk │                 │
│  └──────────┬──────────┘        └──────────────────────┘                 │
└─────────────┼────────────────────────────────────────────────────────────┘
              ▼  localhost:11434
          ┌────────┐
          │ Ollama │  llama.cpp under the hood
          └────────┘`,
    },
    decisions: [
      {
        title: 'Shortest-job-first, with backpressure as a state machine',
        body:
          'SJF minimises mean waiting time for mixed request sizes, which is the realistic local-serving case. Backpressure is three explicit tiers rather than a boolean, so the system throttles before it sheds and the dashboard can show which regime it is in.',
      },
      {
        title: 'Shed on predicted VRAM, not on failure',
        body:
          'The VRAM simulator computes footprint as P × (Q/8) × (1 + overhead) ahead of time, so the circuit breaker can refuse a request that would exhaust memory instead of discovering it through an allocation failure mid-generation.',
      },
      {
        title: 'Every run is persisted, because one run is not a measurement',
        body:
          'Inference runs and load tests go to SQLite, making the research log queryable. Comparing presets or scheduler settings across days is a SQL query rather than a rerun.',
      },
      {
        title: 'No assumption about the GPU',
        body:
          'Built against a 4 GB GTX 1650, but the setup script detects the card and recommends a preset across seven VRAM tiers from CPU-only to 24 GB+. The constraint shaped the design without being hard-coded into it.',
      },
    ],
    challenges: [
      {
        challenge: 'TTFT and TPOT are only meaningful if measured at the stream, not around the call.',
        resolution:
          'The engine instruments the SSE stream itself: TTFT at the first token event, TPOT across subsequent inter-token gaps. Wrapping the whole request would conflate queueing, prompt processing and generation into one number.',
      },
      {
        challenge: 'Reading GPU state reliably across driver setups.',
        resolution:
          'nvidia-ml-py as the primary path with an `nvidia-smi` subprocess fallback, so the monitor degrades instead of disabling the dashboard on a machine where the bindings are unavailable.',
      },
    ],
    metrics: [
      { label: 'Per-request metrics', value: 'TTFT · TPOT · TPS', note: 'measured on the SSE stream' },
      { label: 'Backpressure tiers', value: '3', note: 'NORMAL → THROTTLING → SHEDDING' },
      { label: 'GPU presets', value: '7 tiers', note: 'CPU-only through 24 GB+' },
      { label: 'Dashboard tabs', value: '5', note: 'Chat, Benchmark, Compare, Research Log, Stress Test' },
    ],
    metricsVerified:
      'All figures read from the repository README feature list, the preset table, and docs/ARCHITECTURE.md. These describe implemented capability; the repository commits no benchmark result artefacts, so no throughput or latency numbers are claimed.',
    snippet: {
      path: 'backend/scheduler.py',
      lang: 'python',
      note: 'Backpressure as three explicit states. Queue pressure and VRAM pressure both lead to shedding, whichever arrives first.',
      code: String.raw`def current_state(self) -> str:
    gpu = get_gpu_stats()
    capacity = (self._active + self._waiting) / MAX_CONCURRENT
    if capacity >= HARD_LIMIT_PCT or gpu.vram_used_pct >= VRAM_OOM_THRESHOLD_PCT:
        return "SHEDDING"
    if capacity >= SOFT_LIMIT_PCT:
        return "THROTTLING"
    return "NORMAL"`,
    },
    next: [
      'Commit benchmark result artefacts. The harness measures TTFT/TPOT/throughput but no results are in the repository, so no performance figures are published here.',
      'Add an automated test suite. The repository currently has none.',
      'Compare scheduler policies (SJF vs FIFO vs fair queueing) under identical load to quantify the scheduling choice rather than asserting it.',
    ],
    limitations: [
      'No committed benchmark results and no test suite. This is an instrumentation platform whose own measurements are not yet published.',
      'Entirely local by design: requires Ollama running on the same machine and does not serve remote traffic.',
      'Built to test the research plan "Architecting an Adaptive LLM Inference System" on a 4 GB GTX 1650.',
    ],
  },
  {
    slug: 'eeg-cluster-decoder',
    name: 'EEG Psychoacoustic Cluster Decoder',
    tagline:
      'Predicts which of four kinds of street sound a listener is hearing from 14-channel EEG, and reports how weak that signal really is.',
    category: 'Machine Learning · EEG Signal Analysis',
    period: 'Nov 2026',
    repo: 'https://github.com/ari2612sarkar/EEG-Psychoacoustic-Cluster-Decoder',
    status: 'Research build',
    stack: ['Python', 'scikit-learn', 'CatBoost', 'XGBoost', 'LightGBM', 'FastAPI', 'React', 'TypeScript', 'pytest', 'Docker'],
    flow: ['Band power', 'Audit', 'Features', 'Nested CV', 'Dashboard'],
    problem:
      'Recordings of Kolkata street sounds were grouped into four clusters by loudness, sharpness, roughness and fluctuation strength. Thirteen listeners heard five clips of each while wearing an Emotiv EPOC X headset. The question is whether their EEG band power alone says which cluster they were hearing.',
    why:
      'With 260 trials and a 25% chance level, it is easy to report an accuracy that looks like a result and is not. Splitting by channel row, selecting features on all the data or quoting the best of many configurations each inflate the number, so the evaluation protocol matters more than the choice of classifier.',
    built: [
      'A Python package covering the data audit, feature sets, leak-free cross-validation, 18 model families plus a soft-voting ensemble, training and inference.',
      'A FastAPI service with background training jobs and prediction on uploaded CSV or Excel files.',
      'A React and TypeScript dashboard: data audit, exploration, model benchmark, training, prediction and a per-trial browser with scalp maps.',
      'An executed analysis notebook with the figures, feature statistics, PCA and permutation tests.',
    ],
    architecture: {
      caption: 'One workbook in, one evaluation protocol, and the same package behind the API and the command line.',
      diagram: `EEG band-power workbook (13 listeners · 260 trials)
                    │
                    ▼
        Integrity audit ──► leaking columns excluded
                    │
                    ▼
        Features: relative · log · ratios · asymmetry
                    │
                    ▼
        Nested CV: unseen listener · unseen clips
                    │
                    ▼
   Saved model + card ◄── FastAPI (training jobs, predict)
                                      │
                                      ▼
                             React dashboard`,
    },
    decisions: [
      {
        title: 'The primary score is on a listener the model has never heard from',
        body:
          'Leave-one-subject-out is the headline measure. Listener identity explains a median 64% of the variance of each band-power feature and the sound cluster 1.1%, so a split that shares listeners between training and test is the optimistic one.',
      },
      {
        title: 'Scaling, selection and tuning stay inside the training folds',
        body:
          'Hyper-parameters are chosen by group-aware inner folds. When the feature set is also chosen blind inside each fold, accuracy is 30.0%, which is published beside the 35.4% of the best configuration.',
      },
      {
        title: 'Columns that contain the answer are removed',
        body:
          '`Clip` and `Epoch` encode the label, and the `PostEC_*` columns hold one constant per subject because of a preprocessing bug. All are excluded from every model.',
      },
    ],
    challenges: [
      {
        challenge: 'No single feature separates the four clusters: 0 of 245 survive false-discovery-rate correction.',
        resolution:
          'Feature representations were compared under the same protocol. Relative band power (band divided by total power) carries a weak signal that absolute power does not.',
      },
      {
        challenge: 'With many models and feature sets, one of them will beat chance by luck.',
        resolution:
          'The threshold is corrected for all 36 combinations (33.5% instead of 30.0%), and a fixed RBF-SVM was tested against 1,000 within-subject label shuffles (35.8%, p = 0.001).',
      },
    ],
    metrics: [
      { label: 'Unseen-listener accuracy', value: '35.4%', note: 'four classes, chance 25%; soft-voting ensemble' },
      { label: 'Unseen-clip accuracy', value: '33.1%', note: 'same ensemble, leave-clips-out' },
      { label: 'Fully blind estimate', value: '30.0%', note: 'features and hyper-parameters chosen inside each fold' },
      { label: 'Permutation test', value: 'p = 0.001', note: 'RBF-SVM, 1,000 label shuffles' },
      { label: 'Trials', value: '260', note: '13 listeners, 20 clips each' },
      { label: 'Model families', value: '18', note: 'plus a soft-voting ensemble' },
    ],
    metricsVerified:
      'Read from the README and backend/artifacts/benchmark.json in the repository on 30 Dec 2026.',
    media: [
      {
        file: 'eeg-overview',
        width: 1440,
        alt: 'EEG Cluster Decoder overview page with the research question, headline accuracy and a scalp map of beta power',
        caption: 'The overview page: the headline accuracy beside chance, and how band power shifts per electrode.',
      },
      {
        file: 'eeg-benchmark',
        width: 1440,
        alt: 'Model benchmark chart comparing accuracy of each model on unseen listeners and unseen sounds',
        caption: 'Every model on one feature set. The grey band marks results not significantly above chance.',
      },
    ],
    snippet: {
      path: 'backend/eeg_cluster/validation.py',
      lang: 'python',
      note: 'The outer splits: hold out one listener, or one clip of every cluster, so each trial is predicted exactly once.',
      code: String.raw`subj, cidx, y = meta["subject"].to_numpy(), meta["clip_idx"].to_numpy(), meta["cluster"].to_numpy()
idx = np.arange(len(meta))
if scheme == "loso":
    return [[(idx[subj != s], idx[subj == s]) for s in np.unique(subj)]]
if scheme == "lco":
    return [[(idx[cidx != k], idx[cidx == k]) for k in np.unique(cidx)]]`,
    },
    next: [
      'Re-extract features from the epoched recordings with short sliding windows, differential entropy and Riemannian covariance features, after ICA or ASR artefact removal.',
      'Recompute the post-baseline features per trial to fix the preprocessing bug.',
      'Collect more listeners and longer clips.',
    ],
    limitations: [
      'The signal is weak: 35.4% against a 25% chance level. It is not a working decoder of what someone hears.',
      'The 35.4% comes from the best of the configurations tried. The fully blind estimate is 30.0%, at the single-model significance threshold.',
      '13 listeners and 260 trials, with one averaged spectrum per clip in five broad bands.',
      'Listener ratings alone predict the cluster about 45 to 51% of the time, better than the EEG does.',
    ],
  },
  {
    slug: 'paypulse',
    name: 'PayPulse',
    tagline:
      'Payments analytics that separates real growth from reliability problems, with 40 documented SQL questions and a query explorer that cannot write.',
    category: 'Payments Analytics · SQL · Data Quality',
    period: 'Nov 2026',
    repo: 'https://github.com/ari2612sarkar/PayPulse',
    status: 'Working system',
    stack: [
      'Python 3.12',
      'DuckDB',
      'SQL',
      'pandas',
      'NumPy',
      'FastAPI',
      'sqlglot',
      'React',
      'TypeScript',
      'Recharts',
      'pytest',
      'Playwright',
    ],
    flow: ['Generate', 'Validate', 'SQL views', 'API', 'Dashboard'],
    problem:
      'A payments team watching one total-volume chart cannot tell growth from a reliability problem, see which merchants have quietly stopped, or find the settlements nobody has paid. Each of those questions needs its own definition, its own denominator and its own time window.',
    why:
      'Payment metrics look simple and mislead easily. A failed attempt that succeeds on retry is a failure to the bank and a success to the customer, so a single success rate has to be wrong for one of them. A detector tuned on the wrong baseline reports growth as an anomaly and misses the outage.',
    built: [
      'A seeded generator for nine months of simulated payments (12,000 customers, 1,200 merchants, 122,841 attempts including linked retries), with a bank outage and a merchant decline planted in it so each analysis can be tested against a known answer.',
      'A validation gate of 15 data-quality rules, including duplicate-payment detection and settlement reconciliation per merchant per day. Any invalid clean input aborts the build before it reaches DuckDB.',
      'A SQL layer of 40 catalogued business questions over shared views for payment intents, cohorts, RFM scores, merchant lapse, settlement ageing and anomalies.',
      'A read-only FastAPI service, a React investigation dashboard and a SQL explorer for ad-hoc questions.',
    ],
    architecture: {
      caption: 'Seeded data, a validation gate, one SQL layer, and read-only access from there on.',
      diagram: `Seeded generator ──► Raw CSV + SHA-256 manifest
                            │
                            ▼
                 Validation (15 rules) ──► rejection reports
                            │                invalid input aborts the build
                            ▼
                 DuckDB facts + dimensions ◄── public Pulse aggregates
                            │                  (kept in a separate table)
                            ▼
                 SQL views + 40 catalogued queries
                            │
                            ▼
                 FastAPI (read-only connection)
                  │                     │
                  ▼                     ▼
          React dashboard        SQL explorer
                                   parse with sqlglot
                                   one SELECT only
                                   table + function allowlist
                                   1,000 rows · 3 s limit`,
    },
    decisions: [
      {
        title: 'Two success rates, each with its own denominator',
        body:
          'Per attempt, 91.36% of payments succeed. Per payment intent, 93.53% do, because retries recover 2,190 intents that failed first time. The first number describes the bank route and the second describes what the customer experienced, so both are published with their denominators instead of one being called "the" success rate.',
      },
      {
        title: 'Anomaly baselines use a trailing median, not a mean',
        body:
          'An eleven-day incident drags a trailing mean towards itself until the incident looks normal. A median over up to 28 prior days for the same bank and time of day does not move, and the finer grain stops one bank in one evening window from being averaged away across all banks and all hours.',
      },
      {
        title: 'The SQL explorer allows a list rather than blocking one',
        body:
          'Queries are parsed into a syntax tree, and only a single SELECT over documented tables and approved functions passes. It then runs on a DuckDB connection opened read-only with external file access switched off, so a query that got past the parser would still have nothing to write to and no files to read.',
      },
      {
        title: 'An artefact is explained, not tuned away',
        body:
          'Cohort retention rises with age here, which a real payments business would not show. The cause is the generator: it spreads payments evenly and models no churn. Changing the generator to produce a nicer curve would have been fabricating the finding, so the dashboard states the cause above the chart and adds an indexed view for like-for-like comparison.',
      },
    ],
    challenges: [
      {
        challenge:
          'The merchant-decline analysis could not see the 40 merchants that had been planted as declining.',
        resolution:
          'Both comparison windows fell after those merchants had already stopped, so each read zero and all 40 were dropped, leaving 153 rows of noise. Detection now leads with days since last success and a three-month trend. It returns 41 merchants, and all 40 planted ones are among them.',
      },
      {
        challenge:
          'The anomaly detector flagged ordinary growth and missed the injected bank outage, peaking at z = 2.80 against its own threshold of 3.',
        resolution:
          'It was rebuilt on trailing medians with binomial standard errors, per bank and time of day. The outage now holds the top eight ranks with a peak z of 11.29, and a regression test asserts that the old method would still miss it.',
      },
      {
        challenge:
          'One dashboard page fires up to ten queries in parallel, and together they exhausted the shared memory budget.',
        resolution:
          'Analytical connections are now bounded by a semaphore with a wait timeout. Queries queue for a slot, and if none frees up in time the caller is asked to retry instead of hitting an out-of-memory failure.',
      },
    ],
    metrics: [
      { label: 'Simulated attempts', value: '122,841', note: 'synthetic data, January to September 2025' },
      { label: 'SQL questions', value: '40', note: 'catalogued, documented and executable' },
      { label: 'Validation rules', value: '15', note: 'invalid clean input aborts the build' },
      { label: 'Planted decliners found', value: '40 of 40', note: '41 merchants flagged in total' },
      { label: 'Incident peak z-score', value: '11.29', note: 'the earlier detector peaked at 2.80 and missed it' },
      { label: 'Test functions', value: '44', note: '125 cases once parametrised' },
    ],
    metricsVerified:
      'The dataset was rebuilt from the repository on 26 Dec 2026 and the backend suite was run: 125 cases passed. Attempts, the 40 lapsed merchants and the peak z-score were read from that build. The earlier detector figures come from docs/FINAL_CORRECTIONS.md and the README.',
    media: [
      {
        file: 'paypulse-overview',
        width: 1440,
        alt: 'PayPulse executive overview with payment counts, attempt and intent success rates, a transaction value chart and payment mix',
        caption: 'The executive overview. Attempt and intent success rates sit side by side, and the banner marks the data as simulated.',
      },
      {
        file: 'paypulse-anomalies',
        width: 1440,
        alt: 'PayPulse anomaly monitoring page ranking bank and time-of-day failure anomalies by z-score',
        caption: 'Bank and time-of-day anomalies. The planted evening outage on one bank ranks first.',
      },
      {
        file: 'paypulse-cohorts',
        width: 1440,
        alt: 'PayPulse cohort retention table with a written note above it explaining why the curve rises',
        caption: 'Cohort retention, with the reason the curve rises written directly above the table.',
      },
    ],
    comparisons: [
      {
        title: 'Finding what was planted',
        before: 'First version',
        after: 'After the rebuild',
        rows: [
          { label: 'Bank outage, peak z-score', before: { amount: 2.8, text: '2.80, missed' }, after: { amount: 11.29, text: '11.29' }, change: 'now ranked first' },
          { label: 'Declining merchants found', before: { amount: 0, text: '0 of 40' }, after: { amount: 40, text: '40 of 40' }, change: '+40' },
        ],
        source: 'Both patterns are injected by the data generator, so there is a known answer to test against.',
      },
    ],
    snippet: {
      path: 'sql/models.sql',
      lang: 'sql',
      note: 'The core of the rebuilt detector: a trailing median per bank and time of day, then a binomial z-score against it. The current day is excluded from its own baseline.',
      code: String.raw`windowed AS (
 SELECT *,median(p) OVER w med,count(*) OVER w history
 FROM grain WINDOW w AS(PARTITION BY bank_identifier,day_part ORDER BY date ROWS BETWEEN 28 PRECEDING AND 1 PRECEDING)
), scored AS (
 SELECT *,(p-med)/sqrt(med*(1-med)/attempts) z_score
 FROM windowed WHERE attempts>=40 AND history>=14 AND med>0 AND med<1
)`,
    },
    next: [
      'Bring in real observed payment data under verified terms, since the current findings only describe a simulation.',
      'Model refunds, reversals and settlement fees, which the present volume figures leave out.',
      'Add baselines that account for seasonality and holidays, then authentication and isolated SQL workers before any network deployment.',
    ],
    limitations: [
      'All operational data is synthetic. The outage and the merchant decline were planted, so finding them shows the method works and says nothing about a real payments business.',
      'It is a local, single-user application. It is not deployed and has no authentication.',
      'The corrections above followed an audit committed to the repository as docs/CLAUDE_INDEPENDENT_AUDIT.md. That was an AI-assisted review, not a third-party human one.',
      'An independent educational project. It is not affiliated with PhonePe; the optional public Pulse aggregates are kept apart from the simulated records.',
    ],
  },
  {
    slug: 'f1-podium-predictor',
    name: 'F1 Podium Predictor',
    tagline:
      'Predicts the top-three finishers of a Formula 1 Grand Prix from qualifying data, served as a Flask application.',
    category: 'Machine Learning · Web Application',
    period: 'Apr 2025 - Jun 2025',
    repo: 'https://github.com/ari2612sarkar/F1_Predictive_Neural_Network_APP',
    liveUrl: 'https://f1-podium-predictor.onrender.com',
    liveLabel: 'Live app (Render)',
    status: 'Working system',
    stack: ['Python', 'TensorFlow/Keras', 'scikit-learn', 'Pandas', 'Flask', 'Gunicorn', 'Render'],
    flow: ['Ergast data', 'Features', 'Preprocess', 'Classifier', 'Flask app'],
    problem:
      'Qualifying position is the strongest single signal for a Grand Prix result, but it is far from sufficient: driver form, constructor reliability and circuit characteristics all move the outcome. The question is how much of a podium result is predictable from pre-race information alone.',
    why:
      'It is a clean, honestly hard supervised problem with a real class imbalance (three podium places from twenty cars), which makes it a good test of whether a model has learned anything beyond "the pole-sitter usually finishes well".',
    built: [
      'A data pipeline over the Ergast F1 dataset (races, results, qualifying, drivers, constructors, lap times, pit stops and standings as CSV exports), cleaned into a single 2,169-row modelling table.',
      'Engineered features beyond raw qualifying position: `driver_confidence`, `constructor_reliability`, and active-driver/active-constructor flags, with modelling focused on the 2022–2024 seasons.',
      'A Keras binary classifier predicting top-three finish, with a scikit-learn ColumnTransformer preprocessor persisted alongside the model so inference applies exactly the training-time transform.',
      'A Flask application with per-Grand-Prix qualifying CSVs for the 2025 season, deployed on Render.',
    ],
    architecture: {
      caption: 'Ergast CSV exports → feature engineering → Keras classifier → Flask inference.',
      diagram: `Ergast F1 CSV exports            Feature engineering
  races · results                  · quali_pos
  qualifying · drivers    ──────►   · driver_confidence        ──► cleaned_data.csv
  constructors · standings          · constructor_reliability      (2,169 rows)
  lap_times · pit_stops             · active_driver/constructor
                                                │
                                                ▼
                            ColumnTransformer (scikit-learn)
                                                │
                                                ▼
                                Keras binary classifier  ──► f1_top3_model.keras
                                   top-3 finish: yes/no        preprocessor.joblib
                                                │
                                                ▼
                        Flask app  ──►  2025 qualifying CSVs per GP
                        (Gunicorn on Render)`,
    },
    decisions: [
      {
        title: 'Framed as binary top-3, not multi-class finishing position',
        body:
          'Predicting exact finishing order is a much harder problem with far less signal in pre-race data. Top-three-or-not is the question a podium prediction actually asks, and it gives a well-defined classification target.',
      },
      {
        title: 'The preprocessor is persisted with the model',
        body:
          'The fitted ColumnTransformer is saved as `preprocessor.joblib` and loaded at inference. Re-fitting transforms at serve time is a classic source of silent train/serve skew, especially with categorical encoding of drivers and constructors.',
      },
      {
        title: 'Modelling focused on 2022–2024',
        body:
          'The 2022 regulation change altered the competitive order substantially. Restricting the modelling window keeps the training distribution closer to the seasons being predicted, at the cost of a smaller dataset.',
      },
    ],
    challenges: [
      {
        challenge: 'Only 3 of ~20 cars reach the podium, so accuracy alone can look good while the model is useless.',
        resolution:
          'Per-class precision and recall are reported rather than headline accuracy. The positive (podium) class reaches precision 0.9125 and recall 0.8588, materially below the negative class at 0.9661/0.9799, which is the honest reading of the result.',
      },
      {
        challenge: 'Qualifying position dominates, risking a model that has learned nothing else.',
        resolution:
          'Driver-confidence and constructor-reliability features were engineered to carry form and mechanical-risk signal independent of grid slot.',
      },
    ],
    metrics: [
      { label: 'Test accuracy', value: '0.9562', note: 'held-out set, 434 samples' },
      { label: 'Podium-class precision', value: '0.9125', note: 'recall 0.8588, F1 0.8848, support 85' },
      { label: 'Non-podium precision', value: '0.9661', note: 'recall 0.9799, F1 0.9730, support 349' },
      { label: 'Macro F1', value: '0.9289', note: 'weighted F1 0.9557' },
      { label: 'Dataset', value: '2,169 rows', note: 'cleaned modelling table' },
    ],
    metricsVerified:
      'Read directly from the evaluation output committed in model/F1 Neural Network Model.ipynb: accuracy 0.956221, full per-class classification report, and confusion matrix [[342, 7], [12, 73]]. Row count verified as 2,169 data rows in model/cleaned_data.csv.',
    media: [
      {
        file: 'f1-podium',
        width: 1440,
        alt: 'F1 Podium Predictor results page showing a predicted top three for the Bahrain Grand Prix with a model score for each driver',
        caption: 'A prediction for the 2025 Bahrain Grand Prix, made from that weekend\'s qualifying data.',
      },
    ],
    next: [
      'Add the XGBoost and hybrid-ensemble comparison. The current public repository contains the neural network only: no XGBoost model or ensemble is present in it.',
      'Add FastF1 telemetry features. The repository uses Ergast CSV exports; FastF1 is not a dependency of it.',
      'Validate on the 2025 season as results arrive, since the model was trained on 2022–2024.',
    ],
    limitations: [
      'The verified held-out accuracy in this repository is 0.9562 for the neural network. A 0.9273 hybrid-model figure appears in the CV, but no XGBoost or hybrid model exists in the public repository, so that figure is not published here.',
      'FastF1 telemetry is not used in this repository. The data is the Ergast CSV dataset.',
      'A single held-out split, not cross-validated, on 434 test samples.',
    ],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
