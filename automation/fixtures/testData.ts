export const TestData = {
  quantumQuery: 'Explain quantum computing and its real-world applications',
  quantumExpectedWords: ['superposition', 'entanglement', 'Pharmaceutical', 'Cryptography'],
  quantumCitations: [
    { id: 1, domain: 'nature.com' },
    { id: 2, domain: 'technologyreview.com' },
    { id: 3, domain: 'nist.gov' }
  ],

  pythonQuery: 'Write a Python script to parse JSON and calculate stats',
  pythonSnippetExpected: 'def compute_latency_metrics',

  longEssayQuery: 'Generate long essay on artificial intelligence',
  stopSnippet: '[Generation stopped by user]',

  rateLimitQuery: 'simulate rate limit error:429',
  rateLimitErrorMessage: 'Rate limit exceeded: 5 requests per minute allowed on trial tier'
};
