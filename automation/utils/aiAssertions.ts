import { expect } from '@playwright/test';
import { AiSearchPage } from '../pages/AiSearchPage';

export async function assertStreamingCompletedSuccessfully(aiPage: AiSearchPage) {
  // 1. Loading indicator disappears
  await expect(aiPage.stream.loadingIndicator).toBeHidden();

  // 2. Stop button is hidden, Send button is restored and enabled
  await expect(aiPage.input.stopButton).toBeHidden();
  await expect(aiPage.input.sendButton).toBeVisible();
  await expect(aiPage.input.textarea).toBeEnabled();

  // 3. Response text is not empty
  const responseText = await aiPage.stream.getText();
  expect(responseText.length).toBeGreaterThan(10);
}

export async function assertCitationMappedCorrectly(aiPage: AiSearchPage, citationId: number, expectedDomain: string) {
  const chip = aiPage.citations.getCitationChip(citationId);
  await expect(chip).toBeVisible();

  const card = aiPage.citations.getSourceCard(citationId);
  await expect(card).toBeVisible();
  await expect(card).toContainText(expectedDomain);
}
