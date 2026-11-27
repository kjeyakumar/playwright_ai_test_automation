import { Locator, Page } from '@playwright/test';

export class CitationsPanel {
  readonly page: Page;
  readonly container: Locator;
  readonly citationsGrid: Locator;
  readonly sourceModal: Locator;
  readonly modalTitle: Locator;
  readonly modalSnippet: Locator;
  readonly modalLink: Locator;
  readonly modalCloseBtn: Locator;

  constructor(page: Page) {
    this.page = page;
    this.container = page.locator('[data-testid="citations-container"]');
    this.citationsGrid = page.locator('[data-testid="citations-grid"]');
    this.sourceModal = page.locator('[data-testid="source-modal"]');
    this.modalTitle = page.locator('[data-testid="modal-title"]');
    this.modalSnippet = page.locator('[data-testid="modal-snippet"]');
    this.modalLink = page.locator('[data-testid="modal-link"]');
    this.modalCloseBtn = page.locator('[data-testid="modal-close-btn"]');
  }

  getCitationChip(id: number | string): Locator {
    return this.page.locator(`[data-testid="citation-chip-${id}"]`);
  }

  getSourceCard(id: number | string): Locator {
    return this.page.locator(`[data-testid="source-card-${id}"]`);
  }

  async clickCitationChip(id: number | string) {
    await this.getCitationChip(id).click();
  }

  async clickSourceCard(id: number | string) {
    await this.getSourceCard(id).click();
  }

  async closeModal() {
    await this.modalCloseBtn.click();
  }
}
