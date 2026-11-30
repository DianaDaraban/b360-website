import { chromium } from "@playwright/test"

// Opens the main pages once, in a real browser, before the tests. The first time a freshly built page,
// its scripts and its client-side navigations are asked for, they are slow (rendered, cached, and on
// Windows scanned by the antivirus); a plain fetch of the HTML warmed only the HTML, so the first run
// after a while kept failing on clicks that wait for hydration (portfolio filters, menu → Servicii)
// and passed when run again.
export default async function warmUp() {
    const base = "http://localhost:3100"
    const browser = await chromium.launch()
    try {
        const page = await browser.newPage()
        for (const path of ["/", "/portofoliu", "/servicii", "/calculator", "/calculator-tapet", "/contact", "/oferta", "/despre-noi",
            "/portofoliu?categorie=vitrine", "/portofoliu?client=city-grill", "/servicii/colantare-auto"]) {
            await page.goto(base + path, { waitUntil: "load", timeout: 20_000 }).catch(() => null)
        }
        // the client-side navigations (the data for the next page) are slow on their first request too
        await page.goto(base + "/portofoliu", { waitUntil: "load", timeout: 20_000 }).catch(() => null)
        await page.getByRole("button", { name: "Vitrine", exact: true }).click({ timeout: 20_000 }).catch(() => null)
        await page.waitForLoadState("load").catch(() => null)
        await page.goto(base + "/", { waitUntil: "load", timeout: 20_000 }).catch(() => null)
        await page.locator('a[href="/servicii"]').first().click({ timeout: 20_000 }).catch(() => null)
        await page.waitForLoadState("load").catch(() => null)
    } finally {
        await browser.close()
    }
}
