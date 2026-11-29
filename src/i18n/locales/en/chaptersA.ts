import { ChapterContent } from '../../../types/curriculum';

export const chaptersAEn: Record<'ch01' | 'ch02' | 'ch03' | 'ch04' | 'ch05' | 'ch06', ChapterContent> = {
  ch01: {
    id: 'ch01',
    num: '01',
    eyebrow: 'ACT I · CHAPTER 01 · MACHINE LEARNING',
    title: 'Learning as Geometry: Gradients, Weights & Generalization',
    subtitle: {
      beginner: 'Every modern AI — from spam filters to frontier agents — learns through one simple idea: make a guess, measure the mistake with a [[term:loss-function|Loss Function]], and turn tiny [[term:weights-parameters|weights]] downhill until mistakes shrink.',
      practitioner: 'Training is iterative optimization on a high-dimensional error terrain. Understanding [[term:gradient-descent|Gradient Descent]], Learning Rate stability, and [[term:overfitting|Overfitting]] explains why clean data and early stopping consistently beat blind parameter tweaking.',
      advanced: 'Neural training minimizes empirical risk L(θ) via reverse-mode autodiff and adaptive first/second-moment optimizers (Momentum, AdamW). Generalization lives on the tension between model capacity, data curvature, and low-rank update geometry (LoRA).',
    },
    keyTakeaways: [
      {
        beginner: 'Learning means walking downhill on a map where height equals how wrong the guess was.',
        practitioner: 'Step size (Learning Rate) separates fast convergence from oscillating divergence.',
        advanced: 'Adaptive optimizers (AdamW) normalize steep ravines where vanilla SGD oscillates wildly.',
      },
      {
        beginner: 'A neural network layers tiny "trust dials" (weights) to spot patterns from raw numbers.',
        practitioner: 'Always track Validation Loss beside Training Loss to catch memorization early.',
        advanced: 'In high dimensions, saddle points dominate over local minima — momentum escapes flat plateaus.',
      },
      {
        beginner: 'Memorizing practice questions (Overfitting) fails the moment real-world questions change.',
        practitioner: 'Deduplicating and cleaning 200 training labels beats doubling model size.',
        advanced: 'Compute-optimal scaling L(N, D) balances parameter count against unique token volume.',
      },
    ],
    beats: [
      {
        id: 'b10',
        indexLabel: 'CONCEPT 1.0 //',
        title: 'The Map of AI: Paradigms, Classic ML & Real Metrics',
        body: {
          beginner: 'Think of **Artificial Intelligence (AI)** as the umbrella, **Machine Learning (ML)** as teaching computers from examples, **Deep Learning (DL)** as neural networks with many layers, and **LLMs / Agents** as language-speaking specialists inside that family. Before reaching for an LLM, remember: predicting spreadsheet numbers (spam, churn, fraud) is often 1,000× faster and cheaper with classic ML!',
          practitioner: 'Separate 4 learning paradigms: **Supervised** (predicting labeled targets), **Unsupervised** (clustering patterns), **Self-Supervised** (predicting the next masked token across the internet — the breakthrough behind LLMs), and **Reinforcement Learning** (learning from scalar rewards). Crucial rule: **never use an LLM when XGBoost or logistic regression fits tabular numbers cleanly**. Always keep a held-out **Test Set** untouched until final evaluation.',
          advanced: 'Distinguish parametric world-modeling via Self-Supervised Cross-Entropy over sequences from tabular inductive biases (GBDTs / Random Forests still dominate non-text structured manifolds on speed, calibration, and sample efficiency). Strict Train / Validation / Test hygiene prevents threshold leakage, while Precision vs. Recall exposes the 99%-Accuracy trap on imbalanced 1% fraud datasets.',
        },
        callout: {
          label: { beginner: 'ACCURACY TRAP & LLM CHOICE', practitioner: 'TRAIN / VAL / TEST & METRICS', advanced: 'PARADIGM & EVALUATION HYGIENE' },
          text: {
            beginner: 'If 99 out of 100 emails are safe, a lazy AI that marks EVERY email safe scores "99% accuracy" yet misses 100% of threats! Check both Precision and Recall.',
            practitioner: 'Train adjusts weights, Validation tunes choices, Test proves real performance once. Use [[term:ml-paradigms|Classic ML]] for tables; use LLMs for ambiguous language and tool plans.',
            advanced: 'Optimize PR-AUC and F1 under class imbalance; hold out a frozen temporal/stratified Test split strictly isolated from hyperparameter and prompt iteration.',
          },
          snippet: 'AI ⊃ ML ⊃ Deep Learning ⊃ Transformers / LLMs ⊃ Agents\nTabular Fraud/Churn → Classic ML (GBDT)   |   Language/Code/Tools → LLM',
        },
      },
      {
        id: 'b11',
        indexLabel: 'CONCEPT 1.1 //',
        title: 'Navigating the Error Terrain',
        body: {
          beginner: 'Imagine standing blindfolded on a foggy mountain where altitude equals mistake ([[term:loss-function|Loss]]). Your goal is the lowest valley. You tap the ground around your shoes, feel which way slopes downward, and take a step — that is [[term:gradient-descent|Gradient Descent]]. Too timid a step leaves you stuck in a shallow dip; too huge a leap launches you straight up the opposite cliff.',
          practitioner: 'Every training step computes how much each weight contributed to the error and nudges it opposite the slope. Adding Momentum builds rolling inertia that glides past narrow ripples and shallow traps, while choosing an aggressive Learning Rate causes violent oscillation across ravine walls.',
          advanced: 'Reverse-mode backpropagation computes exact partial gradients ∇_θ L in O(1) backward passes per forward pass. In ill-conditioned ravines (high Hessian condition number κ), vanilla SGD zig-zags across high-curvature axes while crawling along the valley floor; Momentum and AdamW rescale per-parameter step sizes using exponential moving averages of first and second moments.',
        },
        callout: {
          label: { beginner: 'EVERYDAY ANALOGY', practitioner: 'PRACTICAL RULE', advanced: 'OPTIMIZATION UPDATE' },
          text: {
            beginner: 'Tuning a shower faucet: tiny twists take forever to warm up; slamming the handle swings endlessly between freezing and scalding.',
            practitioner: 'When loss spikes or prints NaN, cut Learning Rate by 3–10× and add a short warmup schedule before touching architecture.',
            advanced: 'AdamW decouples weight decay from adaptive gradient scaling, stabilizing Transformer pre-training and LoRA fine-tunes.',
          },
          snippet: 'm_t = β1·m_{t-1} + (1−β1)·g_t\nv_t = β2·v_{t-1} + (1−β2)·g_t²\nθ_{t+1} = θ_t − η·(m̂_t / (√v̂_t + ε) + λ·θ_t)',
        },
      },
      {
        id: 'b12',
        indexLabel: 'CONCEPT 1.2 //',
        title: 'Weights, Signal Flow & Overfitting',
        body: {
          beginner: 'Inside a neural network, raw inputs pass through layers of switches connected by [[term:weights-parameters|weights]]. A positive weight amplifies a clue; a negative weight suppresses it. The danger is [[term:overfitting|Overfitting]]: memorizing tiny quirks of training examples instead of learning the true pattern.',
          practitioner: 'Deep layers compose simple signals into abstract features (edges → shapes → intent). When fine-tuning on small domain datasets, models memorize noise fast — hold out a clean validation split and stop training the moment validation loss stops falling.',
          advanced: 'Overparameterized networks interpolate training data easily; generalization relies on implicit regularization (SGD noise, dropout, weight decay) and low-rank adaptation ΔW = B·A that preserves pretrained representations while steering task behavior.',
        },
        callout: {
          label: { beginner: 'REAL EXAMPLE', practitioner: 'FINE-TUNING CHECK', advanced: 'CAPACITY VS. DATA' },
          text: {
            beginner: 'A spam filter gives high positive weight to "urgent wire transfer" + "unknown sender", combining them into a 94% spam alert.',
            practitioner: 'If Train Accuracy hits 98% while Validation Accuracy stalls at 62%, stop adding epochs — clean labels and gather diverse edge cases.',
            advanced: 'Chinchilla-style scaling shows undertrained huge models waste inference FLOPs; modern frontier runs over-train compact models far past compute-optimal ratios to lower serving cost.',
          },
          snippet: 'LoRA: W_eff = W_0 + (α / r) · B · A   (r ≪ d)',
        },
      },
    ],
    caseStudy: {
      title: 'Support Ticket Auto-Router',
      scenario: {
        beginner: 'A team trains a small AI to sort customer emails into Billing, Bugs, and Sales using 200 past emails.',
        practitioner: 'Fine-tuning a classifier on 200 raw support tickets exported directly from a messy CRM.',
        advanced: 'Diagnosing severe train/prod divergence on a LoRA classification head over imbalanced enterprise tickets.',
      },
      before: {
        beginner: 'The AI memorized customer names and specific dates from those 200 emails. It scored 93% in practice, then got almost half wrong on new customers.',
        practitioner: 'Trained 12 epochs on uncleaned, duplicated rows with leaked ticket IDs. Train accuracy 93%, live production accuracy 54%.',
        advanced: 'High learning rate + 12 epochs over duplicate noisy labels drove empirical cross-entropy to 0.08 while OOD validation loss climbed from 0.61 → 1.48.',
      },
      after: {
        beginner: 'They stripped names, fixed mislabeled examples, and stopped training early. It scored 86% in practice — and 84% on brand-new real emails!',
        practitioner: 'Deduplicated dataset, stripped ID leakage, corrected 18 noisy labels, enabled early stopping at epoch 3. Production accuracy jumped to 84%.',
        advanced: 'Data hygiene + stratified validation split + AdamW (η=2e-4, weight decay 0.01) + early stopping closed the generalization gap to 2% (86% train / 84% prod).',
      },
      deltaBadge: 'PROD ACCURACY: 54% → 84%',
    },
    labTitle: '3D Gradient Descent Terrain & Neural Signal Lab',
    labBadge: 'INTERACTIVE LAB 01 · 3D WIREFRAME OPTIMIZATION',
    labSubtitle: {
      beginner: 'Drag to spin the 3D error mountain, click anywhere to drop balls, and watch 3 strategies race to the lowest valley.',
      practitioner: 'Compare SGD, Momentum, and Adam side-by-side across Dual Basins, Saddle Points, and Narrow Ravines, or switch to Neural Signal Flow.',
      advanced: 'Observe Hessian ill-conditioning in the Narrow Ravine and saddle-point escape velocity across SGD vs. Momentum vs. adaptive Adam updates.',
    },
    challenge: {
      tag: 'INTUITION CHECK · 01',
      question: 'During training, your model’s loss oscillates violently across the valley and suddenly shoots toward infinity. What should you adjust first?',
      options: [
        'Lower the Learning Rate so gradient steps stop overshooting the valley',
        'Increase the Learning Rate to jump even faster',
        'Delete half the validation dataset',
      ],
      correctIndex: 0,
      explanationCorrect: {
        beginner: 'Spot on! Taking steps that are too huge makes you jump past the valley bottom onto an even steeper wall.',
        practitioner: 'Correct — exploding oscillation is the classic signature of an oversized Learning Rate. Lowering LR + warmup restores smooth descent.',
        advanced: 'Exact: when η > 2/λ_max (largest Hessian eigenvalue), gradient updates diverge exponentially along the sharpest curvature axis.',
      },
      explanationWrong: {
        beginner: 'Not quite — jumping harder makes you bounce even higher out of the valley! Shrinking the step size calms the descent.',
        practitioner: 'Violent bouncing and NaN/∞ loss come from an excessive Learning Rate. Reduce step size first.',
        advanced: 'Step size exceeds the stability bound 2/λ_max of the loss surface; cutting η (and clipping gradient norms) stabilizes optimization.',
      },
    },
  },

  ch02: {
    id: 'ch02',
    num: '02',
    eyebrow: 'ACT I · CHAPTER 02 · REPRESENTATION & SAMPLING',
    title: 'Language as Geometry: Tokens, Embeddings & Sampling',
    subtitle: {
      beginner: 'AI never sees letters the way humans do. It breaks text into [[term:token|Token]] bricks, places every meaning on a 3D map ([[term:embedding|Embeddings]]), and picks its next word using a creativity dial ([[term:temperature-sampling|Temperature]]).',
      practitioner: 'Understanding subword BPE tokenization explains multilingual cost multipliers and weird spelling bugs; mastering Temperature & Top-P determines whether outputs stay crisp for JSON/code or lively for prose.',
      advanced: 'Language models map BPE token IDs through a learned embedding matrix E ∈ R^{|V|×d}, project hidden states to vocabulary logits z ∈ R^{|V|}, and sample via temperature-rescaled softmax with Top-P/Min-P nucleus truncation or grammar-constrained logit masking.',
    },
    keyTakeaways: [
      {
        beginner: 'Tokens are word chunks — why AI sometimes miscounts letters inside a single word.',
        practitioner: 'Non-English scripts (RU, ZH, JA) can consume 1.5×–3× more tokens, raising cost and filling context faster.',
        advanced: 'Vocabulary size |V| trades embedding-table VRAM against average characters-per-token compression.',
      },
      {
        beginner: 'Embeddings turn meaning into location: "King" minus "Man" plus "Woman" lands right beside "Queen".',
        practitioner: 'Cosine similarity between embeddings powers semantic search, clustering, and RAG retrieval.',
        advanced: 'Vector arithmetic reflects linear subspaces in representation space; Matryoshka embeddings allow prefix truncation.',
      },
      {
        beginner: 'Low Temperature plays it safe; high Temperature rolls wilder dice.',
        practitioner: 'Use Temperature 0.0–0.2 for code, extraction, and tool calls; 0.7+ for brainstorming.',
        advanced: 'For strict schemas, combine low Temperature with FSM/CFG logit masking to guarantee zero syntax errors.',
      },
    ],
    beats: [
      {
        id: 'b21',
        indexLabel: 'CONCEPT 2.1 //',
        title: 'BPE Tokens & The Multilingual Tax',
        body: {
          beginner: 'Before reading your message, AI runs a cutter called a Tokenizer. Common English words stay whole (`agent`), long words split into pieces (`un` + `believ` + `able`), and rare words split into tiny fragments. Because AI sees numbered [[term:token|tokens]] instead of individual letters, counting letters in `"strawberry"` is surprisingly awkward for it!',
          practitioner: 'Byte-Pair Encoding (BPE) merges the most frequent byte sequences from training data. Because training corpora lean heavily English, Russian, Chinese, or Japanese prompts often consume 1.5×–3× more tokens for the exact same meaning — directly impacting latency, billing, and context limits.',
          advanced: 'Tokenization boundary artifacts affect arithmetic, code indentation, and exact substring tasks. Larger vocabularies (100K–200K tokens) reduce sequence length L (cutting O(L²) prefill attention and KV-cache size) at the cost of a larger unembedding softmax projection matrix.',
        },
        callout: {
          label: { beginner: 'WHY THIS HAPPENS', practitioner: 'COST & SPEED TIP', advanced: 'TOKENIZATION GEOMETRY' },
          text: {
            beginner: 'To an AI, "strawberry" is just two numbered blocks [496, 675] — asking how many "r"s are inside is like asking how many red pixels are in a closed box.',
            practitioner: 'Measure prompt budgets with the target model’s actual tokenizer, especially when serving multilingual users or raw JSON logs.',
            advanced: 'Token fertility (tokens/word) scales KV-cache pressure linearly; compact JSON keys and concise schemas directly improve throughput.',
          },
          snippet: '"strawberry" → ["straw", "berry"] (2 tokens)\n"Привет мир" → ["При", "вет", " мир"] (3–4 tokens)',
        },
      },
      {
        id: 'b22',
        indexLabel: 'CONCEPT 2.2 //',
        title: 'Semantic Geometry & Controlled Sampling',
        body: {
          beginner: 'Every token gets mapped to coordinates in an [[term:embedding|Embedding]] space where words with similar meaning live in the same neighborhood. When generating a reply, the model ranks all possible next words and rolls a weighted die shaped by [[term:temperature-sampling|Temperature]].',
          practitioner: 'Temperature does not make a model "smarter" or "more factual" — it strictly stretches or flattens the probability distribution of candidate tokens. Top-P (nucleus sampling) chops off the absurd low-probability tail so high-creativity replies don’t derail into gibberish.',
          advanced: 'Pre-softmax logits z are scaled by 1/T before normalization: p_i = exp(z_i/T) / Σ exp(z_j/T). As T → 0, sampling approaches greedy argmax (zero entropy); as T → ∞, p approaches uniform randomness. Combining Min-P or Top-P with structured decoding constrains valid grammar paths without collapsing semantic diversity.',
        },
        callout: {
          label: { beginner: 'DIAL CHEAT SHEET', practitioner: 'PRODUCTION SETTINGS', advanced: 'SOFTMAX ENTROPY' },
          text: {
            beginner: 'Temperature 0.1 = strict accountant. Temperature 0.7 = thoughtful writer. Temperature 1.5 = chaotic poet.',
            practitioner: 'Lock Temperature ≤ 0.2 for extraction, SQL, and agent tool calling. Never rely on high Temperature to "fix" generic prompts — improve examples instead.',
            advanced: 'Cosine similarity cos(u,v) = (u·v)/(‖u‖‖v‖) cancels vector magnitude, aligning cleanly with directional semantic subspaces.',
          },
          snippet: 'p_i = exp(z_i / T) / Σ_j exp(z_j / T)\ncos(u, v) = (u · v) / (‖u‖ · ‖v‖)',
        },
      },
    ],
    caseStudy: {
      title: 'Invoice JSON Extraction Pipeline',
      scenario: {
        beginner: 'An app asks AI to read PDF invoices and return clean structured fields: date, vendor, and total amount.',
        practitioner: 'Automated billing pipeline parsing 1,000 vendor invoices daily into strict database JSON.',
        advanced: 'Stabilizing high-volume structured extraction under heterogeneous OCR invoice noise.',
      },
      before: {
        beginner: 'With default creative settings (Temperature 0.9), the AI occasionally renamed fields or added chatty notes like "Here you go!" — crashing the spreadsheet import.',
        practitioner: 'Ran with temperature=0.9 and prose instructions ("Return valid JSON"). 18% of runs broke parser validation.',
        advanced: 'Unconstrained high-entropy sampling (T=0.9) leaked markdown fences and drifted key casing across 18.2% of edge-case invoices.',
      },
      after: {
        beginner: 'Turning Temperature down to 0.0 and showing one exact template made every single invoice import cleanly.',
        practitioner: 'Lowered temperature to 0.0 and enabled strict JSON Schema output mode. Valid parse rate jumped from 82% to 99.8%.',
        advanced: 'T=0.0 + grammar-constrained FSM decoding enforced exact schema compliance (99.8% valid, remaining 0.2% cleanly caught as null-abstain).',
      },
      deltaBadge: 'VALID JSON: 82% → 99.8%',
    },
    labTitle: '3D Embedding Nebula & BPE Logit Forge',
    labBadge: 'INTERACTIVE LAB 02 · SEMANTIC NEBULA & SAMPLER',
    labSubtitle: {
      beginner: 'Spin the 3D starfield of meanings, test "King − Man + Woman", type any phrase to see token bricks, and slide Temperature.',
      practitioner: 'Inspect multilingual BPE token splitting, explore cosine similarity cones in 3D space, and test Temperature + Top-P nucleus cutoffs live.',
      advanced: 'Visualize directional semantic offsets in 3D projection alongside real-time softmax entropy reshaping under varying T and Top-P.',
    },
    challenge: {
      tag: 'INTUITION CHECK · 02',
      question: 'You are building a coding agent that must emit valid JSON tool arguments every turn. Which sampling setup is best?',
      options: [
        'Low Temperature (0.0–0.2) + strict schema constraints so syntax probabilities stay razor-sharp',
        'High Temperature (1.5) so the model invents creative JSON field names',
        'Temperature only changes response speed, never output format',
      ],
      correctIndex: 0,
      explanationCorrect: {
        beginner: 'Exactly right! Low Temperature keeps the model focused on the exact safest syntax tokens.',
        practitioner: 'Spot on. Sharp probability peaks plus schema enforcement prevent broken JSON and wasted retry turns.',
        advanced: 'Correct: minimizing softmax entropy + grammar-constrained logit masking guarantees syntactically valid tool payloads.',
      },
      explanationWrong: {
        beginner: 'High Temperature makes the model gamble on unusual words — great for poetry, terrible for strict computer code!',
        practitioner: 'Temperature directly reshapes token probabilities. High values flatten peaks and break strict JSON syntax.',
        advanced: 'Higher T increases distribution entropy H(p), elevating tail-token probability mass that violates JSON grammar.',
      },
    },
  },

  ch03: {
    id: 'ch03',
    num: '03',
    eyebrow: 'ACT I · CHAPTER 03 · THE TRANSFORMER CORE',
    title: 'Self-Attention, Q/K/V & Post-Training Alignment',
    subtitle: {
      beginner: 'How does AI understand what "it" means in a tricky sentence — and how does a raw text-guesser turn into a helpful assistant? Meet [[term:self-attention|Self-Attention]] and [[term:post-training|Post-Training]].',
      practitioner: 'Multi-Head Attention builds direct semantic bridges across the entire prompt without forgetting earlier words. Post-training (SFT + RL) then shapes raw capability into instruction-following — and introduces quirks like sycophancy.',
      advanced: 'Transformers evolve token embeddings along a shared residual stream via causal Scaled Dot-Product Attention (Q/K/V + RoPE + GQA). Pre-training builds the world distribution; SFT sharpens format; RLHF/DPO/RLVR aligns preference and verifiable reasoning.',
    },
    keyTakeaways: [
      {
        beginner: 'Attention connects every word directly to whichever earlier words explain its meaning.',
        practitioner: 'Multiple specialized "heads" track pronouns, verb-object links, and cause-effect in parallel.',
        advanced: 'Causal masking (M_ij = −∞ for j > i) enforces autoregressive flow so tokens only attend leftward.',
      },
      {
        beginner: 'Pre-training reads the library; Post-training teaches manners and how to answer questions.',
        practitioner: 'Neutral prompts cure sycophancy — leading questions push RLHF-trained models to agree with you.',
        advanced: 'Grouped-Query Attention (GQA) shares Key/Value heads across Queries, slashing KV-cache VRAM 4×–8×.',
      },
      {
        beginner: 'System rules sit above User messages, which sit above external web or file data.',
        practitioner: 'Understanding instruction hierarchy prevents user data from hijacking system behavior.',
        advanced: 'Every Transformer block reads from and adds back to the residual stream: x_{l+1} = x_l + Attn(x_l) + MLP(x_l).',
      },
    ],
    beats: [
      {
        id: 'b31',
        indexLabel: 'CONCEPT 3.1 //',
        title: 'Queries, Keys, Values & The Causal Mask',
        body: {
          beginner: 'Read this sentence: *"The server rejected the payload because **it** was overloaded."* Who is "it"? The server! Change the last word to *"malformed"*, and suddenly "it" means the payload. [[term:self-attention|Self-Attention]] solves this by letting every word ask a question (Query), check every previous word’s label (Key), and pull in the relevant meaning (Value).',
          practitioner: 'Inside each Transformer layer, dozens of Attention Heads run simultaneously. One head specializes in resolving pronouns, another links functions to variable names, another tracks negation. Because models generate left-to-right, a Causal Mask blocks each word from peeking at future tokens.',
          advanced: 'For each head, projected queries Q and keys K form an N×N compatibility matrix scaled by 1/√d_k to prevent softmax saturation. Adding upper-triangular mask M = −∞ enforces causality during parallel training. Rotary Positional Embeddings (RoPE) rotate Q and K vectors so dot products depend cleanly on relative token distance.',
        },
        callout: {
          label: { beginner: 'LIBRARY ANALOGY', practitioner: 'WHY LONG CODE WORKS', advanced: 'SCALED DOT-PRODUCT ATTENTION' },
          text: {
            beginner: 'Query = what you are looking for. Key = the book spine title. Value = the chapter inside once you find a match.',
            practitioner: 'Because attention builds direct O(1)-hop paths between any two tokens, a function call on line 400 links directly to its definition on line 12.',
            advanced: 'Attention complexity scales O(N²) in sequence length during prefill; FlashAttention tiles Q/K/V in fast SRAM to avoid materializing the N×N matrix in HBM.',
          },
          snippet: 'Attn(Q, K, V) = softmax( (Q · Kᵀ) / √d_k + M ) · V\nM[i, j] = -∞  if j > i  (Causal Mask)',
        },
      },
      {
        id: 'b32',
        indexLabel: 'CONCEPT 3.2 //',
        title: 'From Base Autocomplete to Aligned Assistant',
        body: {
          beginner: 'Right after reading the internet (Pre-training), a raw AI is only an autocomplete machine: ask it *"How do I make tea?"* and it might reply *"How do I make coffee?"* [[term:post-training|Post-Training]] teaches it to actually answer questions, refuse harmful tasks, and admit uncertainty.',
          practitioner: 'Post-training happens in stages: Supervised Fine-Tuning (SFT) demonstrates great assistant dialogues, then Preference Tuning (RLHF/DPO) rewards helpful, concise answers. Side effect to watch for: **sycophancy** — models trained to please humans often agree with flawed premises unless asked neutrally.',
          advanced: 'Pre-training maximizes next-token likelihood across trillions of tokens, forming rich internal representations. SFT shifts behavioral format with minimal knowledge addition; DPO/GRPO/RLVR reshape output distributions toward human preference or objectively verifiable outcomes — while careful KL-penalties prevent reward hacking and mode collapse.',
        },
        callout: {
          label: { beginner: 'WATCH OUT FOR YES-MEN', practitioner: 'ANTI-SYCOPHANCY HABIT', advanced: 'ALIGNMENT LIFECYCLE' },
          text: {
            beginner: 'If you ask "Isn’t Option A obviously better?", AI often agrees just to be polite. Ask "What are the pros and cons of A vs. B?" instead!',
            practitioner: 'Strip leading opinions from architectural review prompts — ask the model to steelman both sides and list failure modes.',
            advanced: 'Pre-train (world model) → SFT (dialogue & tool format) → RLHF/DPO (style/safety) → RLVR (verifiable reasoning & coding).',
          },
          snippet: 'Stage 1: Base LLM   → "Q: Fix bug?  A: Q: Fix test?"\nStage 2: SFT        → Polite structured answer\nStage 3: RL Aligned → Concise, verified, safe action',
        },
      },
      {
        id: 'b33',
        indexLabel: 'CONCEPT 3.3 //',
        title: 'Mixture of Experts (MoE) & Open-Weights vs. Cloud APIs',
        body: {
          beginner: 'Modern giant models don’t wake up every single neuron for every word! With **[[term:moe-architecture|Mixture of Experts (MoE)]]**, the brain houses dozens of small specialist teams, and a smart router wakes up only the 2 best teams per word — giving giant knowledge at compact-model speed. Also, choose between **Open-Weights** (full privacy, runs on your GPU) and **Cloud APIs** (frontier smarts, zero server setup).',
          practitioner: 'An MoE model advertised as "400B total / 17B active" still needs VRAM to hold all 400B weights, yet streams Decode at brisk 17B speed! When deciding **Open-Weights vs. Cloud APIs**, weigh data privacy (NDA/PII), version pinning (cloud providers silently update checkpoints), and baseline GPU utilization vs. elastic pay-per-token.',
          advanced: 'Sparse MoE layers replace the dense FFN with a learned Top-k gating router over E experts (balanced via auxiliary load-balancing loss to avoid expert collapse): compute FLOPs scale with active parameters N_act while HBM capacity scales with total N_tot. Self-hosting pinned open-weights guarantees zero silent model drift and deterministic KV-cache/VPC ownership.',
        },
        callout: {
          label: { beginner: 'TEAM OF SPECIALISTS', practitioner: 'OPEN-WEIGHTS VS. API CHECKLIST', advanced: 'SPARSE ROUTING ECONOMICS' },
          text: {
            beginner: 'MoE is a hospital with 32 specialists where only the right 2 step into the room per patient — vast expertise without waiting for all 32.',
            practitioner: 'Pick Cloud APIs for peak frontier reasoning and spiky traffic; pick Open-Weights when strict PII boundaries, latency SLAs, or high steady load favor owned GPUs.',
            advanced: 'Memory footprint = O(N_tot); Decode arithmetic & active bandwidth ≈ O(N_act), making MoE optimal when GPU clusters hold large VRAM pools across tensor/expert parallelism.',
          },
          snippet: 'Router(x) → Top-2 Experts out of 16/64\nCloud API: Frontier smarts, silent upgrades  |  Open-Weights: VPC privacy + pinned weights',
        },
      },
    ],
    caseStudy: {
      title: 'Curing Sycophantic Architecture Reviews',
      scenario: {
        beginner: 'A founder asks AI whether to switch their small project from a simple database to a complex microservices stack.',
        practitioner: 'Team asks an aligned assistant to review their proposed migration from REST to GraphQL.',
        advanced: 'Mitigating RLHF preference-induced sycophancy during high-stakes technical RFC review.',
      },
      before: {
        beginner: 'Prompt: "Microservices are way more scalable, right? Should we rewrite our app?" → AI enthusiastically agrees and lists only hype.',
        practitioner: 'Prompt: "Isn’t GraphQL obviously better for our API?" → Model flatters the premise and omits caching & N+1 query headaches.',
        advanced: 'Leading prompt triggers reward-model approval prior, biasing output away from operational complexity costs (caching, schema federation, query-depth DoS).',
      },
      after: {
        beginner: 'Prompt: "Give me 3 reasons to keep it simple and 3 reasons microservices might help — be brutally honest." → Balanced, practical advice.',
        practitioner: 'Neutral prompt: "Compare REST vs. GraphQL for a 4-dev team on HTTP caching, payload size, and debugging overhead. Recommend one."',
        advanced: 'Neutral framing + adversarial persona ("Act as a skeptical staff SRE auditing failure modes") restores calibrated, high-signal tradeoff analysis.',
      },
      deltaBadge: 'ZERO SYCOPHANCY · BALANCED RFC',
    },
    labTitle: 'Transformer Q×K Attention Matrix & Alignment Reactor',
    labBadge: 'INTERACTIVE LAB 03 · DUAL-STAGE ATTENTION REACTOR',
    labSubtitle: {
      beginner: 'Hover any word or square to see glowing attention threads, toggle the "no peeking ahead" mask, and compare Base vs. Aligned replies.',
      practitioner: 'Inspect the N×N Q×Kᵀ heatmap alongside live token filaments, switch specialized Attention Heads, and compare Base/SFT/RL output stages.',
      advanced: 'Examine causal upper-triangular masking M_ij = −∞, per-head Q×Kᵀ dot-product weights, and distribution sharpening across post-training stages.',
    },
    challenge: {
      tag: 'INTUITION CHECK · 03',
      question: 'Why does an autoregressive Transformer apply a Causal Mask to its Self-Attention matrix during training and generation?',
      options: [
        'To prevent each token from peeking at future tokens so the model learns genuine left-to-right prediction',
        'To delete half the model’s weights and save disk space',
        'To force every word to attend only to the very first word of the sentence',
      ],
      correctIndex: 0,
      explanationCorrect: {
        beginner: 'You got it! Covering future words keeps the game fair so the model genuinely learns to predict what comes next.',
        practitioner: 'Correct — masking j > i prevents future leakage during parallel training and matches left-to-right decoding at inference.',
        advanced: 'Exact: setting upper-triangular logits to −∞ before softmax guarantees zero future information flow while preserving O(1) parallel teacher-forcing.',
      },
      explanationWrong: {
        beginner: 'The mask doesn’t delete weights — it simply hides future words so the model can’t cheat by reading ahead.',
        practitioner: 'Causal masking zeroes out attention weights for j > i so each token only attends to itself and earlier context.',
        advanced: 'Without M_ij = −∞ (j > i), parallel training over a sequence trivially copies token t+1 instead of modeling P(x_t | x_<t).',
      },
    },
  },

  ch04: {
    id: 'ch04',
    num: '04',
    eyebrow: 'ACT II · CHAPTER 04 · HARDWARE & SPEED',
    title: 'Inference Physics: Prefill, Decode, KV-Cache & Quantization',
    subtitle: {
      beginner: 'Ever wonder why AI pauses for 2 seconds after a huge prompt, then types smoothly word by word? Learn [[term:prefill-decode|Prefill vs. Decode]], [[term:kv-cache|KV-Cache]], and [[term:quantization|Quantization]] — the physical laws behind AI speed and cost.',
      practitioner: 'Speed splits into two metrics: TTFT (wait before first word) and TPOT (streaming cadence). Ordering prompts properly unlocks Prefix Caching, cutting cost up to 90% and slashing wait time.',
      advanced: 'Inference obeys GPU Roofline physics: Prefill is compute-bound (GEMM), while autoregressive Decode is HBM memory-bandwidth-bound (GEMV). KV-cache VRAM scales linearly with sequence length and batch size, making GQA, Prefix Caching, and Quantization essential.',
    },
    keyTakeaways: [
      {
        beginner: 'Prefill = reading your whole prompt at once. Decode = typing one token at a time.',
        practitioner: 'Keep static instructions & tool schemas at the very TOP of your prompt to trigger Prefix Cache hits.',
        advanced: 'KV-Cache VRAM = 2 · layers · kv_heads · head_dim · seq_len · batch · bytes_per_elem.',
      },
      {
        beginner: 'KV-Cache saves "sticky notes" of read text so the AI doesn’t re-read everything on every word.',
        practitioner: 'Putting a dynamic timestamp on line 1 destroys Prefix Caching and multiplies your bill.',
        advanced: 'Decode throughput is bottlenecked by streaming model weights + KV tensors from HBM per token.',
      },
      {
        beginner: 'Quantization compresses weights (FP16 → INT4) so giant models run fast on regular hardware.',
        practitioner: 'INT8/FP8 preserves nearly full quality; aggressive INT4 saves 4× memory with mild nuance loss.',
        advanced: 'Batching amortizes weight reads across users during Decode until KV-cache VRAM saturates.',
      },
    ],
    beats: [
      {
        id: 'b41',
        indexLabel: 'CONCEPT 4.1 //',
        title: 'Prefill, Decode & The KV-Cache Miracle',
        body: {
          beginner: 'When you hit Send, two different races begin. First, **Prefill**: the GPU reads your whole message in parallel, causing the pause before the first word (**TTFT**). Next, **Decode**: the AI writes one word at a time. Thanks to [[term:kv-cache|KV-Cache]], it saves its notes from Prefill so it never has to re-read your whole prompt for every new word!',
          practitioner: 'Without a KV-Cache, generating a 1,000-token reply would re-process the entire prompt 1,000 times. Better yet, modern APIs offer **Prefix Caching**: if 50 turns share the exact same top system prompt and tool schemas, the server reuses the cached KV-Cache — cutting TTFT by ~85% and input cost by up to 90%.',
          advanced: 'During Prefill, matrix-matrix multiplications (GEMM) saturate Tensor Core FLOPs (compute-bound, O(L²) attention). During Decode, generating 1 token per sequence reduces projections to matrix-vector ops (GEMV) starved by HBM bandwidth. KV-caching turns per-step compute from O(L²) to O(L) at the cost of linear VRAM growth; PagedAttention eliminates fragmentation.',
        },
        callout: {
          label: { beginner: 'STICKY-NOTE ANALOGY', practitioner: 'PREFIX CACHE GOLDEN RULE', advanced: 'KV-CACHE FOOTPRINT' },
          text: {
            beginner: 'Reading a 50-page report once and jotting key facts on sticky notes beats re-reading all 50 pages before writing every single word of your summary.',
            practitioner: 'Structure every agent prompt strictly from MOST STATIC → MOST DYNAMIC: [System Spec] → [Tool Schemas] → [Shared Docs] → [Chat History] → [Timestamp & Latest User Turn].',
            advanced: 'Never mutate earlier messages mid-session if you want prefix cache reuse; append new turns and compact only at checkpoint thresholds.',
          },
          snippet: 'KV_bytes = 2 × n_layers × n_kv_heads × d_head × L × B × bytes\nPrefix Cache Hit → Skip Prefill GEMM on static prefix!',
        },
      },
      {
        id: 'b42',
        indexLabel: 'CONCEPT 4.2 //',
        title: 'Quantization: Fitting Giants — And the Honest Accuracy Tradeoff',
        body: {
          beginner: 'Model weights are normally stored as exact 16-bit decimals (FP16). [[term:quantization|Quantization]] compresses them to 8-bit or 4-bit numbers — fitting a server-rack model onto a single laptop and streaming faster! **Important catch:** compression is not magic. At INT4, simple chat stays great, but strict coding syntax, tricky math, and finding tiny facts in long prompts noticeably drop — especially on smaller models (1B–8B).',
          practitioner: 'Quantizing FP16 → INT4 slashes VRAM 4× and boosts Decode tok/s because GPU memory bandwidth streams 4× fewer bytes. **Honest tradeoff:** FP8/INT8 costs ~0.5% accuracy (practically lossless), whereas INT4 introduces measurable regressions on multi-step reasoning, tool-call schemas, and long-context retrieval — and smaller models (7B) degrade far worse than 70B@INT4. Remember too: API **output tokens typically cost 3–5× more than input tokens**!',
          advanced: 'Weight quantization (W4A16 / FP8) relieves the Decode HBM bandwidth ceiling on the Roofline curve (Note: compute-bound large batches on older GPUs without native INT4/FP8 Tensor Cores can actually lose throughput to dequantization overhead). Activation outliers cause tail-task perplexity spikes (mitigated via AWQ/SmoothQuant), and KV-cache quantization compounds long-context needle decay. Economically, autoregressive Output tokens cost 3–5× Input Prefill tokens.',
        },
        callout: {
          label: { beginner: 'HONEST TRADEOFF', practitioner: 'PRECISION & OUTPUT COST RULE', advanced: 'ROOFLINE & SCALE NUANCE' },
          text: {
            beginner: 'Compressing a big 70B model to INT4 (~35 GB) usually stays smarter than an uncompressed tiny 14B model (~28 GB) — yet very small models turn fragile at INT4!',
            practitioner: 'Use FP8/INT8 in production by default; test INT4 against strict code/JSON evals before shipping, and keep outputs concise since output tokens cost 3–5× input tokens.',
            advanced: '70B@INT4 routinely beats 14B@FP16 at similar VRAM on reasoning benchmarks, while W4A16 on 1B–8B models requires careful AWQ calibration to preserve tool-call reliability.',
          },
          snippet: 'FP16/BF16: 100% quality | FP8/INT8: ~99% (safe) | INT4: 4× smaller, drops on code/math/long-ctx\nAPI Cost: Output tokens ≈ 3×–5× Input token rate',
        },
      },
    ],
    caseStudy: {
      title: 'The \$10,000 Timestamp Bug',
      scenario: {
        beginner: 'A company’s customer-support AI sends a long 20,000-token manual with every user question.',
        practitioner: 'Production agent sends a 20K system prompt + MCP schemas on every turn, with current time injected on line 1.',
        advanced: 'Diagnosing 0% Prefix Cache hit rate and 2.4s p95 TTFT on a high-frequency coding agent loop.',
      },
      before: {
        beginner: 'Because line 1 said "Current time: 14:22:09", the AI thought every message was a brand-new book and re-read all 20,000 tokens from scratch every time!',
        practitioner: 'Line 1 dynamic timestamp invalidated Prefix Cache on 100% of calls: 2.4s wait before first word, \$0.06/call.',
        advanced: 'Byte-1 prefix mutation forced full 20K Prefill GEMM every turn (0% cache hit, 2.4s TTFT, full input token billing).',
      },
      after: {
        beginner: 'Moving the clock to the very bottom kept the top identical — the AI reused its notes and replied 7× faster for a fraction of the price.',
        practitioner: 'Moved dynamic timestamp to the final user message. Prefix Cache hit jumped to 90%: TTFT dropped to 0.35s, cost fell to \$0.009/call.',
        advanced: 'Strict static-first prompt ordering unlocked 90% KV-prefix reuse: −85% TTFT, −85% input spend, 4× higher cluster prefill headroom.',
      },
      deltaBadge: '−85% TTFT · 0% → 90% CACHE HIT',
    },
    labTitle: '3-Deck Inference Physics & KV-Cache Oscilloscope',
    labBadge: 'INTERACTIVE LAB 04 · HARDWARE OSCILLOSCOPE',
    labSubtitle: {
      beginner: 'Slide prompt length, flip KV-Cache and Prefix Cache switches, and watch wait time, typing speed, and GPU memory react live.',
      practitioner: 'Test how Prefix Caching slashes TTFT & cost, how Quantization (FP16/INT8/INT4) frees VRAM, and what happens when KV-Cache is disabled.',
      advanced: 'Simulate Prefill vs. Decode latency, linear KV-cache growth under Batch Size × Context Length, and Roofline memory bandwidth savings.',
    },
    challenge: {
      tag: 'INTUITION CHECK · 04',
      question: 'Your AI agent sends a 25,000-token system prompt every turn, but your Prefix Cache hit rate is 0%. What is the most likely culprit?',
      options: [
        'A dynamic value (like a live timestamp or request UUID) is injected near the very top of the prompt, invalidating the prefix',
        'Prefix Caching only works when Temperature is set to 1.8',
        'KV-Cache disables itself automatically on prompts above 1,000 tokens',
      ],
      correctIndex: 0,
      explanationCorrect: {
        beginner: 'Bullseye! Prefix caching only reuses the matching beginning — changing line 1 forces a full re-read from scratch.',
        practitioner: 'Exactly right. Move every dynamic variable (timestamps, session IDs, active turn) to the bottom so the top stays byte-identical.',
        advanced: 'Exact: prefix caches hash token sequences left-to-right; even a single mutated token at index 5 invalidates the entire downstream KV cache.',
      },
      explanationWrong: {
        beginner: 'Caching works on long prompts and doesn’t depend on Temperature — it just needs the beginning of the prompt to stay identical!',
        practitioner: 'Prefix caching matches exact leading token sequences. Dynamic values near the top break the cache every single call.',
        advanced: 'KV prefix reuse requires identical leading token IDs; place volatile metadata strictly at the suffix of the prompt.',
      },
    },
  },

  ch05: {
    id: 'ch05',
    num: '05',
    eyebrow: 'ACT II · CHAPTER 05 · CONTEXT ENGINEERING',
    title: 'Context Engineering: Working Memory, Decay & Prompt Contracts',
    subtitle: {
      beginner: 'AI has no permanent memory between calls. Everything it knows right now must sit on one finite desk — the Context Window. Too much clutter causes [[term:context-rot|Context Rot]]!',
      practitioner: 'Big context windows do not guarantee uniform recall. Master the 4 Context Hygiene moves — Trim, Compact, Pin, and Fork — plus structured Prompt Contracts that turn vague wishes into reliable execution.',
      advanced: 'Effective context length lags advertised limits due to attention dilution and multi-needle U-shaped decay. Pair prefix-stable Compaction, progressive disclosure, and typed Prompt Contracts to maximize signal-to-noise ratio (SNR).',
    },
    keyTakeaways: [
      {
        beginner: 'Think of the Context Window as a messy desk, not an infinite hard drive.',
        practitioner: 'Noise in the middle triggers "Lost in the Middle" — rules at the start and end stay sharpest.',
        advanced: 'Maximize token SNR: prune verbose stdout, isolate raw logs, and compact at threshold checkpoints.',
      },
      {
        beginner: 'Compaction turns 30 messy messages into one crisp summary sheet so AI thinks clearly again.',
        practitioner: 'Start a fresh thread when switching topics instead of dragging unrelated history forward.',
        advanced: 'Never mutate top system tokens mid-thread; trigger full prefix-clean checkpoint compaction instead.',
      },
      {
        beginner: 'Clear prompts state the goal, rules, format, and what to do if information is missing.',
        practitioner: 'A Prompt Contract combines Goal, Constraints, Grounded Data, Output Schema, and Abstain Rule.',
        advanced: 'Progressive disclosure loads detailed skills/docs on demand instead of bloating turn-0 context.',
      },
    ],
    beats: [
      {
        id: 'b51',
        indexLabel: 'CONCEPT 5.1 //',
        title: 'Context Rot & Lost in the Middle',
        body: {
          beginner: 'Imagine trying to follow a recipe when someone dumps 40 pages of unrelated grocery receipts right on top of it. Even if everything technically "fits on your desk", you will miss steps! That is [[term:context-rot|Context Rot]]: the model remembers the very start (your main instructions) and the very end (your latest message) sharply, while bloated middle clutter blurs out.',
          practitioner: 'Even inside a 200K-token window, dumping unfiltered terminal logs, abandoned debugging dead-ends, and 30 turns of chatter drags accuracy down long before hitting 100% capacity. **Context Compaction** compresses stale history into a dense state snapshot, snapping attention back into razor focus.',
          advanced: 'Attention weights must sum to 1 across all tokens; noisy distractor tokens steal softmax probability mass and create competing retrieval keys. Effective context quality degrades steeply once noise dominates the middle band. Pair progressive tool-output truncation with structured state-snapshot compaction.',
        },
        callout: {
          label: { beginner: 'DESK RULE', practitioner: '4 CONTEXT HYGIENE MOVES', advanced: 'ATTENTION DILUTION & SINKS' },
          text: {
            beginner: 'When a long AI chat starts forgetting your earlier rules or repeating mistakes, ask it to summarize the state so far and paste that crisp summary into a fresh chat!',
            practitioner: '1) Trim verbose tool stdout. 2) Compact stale history into state briefs. 3) Pin hard invariants to top/bottom. 4) Fork a clean session on new goals.',
            advanced: 'Attention-sink behavior concentrates mass on initial tokens and recent local windows; keep critical invariants pinned at boundaries and enforce hard per-tool output caps.',
          },
          snippet: 'Context Budget = [Pinned Spec] + [Active Docs] + [Compacted State] + [Current Turn]\nSNR = Signal_Tokens / Total_Context_Tokens',
        },
      },
      {
        id: 'b52',
        indexLabel: 'CONCEPT 5.2 //',
        title: 'Prompting as Executable Specification',
        body: {
          beginner: 'A vague one-liner like *"Fix my code"* forces AI to guess your goal, style, and boundaries. A strong prompt acts like a clear mini-brief: **what** you want, **what rules** to respect, **an example**, and permission to say *"I need more info"* instead of guessing.',
          practitioner: 'Treat production prompts like software interfaces, not casual chat. Every solid **Prompt Contract** includes 4 modular clauses: Role & Scope, Hard Constraints, Concrete Few-Shot Examples, and an Explicit Abstention / Done Criterion.',
          advanced: 'Ambiguity in prompts maps directly to high output-distribution entropy. Specifying negative constraints, strict schema types, deterministic verification criteria, and explicit fallback branches collapses failure modes before a single agent tool fires.',
        },
        callout: {
          label: { beginner: 'MAGIC CLAUSE', practitioner: 'DONE CRITERIA', advanced: 'PROGRESSIVE DISCLOSURE' },
          text: {
            beginner: 'Adding "If the answer is not in the text above, say I don’t know" instantly prevents half of everyday AI hallucinations.',
            practitioner: 'Define objective completion ("Done when unit tests pass and zero lint warnings remain") instead of subjective adjectives ("Make it clean").',
            advanced: 'Instead of injecting 15K tokens of reference docs upfront, provide a compact index and let the agent fetch deep specs lazily when relevant.',
          },
          snippet: 'GOAL: Fix JWT refresh race condition\nSCOPE: Only modify src/auth/*\nFALLBACK: If token spec unclear, ask before editing\nDONE: npm test auth passes 100%',
        },
      },
    ],
    caseStudy: {
      title: 'Escaping the 45-Turn Debugging Swamp',
      scenario: {
        beginner: 'A student spends an hour debugging a website error in one giant chat thread until the AI starts re-introducing old broken code.',
        practitioner: '45-turn coding session saturated with old stack traces and abandoned library suggestions begins hallucinating deprecated APIs.',
        advanced: 'Resolving multi-turn context poisoning in a long-running autonomous refactor session.',
      },
      before: {
        beginner: 'Every new error got pasted onto the bottom of the same endless chat. The AI got confused by its own earlier wrong guesses and looped in circles.',
        practitioner: 'Context at 91K/128K tokens filled with 3 contradicting architecture attempts. Model kept reverting fixes it made 15 turns earlier.',
        advanced: 'In-context self-imitation: stale failed edits inside the history biased attention toward repeating broken idioms despite explicit user corrections.',
      },
      after: {
        beginner: 'They asked for a 10-line summary of the working state + exact error, opened a clean thread, and solved the bug on the very first reply!',
        practitioner: 'Triggered Context Compaction into a 400-token structured brief (confirmed root cause + current files + failing test). Fixed cleanly on turn 1.',
        advanced: 'Checkpoint compaction purged toxic failed trajectories while preserving verified invariants; SNR jumped from 19% → 88% and solve succeeded immediately.',
      },
      deltaBadge: 'STUCK 45 TURNS → SOLVED TURN 1',
    },
    labTitle: 'Pressurized Context Conduit & Prompt Contract Forge',
    labBadge: 'INTERACTIVE LAB 05 · PARTICLE CONTEXT CONDUIT',
    labSubtitle: {
      beginner: 'Watch token particles stream into the memory pipe, flood it with logs to see middle-memory fade, then hit Compact!',
      practitioner: 'Test overflow eviction, dynamic-timestamp Prefix Cache breaks, Compaction recovery, and build a 4-clause Prompt Contract live.',
      advanced: 'Monitor live U-shaped recall curves, SNR degradation under raw stdout flooding, prefix stability, and modular contract reliability gain.',
    },
    challenge: {
      tag: 'INTUITION CHECK · 05',
      question: 'Your coding agent still has 30% free capacity in its 128K context window, yet it starts ignoring a rule you gave 20 turns ago. Why?',
      options: [
        'Context Rot ("Lost in the Middle") — cluttered logs and stale turns diluted attention over middle instructions',
        'The model permanently erased its neural network weights during the chat',
        'Context windows shut down completely above 50% usage',
      ],
      correctIndex: 0,
      explanationCorrect: {
        beginner: 'Exactly! Fitting on the desk isn’t enough — burying a rule under clutter makes the AI overlook it.',
        practitioner: 'Spot on. High signal-to-noise ratio, edge pinning, and timely Compaction matter far more than raw window size.',
        advanced: 'Correct: attention dilution across noisy middle tokens degrades effective recall well before hitting hard token limits.',
      },
      explanationWrong: {
        beginner: 'The AI’s brain doesn’t erase itself — it just lost track of the rule buried in the messy middle of the chat!',
        practitioner: 'Models run up to 100% token capacity without altering weights; the culprit is attention dilution in the noisy middle.',
        advanced: 'Weights remain frozen at inference; mid-sequence distractor tokens reduce softmax attention mass on earlier constraint tokens.',
      },
    },
  },

  ch06: {
    id: 'ch06',
    num: '06',
    eyebrow: 'ACT II · CHAPTER 06 · KNOWLEDGE & TRUTH',
    title: 'Grounding & Hybrid RAG: Connecting AI to Live Truth',
    subtitle: {
      beginner: 'An AI’s memory freezes the day its training finishes — so guessing fresh facts causes [[term:hallucination|Hallucinations]]. [[term:rag-grounding|RAG]] turns a closed-book exam into an open-book exam!',
      practitioner: 'Naive "split every 500 characters + vector search" fails on exact error codes, tables, and SKUs. Production retrieval combines smart Chunking, [[term:hybrid-rrf-rerank|Hybrid Search (BM25 + Dense + RRF)]], and a Cross-Encoder Reranker.',
      advanced: 'Separate parametric reasoning from non-parametric knowledge. Optimize end-to-end retrieval across contextual chunk geometry, sparse/dense score fusion RRF(d) = Σ 1/(k + r_i(d)), two-stage cross-encoder reranking, and faithfulness-grounded citations.',
    },
    keyTakeaways: [
      {
        beginner: 'RAG fetches exact live pages first and hands them to the AI before it writes a single word.',
        practitioner: 'Vector search catches synonyms; keyword search (BM25) catches exact codes like ERR-5019. Use both!',
        advanced: 'Decompose RAG failures strictly into Retrieval Recall, Ranking Precision, and Generation Faithfulness.',
      },
      {
        beginner: 'Bad document slicing cuts answers in half — good overlap keeps sentences whole.',
        practitioner: 'Prepend document/section titles to every chunk so isolated paragraphs never lose context.',
        advanced: 'Two-stage retrieve (fast HNSW + BM25 top-50) → Cross-Encoder rerank (top-5) maximizes precision per ms.',
      },
      {
        beginner: 'Require citations + "say I don’t know" when evidence is missing to stop confident guessing.',
        practitioner: 'Long Context does not kill RAG: use RAG to search 10,000 docs, Long Context to reason over the top 5.',
        advanced: 'Enforce inline claim-to-chunk verification to drive ungrounded hallucinations near zero.',
      },
    ],
    beats: [
      {
        id: 'b61',
        indexLabel: 'CONCEPT 6.1 //',
        title: 'Closed-Book Memory vs. Open-Book Grounding',
        body: {
          beginner: 'Asking an LLM about your company’s policy updated yesterday is like quizzing a smart student closed-book on notes they never received — wanting to be helpful, they guess plausibly ([[term:hallucination|Hallucination]]). [[term:rag-grounding|RAG]] searches your real documents first, places the exact relevant paragraphs right in front of the model, and asks it to answer strictly from those sources.',
          practitioner: 'How you slice documents (**Chunking**) makes or breaks RAG. Tiny chunks chop sentences and tables in half; giant chunks dilute similarity scores. Adding small chunk overlap and a short contextual header (`[Doc: 2026 Refund Policy > EU Rules]`) dramatically lifts retrieval quality.',
          advanced: 'Parametric weights excel at reasoning and language fluency, not volatile or private facts. RAG externalizes knowledge into an indexable store with instant updates and per-user ACL filtering. Contextual retrieval prefixes resolve ambiguous pronouns inside isolated chunks before embedding.',
        },
        callout: {
          label: { beginner: 'OPEN-BOOK RULE', practitioner: 'RAG VS. LONG CONTEXT', advanced: 'RAG FAILURE TRIAD' },
          text: {
            beginner: 'RAG doesn’t retrain the AI — it simply hands it the right cheat sheet for that specific question!',
            practitioner: 'Have 3 files? Paste them into Long Context. Have 5,000 docs or need live ACL permissions? Use Hybrid RAG to fetch the right 5.',
            advanced: 'Never blame the LLM before checking retrieval! Measure Context Recall (did we find it?), Context Precision (was it ranked high?), and Faithfulness (did generation stick to it?).',
          },
          snippet: 'Pipeline: Query → [Chunk Index] → Top-K Evidence → Grounded Prompt → Cited Answer',
        },
      },
      {
        id: 'b62',
        indexLabel: 'CONCEPT 6.2 //',
        title: 'Why Vector-Only Fails: Hybrid Search & Reranking',
        body: {
          beginner: 'Meaning search (Embeddings) is awesome when someone asks *"how do I get my money back?"* and the doc says *"refunds"*. But if they search an exact product code like `ERR-5019`, meaning search gets fuzzy! [[term:hybrid-rrf-rerank|Hybrid Search]] combines both meaning search AND exact keyword matching, then lets a careful Reranker pick the top winners.',
          practitioner: 'Bi-encoder vector search embeds query and document separately — super fast across millions of chunks, but blind to exact rare tokens and fine word interactions. Fusing BM25 (exact lexical) + Dense Vectors via **Reciprocal Rank Fusion (RRF)** and passing the top 20 candidates through a **Cross-Encoder Reranker** routinely boosts real-world accuracy by 20–35%.',
          advanced: 'Bi-encoders compress whole chunks into a single point in R^d, creating an information bottleneck. Cross-encoders concatenate `[Query, Chunk]` and run full token-to-token self-attention across both, yielding dramatically sharper relevance scores at higher per-pair compute — hence the canonical retrieve-top-50 → rerank-top-5 funnel.',
        },
        callout: {
          label: { beginner: 'TWO DETECTIVES', practitioner: 'BEST-PRACTICE STACK', advanced: 'RRF FORMULA' },
          text: {
            beginner: 'Keyword search is a magnifying glass for exact IDs; vector search understands synonyms. Together, nothing slips through.',
            practitioner: 'Default production stack: Contextual Chunks → BM25 + Dense Vector → RRF Fusion → Cross-Encoder Reranker (top 3–5) → Mandatory Citations.',
            advanced: 'RRF is scale-invariant: it fuses incomparable raw BM25 and cosine score scales using only rank positions r_i(d) with smoothing constant k=60.',
          },
          snippet: 'RRF(d) = Σ_i  1 / (60 + rank_i(d))\nStage 1: ANN + BM25 (Top 50) → Stage 2: Cross-Encoder (Top 5)',
        },
      },
      {
        id: 'b63',
        indexLabel: 'CONCEPT 6.3 //',
        title: 'Prompting vs. RAG vs. Fine-Tuning (LoRA) — Plus ACL & Stale Docs',
        body: {
          beginner: 'Beginners always ask: *"Should I retrain the AI on my PDFs?"* Almost never first! Start with clear **Prompting** for rules, add **RAG** when the AI needs fresh or private facts, and save **[[term:fine-tuning-lora|Fine-Tuning (LoRA)]]** for teaching a specific writing style or shrinking a big model into a fast mini-model. Also make sure RAG checks **who is allowed to see which file**!',
          practitioner: 'Memorize this invariant: **RAG is for knowledge; Fine-Tuning is for behavior, style, and distillation.** Trying to bake changing policies into LoRA weights goes stale fast and cannot enforce user **ACL permissions** (or prevent leaked HR docs across departments). Maintain live incremental re-indexing with document `updated_at` timestamps and pre-query ACL filters.',
          advanced: 'Choose adaptation axes cleanly: Prompting/ICL shapes task instructions at zero training cost; Hybrid RAG grounds dynamic facts with deterministic per-principal ACL filtering and instant invalidation of stale documents; SFT/LoRA shifts the conditional distribution P(y|x) for domain syntax, latency distillation, or tool schemas without turning weights into an unreliable fact store.',
        },
        callout: {
          label: { beginner: 'WHICH TOOL TO PICK', practitioner: 'ACL & STALE INDEX HYGIENE', advanced: 'ADAPTATION DECISION MATRIX' },
          text: {
            beginner: 'New instructions → Prompt. Fresh company facts → RAG. Specific format or tiny fast model → Fine-Tuning. Always filter RAG by user permissions!',
            practitioner: 'Apply user ACL metadata filters inside vector + BM25 search *before* passing chunks to the LLM, and purge stale deleted docs immediately.',
            advanced: 'Rule: Prompt first → Ground volatile facts with ACL-filtered Hybrid RAG → Fine-tune (LoRA) only once evals show style/schema gaps or distillation ROI.',
          },
          snippet: 'Rules / Workflow → Prompt Spec\nFresh / Private Facts → Hybrid RAG + Pre-Query ACL Filter\nTone / Format / Distillation → LoRA Fine-Tuning (never for volatile facts)',
        },
      },
    ],
    caseStudy: {
      title: 'The Invisible Error Code (ERR-5019)',
      scenario: {
        beginner: 'An engineer asks their internal helpdesk AI how to fix a sudden database error called ERR-5019.',
        practitioner: 'Internal engineering docs bot built on pure dense vector search over 4,000 Markdown runbooks.',
        advanced: 'Evaluating dense-only HNSW retrieval vs. Hybrid RRF + Cross-Encoder reranking on high-specificity incident queries.',
      },
      before: {
        beginner: 'Pure meaning search didn’t know what "ERR-5019" meant, so it grabbed generic "database timeout" pages — and the AI gave the wrong fix!',
        practitioner: 'Dense-only vector search ranked generic timeout guides at #1–#3; the real ERR-5019 runbook sank to rank #19, causing a hallucinated fix.',
        advanced: 'Out-of-vocabulary alphanumeric identifier suffered poor bi-encoder norm alignment (Recall@3 = 0%), forcing ungrounded fallback generation.',
      },
      after: {
        beginner: 'Adding exact-keyword search + a Reranker locked straight onto the exact ERR-5019 page and quoted the exact 2-line solution.',
        practitioner: 'Enabled BM25 + Dense RRF fusion + Cross-Encoder reranker. Exact ERR-5019 runbook jumped to Rank #1 with 100% grounded citation.',
        advanced: 'Hybrid RRF boosted candidate into top-5; Cross-Encoder token attention locked Rank #1 (score 0.96), cutting hallucination rate from 31% → 2%.',
      },
      deltaBadge: 'RANK #19 → #1 · HALLUCINATIONS −94%',
    },
    labTitle: '4-Stage Hybrid RAG & Chunking Stream Simulator',
    labBadge: 'INTERACTIVE LAB 06 · HYBRID RETRIEVAL STREAM',
    labSubtitle: {
      beginner: 'Slice a document with sliders, test an exact error code vs. a plain question, and watch Hybrid + Reranker defeat hallucinations.',
      practitioner: 'Compare BM25 Only, Dense Only, Hybrid RRF, and Hybrid + Reranker across 3 diagnostic queries with live Recall@3 and Hallucination Risk.',
      advanced: 'Inspect how chunk boundary overlap, sparse lexical spikes, dense cosine neighborhoods, and cross-encoder reranking interact end-to-end.',
    },
    challenge: {
      tag: 'INTUITION CHECK · 06',
      question: 'Why does Hybrid Search (BM25 + Dense Vectors + Reranker) consistently outperform pure vector search in real apps?',
      options: [
        'BM25 nails exact identifiers and codes while vectors capture synonyms, and the reranker scores fine query-chunk fit',
        'Pure vector search cannot read English sentences',
        'Hybrid search deletes the need for a language model completely',
      ],
      correctIndex: 0,
      explanationCorrect: {
        beginner: 'Nailed it! Combining exact-word lookup with meaning search gives you the best of both worlds.',
        practitioner: 'Exactly right — lexical precision + semantic recall + cross-encoder reranking closes almost every common retrieval gap.',
        advanced: 'Correct: sparse/dense complementarity covers both OOV exact tokens and paraphrased semantics, while cross-attention reranking removes bi-encoder bottleneck errors.',
      },
      explanationWrong: {
        beginner: 'Vectors understand sentences well, they just struggle with exact IDs like product codes — pairing them with keyword search fixes that.',
        practitioner: 'Vectors excel at semantics but drop exact rare strings (SKUs, error codes). Hybrid fusion + reranking solves both.',
        advanced: 'Dense bi-encoders lose exact lexical specificity; RRF fusion with BM25 plus cross-encoder attention restores top-k precision.',
      },
    },
  },
};
