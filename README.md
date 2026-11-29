# OPENBOX — Interactive AI, ML & Agents Course

> **Live Course:** https://wasti4.github.io/openbox/

Open the black box of modern AI. A minimalist monochrome, interactive visual curriculum covering the full AI engineering stack — from the AI/ML/DL/LLM map, gradient descent, and GPU KV-cache physics to Hybrid RAG, multimodal vision patches, iterative denoising diffusion, persistent agent memory, MCP protocols, Agent Harnesses, Evals, and Multi-Agent Systems.

## Interactive Simulations Preview

| 3D Gradient Descent Terrain (Lab 01) | Transformer Q×Kᵀ Attention Matrix (Lab 03) |
| :---: | :---: |
| ![3D Gradient Descent Terrain](docs/screenshots/lab-01-gradient-descent.jpg) | ![Transformer Attention Matrix](docs/screenshots/lab-03-attention-matrix.jpg) |
| **Inference Physics & Honest Quantization (Lab 04)** | **Orbital Agent Harness Defense-in-Depth (Lab 10)** |
| ![Inference Physics & Quantization](docs/screenshots/lab-04-inference-physics.jpg) | ![Agent Harness Chaos Chamber](docs/screenshots/lab-10-agent-harness.jpg) |
| **Multimodal ViT Patch Tokenizer (Lab 13)** | **3-Tier Persistent Memory & PII Vault (Lab 14)** |
| ![Multimodal Vision Patch Tokenizer](docs/screenshots/lab-13-vision-patches.jpg) | ![Persistent Memory & PII Redaction Vault](docs/screenshots/lab-14-memory-pii-vault.jpg) |

## What's Inside

- **WebGL2 Liquid-Mercury Intro + Personalized Diagnostic Onboarding**:
  - Real-time GLSL 300 es topographic manifold backdrop with zero-lag gravitational cursor lens, click shockwaves, and automatic 2D Canvas fallback.
  - **Auto-detected Browser/OS Language** across **5 native locales**: **English**, **Русский**, **中文**, **Español**, and **日本語** (manual choice persists in `localStorage`).
  - **4-Step Diagnostic Calibration (20s)** mapping your experience, goals, and already-known topics into a personalized **Study Blueprint** with `★ Priority` chapters, collapsible `✓ Known` chapters, and instant depth recommendation.
  - **3 Adaptive Knowledge Tracks** switchable live anytime:
    - **01 · Beginner (Explorer)** — zero jargon assumed, crisp analogies, inline clickable term decoding, everyday examples.
    - **02 · Practitioner (Builder)** — production mental models, before/after case studies, failure postmortems & architecture trade-offs.
    - **03 · Advanced (Architect)** — evergreen systems internals, math formulas, Roofline KV-cache physics, Sparse MoE, quantization accuracy bounds, MCP security, deterministic harnesses, and `pass^k` eval math.
- **36-Term Searchable Glossary + Inline Popovers**: Click any underlined term inside any paragraph for an instant plain intuition + engineering definition + micro-example, or filter all 36 terms across all 5 Acts in the Global Glossary Drawer.
- **5 Acts · 14 Evergreen Chapters · 14 Live 60fps Labs**:
  - **ACT I · THE ENGINE**:
    - `01` Learning as Geometry — *AI vs. ML vs. DL vs. LLM Map, Classical ML (XGBoost), Precision/Recall + 3D Wireframe Gradient Descent Terrain (SGD vs. Momentum vs. Adam)*
    - `02` Language as Geometry — *3D Embedding Particle Nebula + Multilingual BPE Tokenizer & Softmax Forge*
    - `03` The Transformer Core — *Q×Kᵀ Attention Heatmap Matrix, Causal Mask, Post-Training Alignment, Sparse MoE & Open-Weights vs. Cloud API*
  - **ACT II · PHYSICS OF INFERENCE & KNOWLEDGE**:
    - `04` Inference Physics — *Prefill/Decode Oscilloscope, 80GB VRAM Rack, Prefix Cache, Honest Quantization Quality Retention (`FP16`/`FP8`/`INT8`/`INT4`) & Output vs. Input Token Cost*
    - `05` Context Engineering — *60fps Pressurized Particle Context Conduit, Lost-in-the-Middle Wave, Compaction & Prompt Contract Forge*
    - `06` Grounding & Hybrid RAG — *Chunking Ribbon, BM25 + Dense + RRF + Cross-Encoder Reranker + Prompting vs. RAG vs. Fine-Tuning (LoRA) Decision Matrix & Pre-Query ACL*
  - **ACT III · REASONING & AGENCY**:
    - `07` Test-Time Compute — *Branching Thought-Tree Canvas, Verifier Pruning & Overthinking-Tax Pareto Curve*
    - `08` AI Agents & The Action Loop — *Orbital ReAct State Machine with Fault Injection & Self-Healing Error Ergonomics*
    - `09` Tool Protocols & MCP — *3-Column JSON-RPC 2.0 Wire Bus, Turn-0 Schema Context Tax & Prompt-Injection Policy Gate*
  - **ACT IV · PRODUCTION ENGINEERING**:
    - `10` Agent Harnesses — *60fps Orbital Defense-in-Depth Chaos Chamber with Real-Time Shield Deflection & Breach Physics*
    - `11` Evals & Observability — *12-Case Regression Eval Matrix, Judge Verbosity Bias Trap & Live `pass@k` vs. `pass^k` Plotter*
    - `12` Multi-Agent Systems — *4-Topology Interactive Swarm Canvas with Context Saturation Rings & Noisy-Worker Faults*
  - **ACT V · MULTIMODALITY, MEMORY & ARCHITECTURE**:
    - `13` Multimodality & Diffusion — *ViT Vision Patch Tokenizer (`16×16` vs. `8×8` OCR/Prefill trade-off) & Live Iterative Denoising Diffusion Engine with CFG Guidance*
    - `14` Persistent Memory, Privacy & Stack Architecture — *3-Tier Memory Vault (Working / Episodic / Semantic) with Poisoning Defense & PII Redaction Proxy + Interactive Architecture Decision Matrix*
- **Offline PWA & Local Progress Backup**: Progress, learner profile, language, and depth tier save automatically in `localStorage`, support JSON Export/Import, and install as a standalone app with network-first HTML caching (`sw.js`).

## Run Locally

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Deploy for Free on GitHub Pages

1. Push to GitHub on branch `main`.
2. Open **Settings → Pages → Source → GitHub Actions**.
3. The included `.github/workflows/deploy.yml` builds and publishes the live URL automatically.
