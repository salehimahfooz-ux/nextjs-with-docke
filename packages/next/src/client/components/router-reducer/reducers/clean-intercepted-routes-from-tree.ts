import type { FlightRouterState } from '../../../../shared/lib/app-router-types'
import { hasInterceptionRouteInCurrentTree } from './has-interception-route-in-current-tree'

/**
 * Removes parallel routes that contain intercepted route segments from the tree.
 * This is used when redirecting from a server action in an intercepted route to
 * ensure the modal/intercepted content is properly removed from the UI.
 *
 * @param tree - The FlightRouterState tree to clean
 * @returns A new tree with intercepted parallel routes removed, or the original tree if no changes needed
 */
export function cleanInterceptedRoutesFromTree(
  tree: FlightRouterState
): FlightRouterState {
  const [segment, parallelRoutes, ...rest] = tree

  // Check if any parallel routes contain intercepted segments (recursively)
  const hasInterceptedParallelRoute = Object.keys(parallelRoutes).some(
    (key) => {
      const parallelRoute = parallelRoutes[key]
      if (!parallelRoute) return false
      // Use the existing function that recursively checks for interception routes
      return hasInterceptionRouteInCurrentTree(parallelRoute)
    }
  )

  // If no intercepted parallel routes at this level, recursively check children
  if (!hasInterceptedParallelRoute) {
    // Still need to recursively clean children
    let hasChanges = false
    const newParallelRoutes: { [key: string]: FlightRouterState } = {}

    for (const [key, value] of Object.entries(parallelRoutes)) {
      if (!value) continue
      const cleanedChild = cleanInterceptedRoutesFromTree(value)
      if (cleanedChild !== value) {
        hasChanges = true
      }
      newParallelRoutes[key] = cleanedChild
    }

    if (!hasChanges) {
      return tree
    }

    return [segment, newParallelRoutes, ...rest] as FlightRouterState
  }

  // Filter out parallel routes that contain intercepted segments
  const cleanedParallelRoutes: { [key: string]: FlightRouterState } = {}

  for (const [key, value] of Object.entries(parallelRoutes)) {
    if (!value) continue

    // Only keep parallel routes that don't contain interception routes
    if (!hasInterceptionRouteInCurrentTree(value)) {
      // Recursively clean child parallel routes (in case they have nested interceptions)
      cleanedParallelRoutes[key] = cleanInterceptedRoutesFromTree(value)
    }
  }

  // Return new tree with cleaned parallel routes
  return [segment, cleanedParallelRoutes, ...rest] as FlightRouterState
}
