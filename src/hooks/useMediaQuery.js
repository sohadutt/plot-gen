import { useMemo, useSyncExternalStore } from 'react'

/** Subscribes to a CSS media query and returns whether it currently matches. */
export function useMediaQuery(query) {
  const store = useMemo(() => {
    if (typeof window === 'undefined') return {}
    const media = window.matchMedia(query)
    return {
      subscribe(listener) {
        media.addEventListener('change', listener)
        return () => media.removeEventListener('change', listener)
      },
      snapshot: () => media.matches
    }
  }, [query])
  return useSyncExternalStore(store.subscribe, store.snapshot, () => false)
}

export function useIsMobile() {
  return useMediaQuery('(max-width: 767px)')
}
