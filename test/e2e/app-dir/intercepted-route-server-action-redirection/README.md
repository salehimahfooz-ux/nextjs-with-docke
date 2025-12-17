# Intercepted Route Server Action Redirection Test

This test case verifies that intercepted routes inside parallel routes are properly removed when a Server Action calls `redirect()`.

## Bug Description

When an intercepted route (displayed as a modal) inside a parallel route submits an HTML form using a Server Action that calls `redirect('/')`, the intercepted route's content would remain visible instead of being removed.

## Test Structure

```
app/
├── layout.tsx                      # Root layout with parallel route slot (@modal)
├── page.tsx                        # Home page with link to /about
├── about/
│   └── page.tsx                    # Regular about page with form + server action
└── @modal/
    ├── default.tsx                 # Default parallel route (returns null)
    └── (.)about/
        └── page.tsx                # Intercepted about page (modal) with form + server action
```

## Test Cases

### 1. Server Action Redirect from Intercepted Route
- Navigate to home page `/`
- Click link to `/about` (triggers route interception, shows modal)
- Submit form in modal (triggers server action with `redirect('/')`)
- **Expected**: Modal content should be removed, showing only home page

### 2. Direct Navigation to About Page
- Navigate directly to `/about`
- **Expected**: Shows regular about page, no modal

## Running the Test

```bash
pnpm test test/e2e/app-dir/intercepted-route-server-action-redirection/intercepted-route-server-action-redirection.test.ts
```

## Root Cause

The bug was in the `applyPatch` function in `/packages/next/src/client/components/router-reducer/apply-router-state-patch-to-tree.ts`. This function has logic to preserve parallel route state during navigation:

```typescript
// if the applied patch segment is __DEFAULT__ then it can be ignored in favor of the initial tree
if (
  patchSegment === DEFAULT_SEGMENT_KEY &&
  initialSegment !== DEFAULT_SEGMENT_KEY
) {
  return initialTree
}
```

This logic exists to keep parallel routes (like sidebars) visible across navigations. However, for server action redirects, this caused the intercepted route modal to persist because:

1. The current tree had the modal slot with the intercepted route: `modal: ["(slot)", { children: ["(.)about", ...] }]`
2. The server's redirect response sent `__DEFAULT__` for the modal: `modal: ["__DEFAULT__", {}]`
3. The `applyPatch` function saw `patchSegment === "__DEFAULT__"` and `initialSegment === "(slot)"`, triggering the preservation logic
4. Result: The modal content was preserved instead of being replaced with `__DEFAULT__`

## Fix

The fix is in `/packages/next/src/client/components/router-reducer/reducers/server-action-reducer.ts`. Before applying the tree patch during redirects, intercepted routes are now cleaned from the current tree using `cleanInterceptedRoutesFromTree()`. This allows the server's `__DEFAULT__` segment to properly replace the intercepted route content.

```typescript
const treeToApplyPatchTo = redirectHref
  ? cleanInterceptedRoutesFromTree(currentTree)
  : currentTree
```
