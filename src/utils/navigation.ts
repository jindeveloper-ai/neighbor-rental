export const DEFAULT_LIST_PATH = '/?keyword=&category_id=ALL#items'

export function getListReturnPath(locationState: unknown) {
  if (
    typeof locationState === 'object' &&
    locationState !== null &&
    'returnTo' in locationState &&
    typeof locationState.returnTo === 'string' &&
    locationState.returnTo.startsWith('/') &&
    !locationState.returnTo.startsWith('//')
  ) {
    return locationState.returnTo
  }

  return DEFAULT_LIST_PATH
}
