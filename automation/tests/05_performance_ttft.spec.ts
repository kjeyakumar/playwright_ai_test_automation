import { test, expect } from '@playwright/test';
import { AiSearchPage } from '../pages/AiSearchPage';
import { parseTtftFromBadge } from '../utils/performanceMetrics';

test.describe('AI Streaming Performance and TTFT Benchmarking', () => {
  let aiPage: AiSearchPage;

  test.beforeEach(async ({ page }) => {
    aiPage = new AiSearchPage(page);
    await aiPage.goto();
  });

  test('should record Time To First Token (TTFT) within target latency SLA', async () => {
    await aiPage.selectPreset('quantum');

    // Wait for the stream to start and populate the TTFT metric
    await aiPage.stream.waitForStreamToStart();

    // Verify TTFT metric is displayed and within acceptable SLA (< 1500ms)
    const ttftMs = await parseTtftFromBadge(aiPage.telemetryTtft);
    expect(ttftMs).toBeGreaterThan(0);
    expect(ttftMs).toBeLessThan(1500);

    // Verify token speed metric is active
    await expect(aiPage.telemetrySpeed).toContainText('t/s');

    await aiPage.stream.waitForStreamToFinish();
  });
});
