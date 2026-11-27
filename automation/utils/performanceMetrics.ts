import { Locator, expect } from '@playwright/test';

/**
 * Extracts and parses the TTFT numeric value in milliseconds from the telemetry UI pill.
 */
export async function parseTtftFromBadge(badgeLocator: Locator): Promise<number> {
  await expect(badgeLocator).toContainText('TTFT:');
  const text = (await badgeLocator.innerText()) || '';
  const match = text.match(/TTFT:\s*(\d+)ms/);
  if (!match) {
    throw new Error(`Unable to extract numeric TTFT from badge text: "${text}"`);
  }
  return parseInt(match[1], 10);
}
