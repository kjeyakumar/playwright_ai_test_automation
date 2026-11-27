import { Locator, Page, expect } from '@playwright/test';

export class ResponseStream {
  readonly page: Page;
  readonly responseCard: Locator;
  readonly userQueryEcho: Locator;
  readonly loadingIndicator: Locator;
  readonly thinkingAccordion: Locator;
  readonly thinkingHeader: Locator;
  readonly thinkingContent: Locator;
  readonly streamingText: Locator;

  constructor(page: Page) {
    this.page = page;
    this.responseCard = page.locator('[data-testid="response-card"]');
    this.userQueryEcho = page.locator('[data-testid="user-query-echo"]');
    this.loadingIndicator = page.locator('[data-testid="loading-indicator"]');
    this.thinkingAccordion = page.locator('[data-testid="thinking-accordion"]');
    this.thinkingHeader = page.locator('[data-testid="thinking-header"]');
    this.thinkingContent = page.locator('[data-testid="thinking-content"]');
    this.streamingText = page.locator('[data-testid="streaming-text"]');
  }

  async waitForStreamToStart() {
    await expect(this.responseCard).toBeVisible();
    // Either loading indicator or streaming text becomes populated
    await expect(this.streamingText).not.toBeEmpty({ timeout: 10000 });
  }

  async waitForStreamToFinish(timeout = 15000) {
    // Send button becomes visible again and stop button disappears
    const sendBtn = this.page.locator('[data-testid="send-btn"]');
    await expect(sendBtn).toBeVisible({ timeout });
  }

  async getText(): Promise<string> {
    return (await this.streamingText.innerText()) || '';
  }

  async toggleThinkingAccordion() {
    await this.thinkingHeader.click();
  }
}
