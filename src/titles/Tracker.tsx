import { useMemo, useState } from 'react'
import { Poster } from './Poster'
import { useWatchlist, type Entry, type Title } from './useWatchlist'

type Order = 'release' | 'timeline'
type KindFilter = 'all' | 'movie' | 'series' | 'special'

const ORDER_KEY = 'mcu-tracker.order'

const KIND_LABEL: Record<string, string> = {
  movie: 'Movie',
  series: 'Series',
  special: 'Special',
}

function sortTitles(titles: Title[], order: Order) {
  return [...titles].sort((a, b) =>
    order === 'timeline'
      ? a.timeline_order - b.timeline_order
      : a.release_date.localeCompare(b.release_date) || a.name.localeCompare(b.name),
  )
}

export function Tracker({ userId }: { userId: string }) {
  const watchlist = useWatchlist(userId)
  const { titles, entries, loading, error } = watchlist

  const [order, setOrderState] = useState<Order>(() =>
    localStorage.getItem(ORDER_KEY) === 'timeline' ? 'timeline' : 'release',
  )
  const [kind, setKind] = useState<KindFilter>('all')
  const [hideWatched, setHideWatched] = useState(false)

  function setOrder(next: Order) {
    setOrderState(next)
    localStorage.setItem(ORDER_KEY, next)
  }

  const sorted = useMemo(() => sortTitles(titles, order), [titles, order])
  const visible = sorted.filter(
    (title) => (kind === 'all' || title.kind === kind) && !(hideWatched && entries.has(title.id)),
  )
  // "Next up" follows the chosen order and ignores the list filters.
  const nextUp = sorted.find((title) => !entries.has(title.id))

  if (loading) return <p className="muted">Titles load ho rahe hain…</p>

  return (
    <div className="tracker">
      {error && (
        <div className="banner" role="alert">
          <span>{error}</span>
          <button type="button" className="link" onClick={watchlist.clearError}>
            Dismiss
          </button>
        </div>
      )}

      <section className="summary">
        <Progress watched={entries.size} total={titles.length} />
        <NextUp
          title={nextUp}
          order={order}
          busy={nextUp ? watchlist.pending.has(nextUp.id) : false}
          onWatched={(id) => void watchlist.setWatched(id, true)}
        />
      </section>

      <section className="controls" aria-label="List options">
        <div className="segmented" role="group" aria-label="Order">
          <button
            type="button"
            aria-pressed={order === 'release'}
            onClick={() => setOrder('release')}
          >
            Release order
          </button>
          <button
            type="button"
            aria-pressed={order === 'timeline'}
            onClick={() => setOrder('timeline')}
          >
            Timeline order
          </button>
        </div>

        <label className="inline">
          Show
          <select value={kind} onChange={(e) => setKind(e.target.value as KindFilter)}>
            <option value="all">Everything</option>
            <option value="movie">Movies</option>
            <option value="series">Series</option>
            <option value="special">Specials</option>
          </select>
        </label>

        <label className="inline">
          <input
            type="checkbox"
            checked={hideWatched}
            onChange={(e) => setHideWatched(e.target.checked)}
          />
          Hide watched
        </label>
      </section>

      {order === 'timeline' && (
        <p className="muted small">
          Timeline order is approximate: it follows the in-universe story, not release dates.
        </p>
      )}

      {visible.length === 0 ? (
        <p className="muted">Is filter mein kuch nahi bacha. 🎉</p>
      ) : (
        <ol className="titles">
          {visible.map((title) => (
            <TitleRow
              key={title.id}
              title={title}
              entry={entries.get(title.id)}
              busy={watchlist.pending.has(title.id)}
              onWatched={(watched) => void watchlist.setWatched(title.id, watched)}
              onRating={(rating) => void watchlist.setRating(title.id, rating)}
            />
          ))}
        </ol>
      )}
    </div>
  )
}

function Progress({ watched, total }: { watched: number; total: number }) {
  const percent = total === 0 ? 0 : Math.round((watched / total) * 100)
  return (
    <div className="card progress">
      <div className="progress-head">
        <span className="big">{percent}%</span>
        <span className="muted">
          {watched} / {total} watched
        </span>
      </div>
      <div
        className="bar"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={watched}
        aria-label="MCU watched"
      >
        <div className="fill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

function NextUp({
  title,
  order,
  busy,
  onWatched,
}: {
  title: Title | undefined
  order: Order
  busy: boolean
  onWatched: (id: number) => void
}) {
  if (!title) {
    return (
      <div className="card next-up">
        <span className="eyebrow">Next up</span>
        <strong>Sab dekh liya! Poora MCU complete. 🏆</strong>
      </div>
    )
  }
  return (
    <div className="card next-up with-poster">
      <Poster path={title.tmdb_poster_path} name={title.name} size="large" />
      <div className="next-up-text">
        <span className="eyebrow">
          Next up · {order === 'timeline' ? 'timeline' : 'release'} order
        </span>
        <strong>{title.name}</strong>
        <span className="muted small">{describe(title)}</span>
        <button type="button" disabled={busy} onClick={() => onWatched(title.id)}>
          Mark watched
        </button>
      </div>
    </div>
  )
}

function TitleRow({
  title,
  entry,
  busy,
  onWatched,
  onRating,
}: {
  title: Title
  entry: Entry | undefined
  busy: boolean
  onWatched: (watched: boolean) => void
  onRating: (rating: number | null) => void
}) {
  const watched = entry !== undefined
  const checkboxId = `watched-${title.id}`
  return (
    <li className={watched ? 'title watched' : 'title'}>
      <input
        id={checkboxId}
        type="checkbox"
        checked={watched}
        disabled={busy}
        onChange={(e) => onWatched(e.target.checked)}
      />
      <Poster path={title.tmdb_poster_path} name={title.name} size="small" />
      <label htmlFor={checkboxId} className="title-text">
        <span className="title-name">{title.name}</span>
        <span className="muted small">{describe(title)}</span>
      </label>
      {watched && (
        <select
          className="rating"
          aria-label={`Rating for ${title.name}`}
          value={entry.rating ?? ''}
          disabled={busy}
          onChange={(e) => onRating(e.target.value === '' ? null : Number(e.target.value))}
        >
          <option value="">Rate</option>
          {Array.from({ length: 10 }, (_, i) => 10 - i).map((n) => (
            <option key={n} value={n}>
              {n} / 10
            </option>
          ))}
        </select>
      )}
    </li>
  )
}

function describe(title: Title) {
  const parts = [
    title.release_date.slice(0, 4),
    `Phase ${title.mcu_phase}`,
    KIND_LABEL[title.kind] ?? title.kind,
  ]
  if (title.runtime_minutes) {
    const h = Math.floor(title.runtime_minutes / 60)
    const m = title.runtime_minutes % 60
    parts.push(h ? `${h}h ${m}m` : `${m}m`)
  }
  return parts.join(' · ')
}
