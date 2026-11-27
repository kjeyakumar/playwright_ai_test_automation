import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { QueryInput } from '../components/QueryInput';
import { ResponseStream } from '../components/ResponseStream';
import { CitationsPanel } from '../components/CitationsPanel';
import { CodeBlock } from '../components/CodeBlock';

export class AiSearchPage extends BasePage {
  readonly input: QueryInput;
  readonly stream: ResponseStream;
  readonly citations: CitationsPanel;
  readonly code: CodeBlock;

  readonly errorBanner: Locator;
  readonly errorMessage: Locator;
  readonly retryButton: Locator;
  readonly telemetryTtft: Locator;
  readonly telemetrySpeed: Locator;

  constructor(page: Page) {
    super(page);
    this.input = new QueryInput(page);
    this.stream = new ResponseStream(page);
    this.citations = new CitationsPanel(page);
    this.code = new CodeBlock(page);

    this.errorBanner = page.locator('[data-testid="error-banner"]');
    this.errorMessage = page.locator('[data-testid="error-message"]');
    this.retryButton = page.locator('[data-testid="retry-btn"]');
    this.telemetryTtft = page.locator('[data-testid="telemetry-ttft"]');
    this.telemetrySpeed = page.locator('[data-testid="telemetry-speed"]');
  }

  async goto() {
    await this.navigateTo('/');
  }

  async askQuestion(query: string) {
    await this.input.typeAndSubmit(query);
  }

  async selectPreset(preset: 'quantum' | 'python' | 'stop' | 'error') {
    await this.input.selectPreset(preset);
  }

  async stopGeneration() {
    await this.input.clickStop();
  }

  async retry() {
    await this.retryButton.click();
  }
}
