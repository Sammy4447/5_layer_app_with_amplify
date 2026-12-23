import { useState } from 'react'

const TMDB_IMAGES = 'https://image.tmdb.org/t/p'

const SIZES = {
  // CSS width -> TMDB widths for 1x and 2x screens
  small: { width: 46, src: 'w92', src2x: 'w185' },
  large: { width: 92, src: 'w185', src2x: 'w342' },
} as const

/** A TMDB poster, or a lettered placeholder while none is stored or it fails to load. */
export function Poster({
  path,
  name,
  size,
}: {
  path: string | null
  name: string
  size: keyof typeof SIZES
}) {
  const [failed, setFailed] = useState(false)
  const { width, src, src2x } = SIZES[size]
  const height = Math.round(width * 1.5)

  if (!path || failed) {
    return (
      <div className={`poster ${size} placeholder`} style={{ width, height }} aria-hidden="true">
        {name.charAt(0)}
      </div>
    )
  }
  return (
    <img
      className={`poster ${size}`}
      src={`${TMDB_IMAGES}/${src}${path}`}
      srcSet={`${TMDB_IMAGES}/${src}${path} 1x, ${TMDB_IMAGES}/${src2x}${path} 2x`}
      width={width}
      height={height}
      alt="" // the title is written next to it
      loading="lazy"
      onError={() => setFailed(true)}
    />
  )
}
