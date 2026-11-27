import { Locator, Page } from '@playwright/test';

export class QueryInput {
  readonly page: Page;
  readonly textarea: Locator;
  readonly sendButton: Locator;
  readonly stopButton: Locator;
  readonly clearButton: Locator;
  readonly presetQuantum: Locator;
  readonly presetPython: Locator;
  readonly presetStop: Locator;
  readonly presetError: Locator;

  constructor(page: Page) {
    this.page = page;
    this.textarea = page.locator('[data-testid="query-input"]');
    this.sendButton = page.locator('[data-testid="send-btn"]');
    this.stopButton = page.locator('[data-testid="stop-btn"]');
    this.clearButton = page.locator('[data-testid="clear-btn"]');
    this.presetQuantum = page.locator('[data-testid="preset-quantum"]');
    this.presetPython = page.locator('[data-testid="preset-python"]');
    this.presetStop = page.locator('[data-testid="preset-stop"]');
    this.presetError = page.locator('[data-testid="preset-error"]');
  }

  async typeAndSubmit(query: string) {
    await this.textarea.fill(query);
    await this.sendButton.click();
  }

  async clickStop() {
    await this.stopButton.click();
  }

  async clear() {
    await this.clearButton.click();
  }

  async selectPreset(preset: 'quantum' | 'python' | 'stop' | 'error') {
    switch (preset) {
      case 'quantum':
        await this.presetQuantum.click();
        break;
      case 'python':
        await this.presetPython.click();
        break;
      case 'stop':
        await this.presetStop.click();
        break;
      case 'error':
        await this.presetError.click();
        break;
    }
  }
}
