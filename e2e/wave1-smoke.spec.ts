import { test, expect } from '@playwright/test'

test('Wave 1 smoke test: Realm, Scroll, and Ki survive refresh', async ({ page }) => {
  await page.goto('http://localhost:5173')

  // Welcome state
  await expect(page.getByText('Welcome to The Aetherium')).toBeVisible()

  // Create a Realm
  await page.getByRole('button', { name: /New Realm/i }).click()
  await page.getByLabel('Realm Name').fill('Quantum Journeys')
  await page.getByLabel('Description').fill('A sanctuary for quantum projections')
  await page.getByRole('radio', { name: 'Quantum Projection' }).check()
  await page.getByRole('button', { name: /Create Realm/i }).click()

  // Realm appears in sidebar and main area
  await expect(page.getByRole('heading', { name: 'Quantum Journeys' })).toBeVisible()

  // Create a new Scroll
  await page.getByRole('button', { name: /New Scroll/i }).click()

  // Fill scroll title
  await page.getByPlaceholder('Scroll Title').fill('First Projection')

  // Fill template fields
  await page.getByLabel('Realm Visited').fill('Crystalline Library of the 5th Ray')
  await page.getByLabel('Beings Encountered').fill('Luminous Archivists')
  await page.getByLabel('Message Received').fill('The 5th Ray sings in geometric light.')

  // Type Ki into the editor
  await page.locator('.ProseMirror').fill(
    'I travelled through the breathing corridor and arrived in a hall of prismatic silence. The Archivists bowed as the geometries began to hum.'
  )

  // Wait for auto-save debounce and confirm the scroll appears in the list
  await expect(page.locator('button').filter({ hasText: 'First Projection' }).first()).toBeVisible({ timeout: 10000 })

  // Refresh — the Realm and Scroll persist in IndexedDB
  await page.reload()

  // Verify Realm survived
  await expect(page.getByRole('heading', { name: 'Quantum Journeys' })).toBeVisible()

  // Reopen the persisted Scroll from the list (wait for IndexedDB to load)
  const scrollButton = page.locator('button').filter({ hasText: 'First Projection' }).first()
  await scrollButton.waitFor({ state: 'visible', timeout: 10000 })
  await scrollButton.click()

  // Verify Scroll content survived
  await expect(page.getByPlaceholder('Scroll Title')).toHaveValue('First Projection')
  await expect(page.getByLabel('Realm Visited')).toHaveValue('Crystalline Library of the 5th Ray')
  await expect(page.getByLabel('Beings Encountered')).toHaveValue('Luminous Archivists')
  await expect(page.getByLabel('Message Received')).toHaveValue('The 5th Ray sings in geometric light.')
  await expect(page.locator('.ProseMirror')).toContainText('prismatic silence')
})
