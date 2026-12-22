import { useCallback, useEffect, useState } from 'react'
import type { Page } from './api'

const message = (err: unknown) => (err instanceof Error ? err.message : String(err))

// Loads the first page on mount and appends later pages on demand.
export function usePaged<T>(fetchPage: (cursor: number | null) => Promise<Page<T>>) {
  const [items, setItems] = useState<T[]>([])
  const [cursor, setCursor] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const apply = useCallback((page: Page<T>, replace: boolean) => {
    setItems((prev) => (replace ? page.items : [...prev, ...page.items]))
    setCursor(page.nextCursor)
    setError(null)
  }, [])

  useEffect(() => {
    let active = true
    fetchPage(null)
      .then((page) => active && apply(page, true))
      .catch((err) => active && setError(message(err)))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [fetchPage, apply])

  async function load(from: number | null, replace: boolean) {
    setLoading(true)
    try {
      apply(await fetchPage(from), replace)
    } catch (err) {
      setError(message(err))
    } finally {
      setLoading(false)
    }
  }

  return {
    items,
    setItems,
    loading,
    error,
    hasMore: cursor !== null,
    loadMore: () => load(cursor, false),
    reload: () => load(null, true),
  }
}
