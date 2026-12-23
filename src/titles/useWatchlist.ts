import { useEffect, useState } from 'react'
import { backend } from '../lib/backend'
import type { Tables } from '../lib/database.types'

export type Title = Tables<'titles'>
export type Entry = Pick<Tables<'watch_entries'>, 'title_id' | 'rating' | 'watched_on'>

/** Today's date in the user's time zone, as YYYY-MM-DD. */
const today = () => new Date().toLocaleDateString('en-CA')

/**
 * All MCU titles plus the signed-in user's watch entries.
 *
 * Changes are optimistic: the screen updates at once, the request runs, and the
 * change is undone if the backend refuses it. Row level security makes every
 * watch_entries query touch only the current user's rows, so no owner filter
 * is needed here.
 */
export function useWatchlist(userId: string) {
  const [titles, setTitles] = useState<Title[]>([])
  const [entries, setEntries] = useState<Map<number, Entry>>(new Map())
  const [pending, setPending] = useState<Set<number>>(new Set())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    // No reset to loading here: <Tracker> unmounts on sign-out, so a new user
    // always starts from the initial loading state.
    let cancelled = false
    Promise.all([
      backend.from('titles').select('*'),
      backend.from('watch_entries').select('title_id, rating, watched_on'),
    ]).then(([titlesResult, entriesResult]) => {
      if (cancelled) return
      const failed = titlesResult.error ?? entriesResult.error
      if (failed) {
        setError(`Data load nahi hua: ${failed.message}`)
      } else {
        setTitles(titlesResult.data ?? [])
        setEntries(new Map((entriesResult.data ?? []).map((entry) => [entry.title_id, entry])))
      }
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [userId])

  /** Runs one change: show it now, send it, undo it if the request fails. */
  async function change(
    titleId: number,
    next: Entry | undefined,
    request: () => PromiseLike<{ error: { message: string } | null }>,
  ) {
    const previous = entries.get(titleId)
    const put = (value: Entry | undefined) =>
      setEntries((current) => {
        const copy = new Map(current)
        if (value) copy.set(titleId, value)
        else copy.delete(titleId)
        return copy
      })
    const setBusy = (busy: boolean) =>
      setPending((current) => {
        const copy = new Set(current)
        if (busy) copy.add(titleId)
        else copy.delete(titleId)
        return copy
      })

    put(next)
    setBusy(true)
    setError('')
    const { error: requestError } = await request()
    if (requestError) {
      put(previous)
      setError(`Save nahi hua: ${requestError.message}`)
    }
    setBusy(false)
  }

  function setWatched(titleId: number, watched: boolean) {
    return watched
      ? change(titleId, { title_id: titleId, rating: null, watched_on: today() }, () =>
          // owner_id is filled in by the database (default auth.uid()).
          backend.from('watch_entries').insert({ title_id: titleId, watched_on: today() }),
        )
      : change(titleId, undefined, () =>
          backend.from('watch_entries').delete().eq('title_id', titleId),
        )
  }

  function setRating(titleId: number, rating: number | null) {
    const current = entries.get(titleId)
    if (!current) return // only watched titles can be rated
    return change(titleId, { ...current, rating }, () =>
      backend.from('watch_entries').update({ rating }).eq('title_id', titleId),
    )
  }

  return {
    titles,
    entries,
    pending,
    loading,
    error,
    clearError: () => setError(''),
    setWatched,
    setRating,
  }
}
