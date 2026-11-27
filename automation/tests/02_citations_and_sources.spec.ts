import { test, expect } from '@playwright/test';
import { AiSearchPage } from '../pages/AiSearchPage';
import { TestData } from '../fixtures/testData';
import { assertCitationMappedCorrectly } from '../utils/aiAssertions';

test.describe('AI Citations and Source Reference Modals', () => {
  let aiPage: AiSearchPage;

  test.beforeEach(async ({ page }) => {
    aiPage = new AiSearchPage(page);
    await aiPage.goto();
  });

  test('should render citation chips and map them to source cards', async () => {
    await aiPage.selectPreset('quantum');
    await aiPage.stream.waitForStreamToFinish();

    // Verify all 3 expected citations are rendered and mapped
    for (const citation of TestData.quantumCitations) {
      await assertCitationMappedCorrectly(aiPage, citation.id, citation.domain);
    }
  });

  test('should open and close the source preview modal when clicking citation chip', async () => {
    await aiPage.selectPreset('quantum');
    await aiPage.stream.waitForStreamToFinish();

    // Click citation chip [1]
    await aiPage.citations.clickCitationChip(1);

    // Modal should be visible with source details
    await expect(aiPage.citations.sourceModal).toBeVisible();
    await expect(aiPage.citations.modalTitle).toContainText('Nature: Quantum Simulations');
    await expect(aiPage.citations.modalSnippet).toContainText('electron cloud simulation');
    await expect(aiPage.citations.modalLink).toHaveAttribute('href', 'https://nature.com/articles/quantum-bio-sim');

    // Close modal
    await aiPage.citations.closeModal();
    await expect(aiPage.citations.sourceModal).toBeHidden();
  });
});
