import { nextTestSetup } from 'e2e-utils'

describe('css-duplicate-preload', () => {
  const { next, isNextDev } = nextTestSetup({ files: __dirname })

  it('should use consistent precedence for dynamic CSS', async () => {
    const $ = await next.render$('/test')
    const cssLinks = $('link[rel="stylesheet"][data-precedence]')

    expect(cssLinks.length).toBeGreaterThan(0)

    const precedences = cssLinks
      .map((_, el) => $(el).attr('data-precedence'))
      .get()
      .filter(Boolean)

    const uniquePrecedences = [...new Set(precedences)]

    if (!isNextDev) {
      expect(uniquePrecedences).toEqual(['next'])
    } else {
      uniquePrecedences.forEach((p) => {
        expect(p).toMatch(/^next_/)
      })
    }
  })

  it('should render dynamic component with styles applied', async () => {
    const browser = await next.browser('/test')
    const text = await browser.waitForElementByCss('.dynamic-text').text()
    expect(text).toBe('Dynamic Component with CSS')
  })
})
