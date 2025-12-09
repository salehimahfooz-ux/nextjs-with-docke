import { nextTestSetup } from 'e2e-utils'
import { check } from 'next-test-utils'

describe('intercepted-route-server-action-redirection', () => {
  const { next } = nextTestSetup({
    files: __dirname,
  })

  it('should remove intercepted route content after server action redirect', async () => {
    const browser = await next.browser('/')

    // Verify we're on the home page
    expect(await browser.elementByCss('#home-page').text()).toContain(
      'Home Page'
    )

    // Click the link to open the intercepted about modal
    await browser.elementByCss('#open-about').click()

    // Verify the modal is displayed with about content
    await check(
      () => browser.elementByCss('#about-modal').text(),
      /About Modal Content/
    )

    // Submit the form which triggers the server action with redirect
    await browser.elementByCss('#submit-form').click()

    // Wait for the redirect to complete and verify home page is visible
    await check(() => browser.elementByCss('#home-page').text(), /Home Page/)

    // Verify the modal content is removed after redirect
    // Use check to handle potential timing issues during state transitions
    await check(async () => {
      const modalExists = await browser
        .elementByCss('#about-modal')
        .then(() => true)
        .catch(() => false)
      return modalExists ? 'modal-exists' : 'modal-removed'
    }, 'modal-removed')
  })

  it('should handle direct navigation to about page', async () => {
    const browser = await next.browser('/about')

    // Verify the regular about page is displayed (not the modal)
    expect(await browser.elementByCss('#about-page').text()).toContain(
      'About Page Content'
    )

    // Verify modal is not present on direct navigation
    const modalExists = await browser
      .elementByCss('#about-modal')
      .then(() => true)
      .catch(() => false)

    expect(modalExists).toBe(false)
  })
})
