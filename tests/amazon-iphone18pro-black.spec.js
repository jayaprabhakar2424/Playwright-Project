import { test, expect } from '@playwright/test';

const PRODUCT = {
  baseURL: 'https://www.amazon.in',
  searchQuery: 'iphone 18 pro black',
  asin: 'B0HJB7MQ97',
  title: 'iPhone 18 Pro (256 GB) - Black',
  color: 'Black',
  storage: '256 GB',
  currencySymbol: '₹',
};

class HomePage {
  constructor(page) {
    this.page = page;
    this.searchBox = page.locator('#twotabsearchtextbox');
    this.searchButton = page.locator('#nav-search-submit-button');
  }

  async search(query) {
    await this.page.goto(`${PRODUCT.baseURL}/s?k=${encodeURIComponent(query)}`);
    await expect(this.page.locator('[data-component-type="s-search-result"]').first()).toBeVisible();
  }
}

class SearchResultsPage {
  constructor(page) {
    this.page = page;
    this.productCard = page
      .locator('[data-component-type="s-search-result"]')
      .filter({ has: page.locator(`a[href*="/dp/${PRODUCT.asin}"]`) })
      .first();
    this.productLink = this.productCard
      .locator(`a[href*="/dp/${PRODUCT.asin}"]`)
      .filter({ hasText: PRODUCT.title })
      .first();
  }

  async readListing() {
    await expect(this.productCard).toBeVisible();
    await expect(this.productLink).toBeVisible();
    const href = await this.productLink.getAttribute('href');
    const priceText = await this.productCard.locator('.a-price .a-offscreen').first().innerText();
    const ratingText = await this.productCard.locator('[aria-label*="out of 5"]').first().getAttribute('aria-label');
    return { href, priceText, ratingText };
  }

  async openProduct() {
    await this.page.goto(`${PRODUCT.baseURL}/dp/${PRODUCT.asin}`);
    await expect(this.page).toHaveURL(new RegExp(`/dp/${PRODUCT.asin}`));
  }
}

class ProductDetailsPage {
  constructor(page) {
    this.page = page;
    this.title = page.locator('#productTitle');
    this.price = page.locator('.a-price:visible').filter({ hasText: /₹\s*[\d,]+/ }).first();
    this.body = page.locator('body');
  }

  async readOffer() {
    await expect(this.title).toBeVisible();
    await expect(this.price).toBeVisible();
    return {
      title: (await this.title.innerText()).trim(),
      priceText: (await this.price.innerText()).trim(),
      bodyText: await this.body.innerText(),
    };
  }
}

function parseInrAmount(priceText) {
  const match = priceText.match(/₹\s*([\d,]+(?:\.\d{1,2})?)/);
  return match ? Number(match[1].replace(/,/g, '')) : Number.NaN;
}

test.describe('Amazon India — iPhone 18 Pro Black Listing', () => {
  test('Verify iPhone 18 Pro Black product listing and read-only page API', async ({ page, request }) => {
    const homePage = new HomePage(page);

    // 1. Search Amazon India for the requested iPhone 18 Pro Black product.
    await homePage.search(PRODUCT.searchQuery);

    // 2. Verify the exact 256 GB Black listing and capture its live offer.
    const searchResultsPage = new SearchResultsPage(page);
    const listing = await searchResultsPage.readListing();
    expect(listing.href).toContain(`/dp/${PRODUCT.asin}`);
    expect(listing.priceText).toContain(PRODUCT.currencySymbol);
    expect(parseInrAmount(listing.priceText)).toBeGreaterThan(0);
    expect(listing.ratingText).toMatch(/[\d.]+ out of 5 stars/);

    // 3. Verify the product details, selected variant, live offer, availability, rating, and specifications.
    await searchResultsPage.openProduct();
    const productDetailsPage = new ProductDetailsPage(page);
    const details = await productDetailsPage.readOffer();
    expect(page.url()).toContain(`/dp/${PRODUCT.asin}`);
    expect(details.title).toContain(PRODUCT.title);
    expect(details.priceText).toContain(PRODUCT.currencySymbol);
    expect(parseInrAmount(details.priceText)).toBeGreaterThan(0);
    expect(details.bodyText).toMatch(/Colour:\s*Black/i);
    expect(details.bodyText).toMatch(/Size:\s*256 GB/i);
    expect(details.bodyText).toMatch(/In stock|Currently unavailable|temporarily out of stock/i);
    expect(details.bodyText).toMatch(/[\d.]+ out of 5 stars/);
    expect(details.bodyText).toMatch(/delivery/i);
    expect(details.bodyText).toMatch(/Service Centre Replacement/i);
    expect(details.bodyText).toMatch(/\b1 Year Warranty\b/i);
    expect(details.bodyText).toMatch(/A20 Pro/i);
    expect(details.bodyText).toMatch(/48MP Fusion/i);
    expect(details.bodyText).toMatch(/Super Retina XDR/i);

    // 4. Verify public search and product routes through read-only API requests.
    for (const path of [
      `/s?k=${encodeURIComponent(PRODUCT.searchQuery)}`,
      `/dp/${PRODUCT.asin}`,
    ]) {
      const response = await request.get(`${PRODUCT.baseURL}${path}`);
      expect(response.status(), `GET ${path} should succeed`).toBe(200);
      expect(response.headers()['content-type']).toMatch(/text\/html/i);
      const html = await response.text();
      expect(html.length, `GET ${path} should return a non-empty HTML page`).toBeGreaterThan(0);
      expect(html).toContain(PRODUCT.asin);
      expect(html).toMatch(/iPhone 18 Pro/i);
    }
  });
});
