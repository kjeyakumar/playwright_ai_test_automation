import { test, expect } from '@playwright/test';
import { AiSearchPage } from '../pages/AiSearchPage';
import { TestData } from '../fixtures/testData';
import { mockGpuExhaustionError } from '../fixtures/mockNetworkFixtures';

test.describe('Error Handling and Resilience Suite', () => {
  let aiPage: AiSearchPage;

  test.beforeEach(async ({ page }) => {
    aiPage = new AiSearchPage(page);
    await aiPage.goto();
  });

  test('should display 429 Rate Limit error banner and provide actionable retry button', async () => {
    await aiPage.selectPreset('error');

    // Verify error banner is displayed with clear messaging
    await expect(aiPage.errorBanner).toBeVisible();
    await expect(aiPage.errorMessage).toContainText('Rate limit exceeded');
    await expect(aiPage.retryButton).toBeVisible();

    // Verify loading indicator is cleared
    await expect(aiPage.stream.loadingIndicator).toBeHidden();
  });

  test('should gracefully handle 500 server inference errors via network mock', async ({ page }) => {
    // Intercept network and force 500 error
    await mockGpuExhaustionError(page);

    await aiPage.askQuestion('Any query to test 500 handling');

    await expect(aiPage.errorBanner).toBeVisible();
    await expect(aiPage.errorMessage).toContainText('GPU memory. Mocked cluster error');
    await expect(aiPage.input.sendButton).toBeVisible();
  });
});
