import { useSyncExternalStore } from 'react'
import { adminToken } from './api'

const listeners = new Set<() => void>()

export function setAdmin(token: string | null) {
  if (token) adminToken.set(token)
  else adminToken.clear()
  listeners.forEach((notify) => notify())
}

function subscribe(notify: () => void) {
  listeners.add(notify)
  return () => listeners.delete(notify)
}

// True when an admin token is saved on this device; the backend still checks it on every write.
export function useAdmin(): boolean {
  return useSyncExternalStore(subscribe, () => adminToken.get() !== null)
}
