# Intercepted Route Server Action Redirection Test

This test case demonstrates a bug with Intercepted Routes inside Parallel Routes when a Server Action calls `redirect()`.

## Bug Description

When an intercepted route (displayed as a modal) inside a parallel route submits an HTML form using a Server Action that calls `redirect('/')`, the intercepted route's content remains visible instead of being removed.

## Test Structure

```
app/
├── layout.tsx                      # Root layout with parallel route slot
├── page.tsx                        # Home page with link to /about
├── about/
│   └── page.tsx                    # Regular about page with form + server action
└── @modal/
    ├── default.tsx                 # Default parallel route (returns null)
    └── (.)about/
        └── page.tsx                # Intercepted about page (modal) with form + server action
```

## Test Cases

### 1. Server Action Redirect from Intercepted Route (FAILING - demonstrates bug)
- Navigate to home page `/`
- Click link to `/about` (triggers route interception, shows modal)
- Submit form in modal (triggers server action with `redirect('/')`)
- **Expected**: Modal content should be removed, showing only home page
- **Actual**: Modal content persists (BUG)

### 2. Direct Navigation to About Page (PASSING)
- Navigate directly to `/about`
- **Expected**: Shows regular about page, no modal
- **Actual**: Correctly shows regular about page

## Running the Test

```bash
pnpm test-dev test/e2e/app-dir/intercepted-route-server-action-redirection/intercepted-route-server-action-redirection.test.ts
```

## Root Cause

The bug is in `/packages/next/src/server/app-render/action-handler.ts` in the `createRedirectRenderResult` function. When handling redirects from Server Actions, the `NEXT_URL` header is not being deleted, causing the redirect destination to still be rendered in the intercepted context.

## Expected Fix

Add `forwardedHeaders.delete(NEXT_URL)` after line 366 in `action-handler.ts` to clear the interception context when redirecting.

