import { Page } from '@playwright/test';

/**
 * Helper to intercept the /api/query endpoint and simulate custom AI streaming or errors.
 */
export async function mockCustomAiStream(page: Page, options: {
  tokens: string[];
  delayMs?: number;
  reasoningSteps?: string[];
  citations?: Array<{ id: number; title: string; domain: string; snippet: string; url: string }>;
}) {
  await page.route('**/api/query', async (route) => {
    const headers = {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*'
    };

    let body = `event: start\ndata: ${JSON.stringify({ model: 'Mocked-Model-v1' })}\n\n`;

    if (options.reasoningSteps) {
      for (const step of options.reasoningSteps) {
        body += `event: reasoning\ndata: ${JSON.stringify({ text: step })}\n\n`;
      }
    }

    for (let i = 0; i < options.tokens.length; i++) {
      body += `event: token\ndata: ${JSON.stringify({ text: options.tokens[i], index: i })}\n\n`;
    }

    if (options.citations) {
      body += `event: citations\ndata: ${JSON.stringify({ citations: options.citations })}\n\n`;
    }

    body += `event: done\ndata: ${JSON.stringify({ finished: true })}\n\n`;

    await route.fulfill({
      status: 200,
      headers,
      body
    });
  });
}

/**
 * Helper to simulate HTTP 500 GPU memory exhaustion failure.
 */
export async function mockGpuExhaustionError(page: Page) {
  await page.route('**/api/query', async (route) => {
    await route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({
        status: 500,
        error: 'Inference engine failed to allocate GPU memory. Mocked cluster error.'
      })
    });
  });
}
