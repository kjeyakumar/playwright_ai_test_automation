import { test, expect } from '@playwright/test';
import { AiSearchPage } from '../pages/AiSearchPage';
import { TestData } from '../fixtures/testData';

test.describe('AI Code Generation and Clipboard Actions', () => {
  let aiPage: AiSearchPage;

  test.beforeEach(async ({ page }) => {
    aiPage = new AiSearchPage(page);
    await aiPage.goto();
  });

  test('should generate syntax-highlighted code block and copy to clipboard', async () => {
    await aiPage.selectPreset('python');
    await aiPage.stream.waitForStreamToFinish();

    // 1. Verify code block exists and has python language tag
    await expect(aiPage.code.codeBlocks.first()).toBeVisible();
    await expect(aiPage.page.locator('.code-lang').first()).toHaveText('python');

    // 2. Verify expected code content
    const codeText = await aiPage.code.getCodeContent(0);
    expect(codeText).toContain(TestData.pythonSnippetExpected);

    // 3. Click Copy Code button
    await aiPage.code.clickCopy(0);

    // 4. Verify visual feedback state
    await expect(aiPage.code.copyButtons.first()).toContainText('Copied!');

    // 5. Verify system clipboard content matches code text
    const clipboardText = await aiPage.getClipboardText();
    expect(clipboardText).toContain(TestData.pythonSnippetExpected);
  });
});
