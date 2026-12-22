/** The parts of an RTK Query result that useShownPage needs. */
interface PagedQueryResult<T> {
  currentData?: T
  data?: T
  isFetching: boolean
}

/**
 * What a paginated list should show: the page asked for, or, while that page is
 * still loading, the page before it. Keeping the old page on screen (marked busy)
 * stops the list from collapsing into a loading message and back on every page
 * change. Old data is never shown otherwise: once a request has failed or
 * finished, only the requested page counts.
 *
 * Callers must make sure `data` can only be an earlier page of the *same* list
 * (render the list with a `key` per list, e.g. per lookup or per guest house).
 */
export function useShownPage<T>(result: PagedQueryResult<T>) {
  const shown = result.currentData ?? (result.isFetching ? result.data : undefined)
  return { shown, changingPage: result.currentData === undefined && shown !== undefined }
}
