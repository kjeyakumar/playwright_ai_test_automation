import { test, expect } from '@playwright/test';
import { AiSearchPage } from '../pages/AiSearchPage';
import { TestData } from '../fixtures/testData';
import { assertStreamingCompletedSuccessfully } from '../utils/aiAssertions';

test.describe('AI Streaming and Stop Generation Workflow', () => {
  let aiPage: AiSearchPage;

  test.beforeEach(async ({ page }) => {
    aiPage = new AiSearchPage(page);
    await aiPage.goto();
  });

  test('should display initial empty state and model badge', async () => {
    await expect(aiPage.page.locator('[data-testid="app-title"]')).toHaveText('NovaAI Search');
    await expect(aiPage.page.locator('[data-testid="model-badge"]')).toHaveText('Nova-2.5-Flash');
    await expect(aiPage.page.locator('[data-testid="empty-state"]')).toBeVisible();
    await expect(aiPage.input.sendButton).toBeVisible();
    await expect(aiPage.input.stopButton).toBeHidden();
  });

  test('should stream response tokens and render thinking trace', async () => {
    await aiPage.askQuestion(TestData.quantumQuery);

    // 1. Verify user question echo appears
    await expect(aiPage.stream.userQueryEcho).toHaveText(TestData.quantumQuery);

    // 2. Verify thinking trace appears during inference
    await expect(aiPage.stream.thinkingAccordion).toBeVisible();

    // 3. Verify stream begins populating
    await aiPage.stream.waitForStreamToStart();

    // 4. Wait for stream to complete
    await aiPage.stream.waitForStreamToFinish();

    // 5. Verify final UI assertions
    await assertStreamingCompletedSuccessfully(aiPage);

    // 6. Check that expected semantic concepts were streamed
    const text = await aiPage.stream.getText();
    for (const word of TestData.quantumExpectedWords) {
      expect(text.toLowerCase()).toContain(word.toLowerCase());
    }
  });

  test('should halt generation immediately when Stop button is clicked', async () => {
    // Trigger long essay stream to ensure sufficient streaming duration
    await aiPage.selectPreset('stop');

    // Wait until stream starts and Stop button is active
    await expect(aiPage.input.stopButton).toBeVisible();

    // Click Stop button mid-stream
    await aiPage.stopGeneration();

    // Assert that Stop button disappeared and Send button is restored
    await expect(aiPage.input.stopButton).toBeHidden();
    await expect(aiPage.input.sendButton).toBeVisible();
    await expect(aiPage.input.textarea).toBeEnabled();

    // Verify UI reflects cancellation
    const text = await aiPage.stream.getText();
    expect(text).toContain(TestData.stopSnippet);
  });
});
