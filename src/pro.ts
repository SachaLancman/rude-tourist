import type { Phrase } from './phrases'

// Free tier: every survival phrase plus these insults, in all languages.
// Everything else (other insults, Taxi, Restaurant, Nightlife, future packs) is Pro.
const FREE_INSULTS = new Set(['idiot', 'shut-up', 'get-lost', 'grandma', 'goldfish', 'lake'])

export function isFree(p: Phrase) {
  return p.cat === 'basic' || FREE_INSULTS.has(p.id)
}

// No purchases exist yet (payments come with the store apps or a Stripe backend),
// so only the developer is Pro. Replace with the real entitlement check when payments land.
//
// Developer unlock: open the app once with ?pro=<code> and this browser stays Pro;
// ?pro=off turns it back off. Only the code's FNV-1a hash ships, not the code itself.
// This is obscurity, not security: anyone can edit their own localStorage. Fine while
// there is nothing to pay for; real purchases need a server-side check.
const DEV_KEY = 'rude-tourist/dev-pro'
const DEV_HASH = 0x5e60e428

function fnv1a(s: string) {
  let h = 0x811c9dc5
  for (const c of s) {
    h ^= c.charCodeAt(0)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h
}

function devPro(): boolean {
  try {
    const url = new URL(location.href)
    const code = url.searchParams.get('pro')
    if (code !== null) {
      if (code === 'off') localStorage.removeItem(DEV_KEY)
      else if (fnv1a(code) === DEV_HASH) localStorage.setItem(DEV_KEY, '1')
      // Keep the code out of the address bar, history and shared links.
      url.searchParams.delete('pro')
      history.replaceState(history.state, '', url)
    }
    return localStorage.getItem(DEV_KEY) === '1'
  } catch {
    return false // storage blocked: stay free
  }
}

export const IS_PRO = devPro()

export function isLocked(p: Phrase) {
  return !IS_PRO && !isFree(p)
}

export type Plan = 'trip' | 'year' | 'life'

// Once per app open, a returning user sees the paywall (tip: paywall on every open).
const SESSION_KEY = 'rude-tourist/paywall-seen'

export function paywallSeenThisOpen(): boolean {
  try {
    return sessionStorage.getItem(SESSION_KEY) === '1'
  } catch {
    return true // storage blocked: don't nag on every render
  }
}

export function markPaywallSeen() {
  try {
    sessionStorage.setItem(SESSION_KEY, '1')
  } catch {
    // Storage blocked: nothing to remember.
  }
}
