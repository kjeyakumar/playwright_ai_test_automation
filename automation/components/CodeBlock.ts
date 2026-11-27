import { Locator, Page } from '@playwright/test';

export class CodeBlock {
  readonly page: Page;
  readonly codeBlocks: Locator;
  readonly copyButtons: Locator;

  constructor(page: Page) {
    this.page = page;
    this.codeBlocks = page.locator('[data-testid="code-block"]');
    this.copyButtons = page.locator('[data-testid="copy-code-btn"]');
  }

  async clickCopy(index = 0) {
    await this.copyButtons.nth(index).click();
  }

  async getCodeContent(index = 0): Promise<string> {
    return (await this.codeBlocks.nth(index).locator('code').innerText()) || '';
  }
}
