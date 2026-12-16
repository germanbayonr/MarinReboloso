import { expect, type Locator, type Page } from '@playwright/test'

export class CatalogPage {
  readonly page: Page
  readonly productLinks: Locator

  constructor(page: Page) {
    this.page = page
    this.productLinks = page.locator('a[href^="/producto/"]')
  }

  async gotoCollection(slug: string) {
    await this.page.goto(`/coleccion/${slug}`, { waitUntil: 'domcontentloaded' })
    await this.page.getByText(/\d+\s+piezas/i).first().waitFor({ state: 'visible' })
  }

  async gotoProduct(id: string) {
    return this.page.goto(`/producto/${id}`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
  }

  async expectProductName(name: string) {
    await expect(this.page.getByText(name, { exact: true }).first()).toBeVisible()
  }

  async expectProductNameAbsent(name: string) {
    await expect(this.page.getByText(name, { exact: true })).toHaveCount(0)
  }
}
