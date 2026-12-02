# Amazon India — iPhone 18 Pro Black Playwright Test Plan

## Application Overview

Objective: validate Amazon India product discovery and product details for the iPhone 18 Pro 256 GB in Black using Playwright UI tests with Page Object Model (POM), read-only APIRequestContext smoke tests, and reusable generated test data. Inspected on 2026-10-15: search query `iphone 18 pro black`; matching listing ASIN `B0HJB7MQ97`; title `iPhone 18 Pro (256 GB) - Black`; observed price ₹1,64,900; 4.4/5 rating; 29 ratings; listed in stock; 10 days Service Centre Replacement; 1 Year Warranty; free delivery estimate Saturday, 17 October 2026; faster estimate Friday, 16 October 2026. 512 GB Black appeared at ₹1,89,900. Product highlights included 6.3-inch Super Retina XDR with ProMotion, A20 Pro, 48MP Fusion main camera with variable aperture, 18MP front camera, and iOS. These are live observations, not guaranteed/static assertions: offers, prices, ratings, inventory, delivery estimates, reviews, and UI markup can change by time and delivery location. Test data: `{searchQuery:'iphone 18 pro black', asin:'B0HJB7MQ97', title:'iPhone 18 Pro (256 GB) - Black', color:'Black', storage:'256 GB', currency:'INR', observedPrice:164900, alternateStorage:'512 GB', alternateObservedPrice:189900, invalidQuery:'zzzxqv-no-such-product-20261015', invalidAsin:'B000000000'}`. Re-gather current price and availability at runtime; assert valid currency/price formatting and consistency between search result and detail page rather than hard-code live offer amounts. Use fresh unauthenticated browser contexts and no real account, address, payment, or order placement. UI architecture: `HomePage` (search), `SearchResultsPage` (results/sort/filter), `ProductDetailsPage` (title/price/variants/fulfillment), and `CartPage` (read-only cart checks if a cart test is enabled). Keep selectors and UI actions in POM classes; use data-driven fixtures. For API coverage, use Playwright `APIRequestContext` against public, read-only Amazon page routes (`GET /s?k=...` and `GET /dp/{ASIN}`) and validate HTTP status/content type/HTML product markers. The inspected site does not expose a documented product JSON API; do not couple tests to private AJAX endpoints, scrape incidental tracking endpoints, or treat a page-rendering endpoint as a stable JSON contract. Create the plan file at `specs/amazon-iphone18pro-black-test-plan.md`; use existing Playwright setup in `tests/seed.spec.ts` as the starting point, adapting paths/config to the repository when implementing.

## Test Scenarios

### 1. UI flows — Page Object Model

**Seed:** `tests/seed.spec.ts`

#### 1.1. Find the exact iPhone 18 Pro Black storage listing

**File:** `tests/amazon-iphone18pro/search-discovery.spec.ts`

**Steps:**
  1. Start in a fresh unauthenticated browser context. Navigate to Amazon India using `HomePage` and search for `iphone 18 pro black` from the generated fixture.
    - expect: Search results load without an authentication requirement or blocking interstitial.
    - expect: The matching product `iPhone 18 Pro (256 GB) - Black` is discoverable and its product link resolves to ASIN `B0HJB7MQ97`.
  2. Use `SearchResultsPage` to read the matching card title, displayed price, rating/review count, and delivery snippet; do not click sponsored accessories or similarly named Pro Max products.
    - expect: The title matches the configured model/storage/color.
    - expect: The displayed price is a positive INR amount with valid currency formatting; at inspection it was ₹1,64,900.
    - expect: A price/rating/delivery value shown by the page is recorded as runtime data, not compared to a stale hard-coded offer.
    - expect: The selected result is iPhone 18 Pro, not iPhone 18 Pro Max, a case, or another color/storage.

#### 1.2. Verify product details, current offer, and variant behavior

**File:** `tests/amazon-iphone18pro/product-details.spec.ts`

**Steps:**
  1. Open the fixture ASIN through `SearchResultsPage` and assert the `ProductDetailsPage` model title, Black color, and 256 GB storage.
    - expect: Product detail page loads for ASIN `B0HJB7MQ97`.
    - expect: Title identifies iPhone 18 Pro (256 GB) - Black; the selected color and storage match the fixture.
  2. Read the currently displayed price and availability, delivery, rating, replacement, warranty, and seller/fulfillment fields through `ProductDetailsPage`. Compare displayed search and detail prices for the same selected ASIN during this run.
    - expect: Price is valid, positive, and displayed in INR; search and detail prices agree within one test run.
    - expect: Availability is represented clearly (in stock or an explicit unavailable state); delivery and offer details are captured as dynamic observations.
    - expect: Observed inspection baseline was ₹1,64,900, 4.4/5 from 29 ratings, In stock, 10 days Service Centre Replacement, and 1 Year Warranty. Do not fail solely because live values change.
    - expect: No unverified seller identity or delivery promise is inferred when Amazon omits it.
  3. Inspect the product description/specification section, then select 512 GB if that variant is offered; record the newly selected title/price/URL and switch back to 256 GB Black.
    - expect: Description exposes the model's displayed key specifications, including 6.3-inch Super Retina XDR/ProMotion, A20 Pro, and 48MP Fusion main camera when present.
    - expect: Selecting a variant updates the selected storage and the corresponding offer/page state; the 512 GB Black offer observed during inspection was ₹1,89,900.
    - expect: Returning to 256 GB restores the original selected variant; missing/disabled options are reported as unavailable rather than treated as an automation failure.
  4. Inspect the color and AppleCare/configuration selectors without adding the product to the cart or proceeding to Buy Now.
    - expect: The selected color is Black and the selected base configuration is visible.
    - expect: Available alternative colors/configurations can be identified; selection updates the product state if offered.
    - expect: No cart mutation, checkout, payment, or order placement occurs.

#### 1.3. Handle blank and no-match searches

**File:** `tests/amazon-iphone18pro/search-negative.spec.ts`

**Steps:**
  1. In a fresh context, submit the generated impossible query `zzzxqv-no-such-product-20261015` using `HomePage` and inspect `SearchResultsPage`.
    - expect: A clear empty/no-results state is shown, or Amazon explicitly explains that alternatives are being suggested.
    - expect: The unrelated phone/accessory cards are not reported as exact matches for the requested iPhone 18 Pro Black.
    - expect: The page remains usable; no uncaught application error is triggered by the no-match result.
  2. Clear the search field and submit an empty query, using normal keyboard and button actions through the POM.
    - expect: The application follows its normal empty-search behavior (validation, no-op, or default results) without a broken page.
    - expect: The test does not assume one exact Amazon empty-query response where the UI behavior is not documented.

#### 1.4. Check cart entry point without purchasing

**File:** `tests/amazon-iphone18pro/product-cart-safety.spec.ts`

**Steps:**
  1. In an isolated fresh context, open the product page, verify the chosen variant is Black/256 GB, then use the POM to check whether Add to cart is enabled. Do not click Buy Now and do not proceed to checkout.
    - expect: Add to cart availability is reported for the selected offer; if a safe cart check is implemented, stop at cart and verify the correct title, quantity 1, and price.
    - expect: If the test environment cannot guarantee isolated cart state or Amazon requests authentication, skip the mutation and record the dependency; never place an order.
    - expect: A fresh context or explicit cart cleanup prevents test data from leaking between runs.

### 2. Read-only API smoke — Playwright APIRequestContext

**Seed:** `tests/seed.spec.ts`

#### 2.1. Validate search and product page HTTP responses

**File:** `tests/amazon-iphone18pro/public-page-api.spec.ts`

**Steps:**
  1. Create a Playwright `APIRequestContext` with base URL `https://www.amazon.in`; issue GET `/s?k=iphone%2018%20pro%20black` and GET `/dp/B0HJB7MQ97` with no account cookies or mutation requests.
    - expect: Both requests complete successfully (inspection returned HTTP 200).
    - expect: Responses use an HTML content type; do not try to parse them as JSON.
    - expect: Search HTML contains the expected model/ASIN marker and product HTML contains the ASIN/product title marker.
  2. Parse response text with resilient, scoped matching and validate a visible INR price token if present; compare the search and product page prices only when they both represent the same selected variant and offer.
    - expect: Response bodies are non-empty Amazon product/search pages rather than a generic error/interstitial.
    - expect: Currency/price values are syntactically valid and positive when found; no exact live price assertion is used.
    - expect: If bot detection, throttling, location variation, or markup changes prevent extraction, report a clear environment/contract failure rather than returning a success-shaped default.
  3. Issue GET `/s?k=zzzxqv-no-such-product-20261015` and GET `/dp/B000000000`; inspect status and body for explicit no-results/unavailable/not-found behavior.
    - expect: The impossible search does not return the target ASIN as an exact match.
    - expect: The invalid ASIN is handled as an explicit unavailable/not-found/error page or a documented redirect; test accepts Amazon's current observed response class and does not assume undocumented HTTP 404 semantics.
    - expect: Requests remain read-only and do not include checkout, cart mutation, payment, or personal data.

#### 2.2. Validate reusable generated test data and POM isolation

**File:** `tests/amazon-iphone18pro/test-data-and-pom-contract.spec.ts`

**Steps:**
  1. Load the shared fixture values for search query, ASIN, expected model/color/storage, currency, and invalid query; verify required fields are present and correctly typed before tests run.
    - expect: Fixture uses the generated values documented in this plan and keeps the observed price labeled as an informational baseline.
    - expect: No live account credentials, real user identity, payment details, or personally identifying delivery address are stored.
  2. Run representative search and product-detail checks only through their page-object methods; keep the API request helper separate from UI page objects and inject Playwright `APIRequestContext`.
    - expect: Tests do not duplicate fragile page selectors across spec files.
    - expect: POM methods expose meaningful UI actions and state (search, exact product selection, current offer, variant selection); API helper only handles read-only HTTP requests and response assertions.
    - expect: Each test can run independently in a fresh state and reports failures with the requested query/ASIN and observed page state.
