// app/mockData.js
// Pre-configured response templates for AI search and reasoning simulation

module.exports = {
  quantum: {
    queryKeyword: 'quantum',
    reasoning: [
      'Analyzing user prompt on quantum computing...',
      'Synthesizing real-world applications in cryptography, logistics, and drug discovery...',
      'Attaching academic citations and performance benchmarks...'
    ],
    tokens: [
      '### Introduction to Quantum Computing\n\n',
      'Quantum computing harnesses the unique principles of **quantum mechanics**—specifically **superposition** and **entanglement**—to process complex calculations exponentially faster than classical supercomputers for specialized problem spaces.\n\n',
      '### Key Real-World Applications\n\n',
      '1. **Pharmaceutical Discovery & Chemistry Simulation** [1]:\n',
      '   Simulating molecular interactions at the subatomic level allows researchers to design targeted therapeutics and reduce clinical discovery timelines.\n\n',
      '2. **Supply Chain & Combinatorial Optimization** [2]:\n',
      '   Solving route-planning and financial portfolio optimizations that require evaluating billions of simultaneous permutations.\n\n',
      '3. **Post-Quantum Cryptography** [3]:\n',
      '   Developing quantum-resilient encryption standards to safeguard digital infrastructure against future decryption threats.\n\n',
      '| Domain | Classical Timeline | Quantum Projection |\n',
      '|---|---|---|\n',
      '| Drug Simulation | 10-15 Years | Months |\n',
      '| RSA-2048 Factorization | Billions of Years | Hours |\n'
    ],
    citations: [
      {
        id: 1,
        title: 'Nature: Quantum Simulations in Molecular Biology',
        url: 'https://nature.com/articles/quantum-bio-sim',
        domain: 'nature.com',
        snippet: 'Recent quantum algorithmic breakthroughs enable precise electron cloud simulation for novel antibiotic design.'
      },
      {
        id: 2,
        title: 'MIT Tech Review: Quantum Algorithms for Supply Chain Logistics',
        url: 'https://technologyreview.com/quantum-logistics',
        domain: 'technologyreview.com',
        snippet: 'Benchmarking quadratic unconstrained binary optimization (QUBO) in global logistics networks.'
      },
      {
        id: 3,
        title: 'NIST: Post-Quantum Cryptography Standards Draft',
        url: 'https://nist.gov/pqc-standards',
        domain: 'nist.gov',
        snippet: 'Finalized lattice-based cryptographic algorithms resilient to quantum factoring attacks.'
      }
    ]
  },

  coding: {
    queryKeyword: 'python',
    reasoning: [
      'Detecting code generation request in Python...',
      'Formulating clean, idiomatic script with error handling...',
      'Formatting code block with syntax highlighting metadata...'
    ],
    tokens: [
      'Here is an idiomatic Python script to load JSON data and compute summary metrics:\n\n',
      '```python\n',
      'import json\n',
      'from typing import List, Dict, Any\n',
      '\n',
      'def compute_latency_metrics(data_records: List[Dict[str, Any]]) -> Dict[str, float]:\n',
      '    """Calculates average and P95 latency from test telemetry."""\n',
      '    latencies = sorted([rec["latency_ms"] for rec in data_records if "latency_ms" in rec])\n',
      '    if not latencies:\n',
      '        return {"count": 0, "avg": 0.0, "p95": 0.0}\n',
      '    \n',
      '    avg_val = sum(latencies) / len(latencies)\n',
      '    p95_idx = int(len(latencies) * 0.95)\n',
      '    return {\n',
      '        "count": len(latencies),\n',
      '        "avg": round(avg_val, 2),\n',
      '        "p95": round(latencies[p95_idx], 2)\n',
      '    }\n',
      '```\n\n',
      'You can run this by executing `python stats.py`. It runs in O(N log N) time complexity.'
    ],
    citations: []
  },

  longEssay: {
    queryKeyword: 'long essay',
    reasoning: [
      'Planning multi-section essay outline on the trajectory of AI systems...',
      'Preparing continuous high-volume token stream for abort/cancellation test...'
    ],
    tokens: [
      '### Section 1: The Evolutionary Arc of Machine Intelligence\n\n',
      'The transition from rule-based expert systems of the 1980s to modern deep foundation models represents one of the most profound paradigm shifts in computational science. ',
      'By replacing hand-crafted heuristics with self-supervised representations learned across trillions of tokens, neural networks have evolved from narrow pattern matchers into generalized reasoning engines. ',
      '\n\n### Section 2: Multimodal Architecture and Embodiment\n\n',
      'Modern cognitive architectures no longer treat modalities in isolation. Vision, audio, sensor telemetry, and symbolic code are unified under dense latent embedding spaces. ',
      'This multi-sensory fusion enables autonomous agents to ground theoretical reasoning into physical execution environments, robotic actuation, and tool orchestration. ',
      '\n\n### Section 3: Alignment, Verifiability, and Synthetic Reasoning\n\n',
      'As autonomous decision-making expands into mission-critical domains, the primary engineering challenge shifts toward verifiable alignment and rigorous testability. ',
      'Self-correction loops, formal verification proofs, and automated evaluation frameworks are paramount to ensuring robustness.'
    ],
    citations: []
  },

  defaultResponse: {
    reasoning: [
      'Processing query semantics...',
      'Synthesizing contextual response...'
    ],
    tokens: [
      'Thank you for your query. Here is a simulated response generated by the **Nova-2.5-Flash** AI model.\n\n',
      '- **Deterministic Test Support**: This output demonstrates live token streaming and markdown rendering.\n',
      '- **Citations**: See reference [1] for related documentation.\n\n',
      'Feel free to test additional queries or try the preset options above!'
    ],
    citations: [
      {
        id: 1,
        title: 'NovaAI Developer Documentation',
        url: 'https://docs.novaai.internal/testing-guide',
        domain: 'docs.novaai.internal',
        snippet: 'Comprehensive testing guidelines for streaming AI web interfaces.'
      }
    ]
  }
};
