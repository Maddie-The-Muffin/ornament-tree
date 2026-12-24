import { createClient } from '@supabase/supabase-js'

export const SLOT_COUNT = 10

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Without env vars we run in "demo mode": no database, fake submits.
// That lets you work on the UI before Supabase is set up.
export const isDemoMode = !url || !anonKey
const supabase = isDemoMode ? null : createClient(url, anonKey)

const PLAIN_COLORS = ['#c0392b', '#d4a017', '#2e86c1', '#8e44ad', '#16a085', '#e67e22']

// A plain bauble with no drawing, used to fill slots when there aren't enough ornaments yet.
function plainOrnament(i) {
  return { id: `plain-${i}`, color: PLAIN_COLORS[i % PLAIN_COLORS.length], image: null }
}

/** Returns exactly SLOT_COUNT ornaments: random approved ones, topped up with plain ones. */
export async function fetchRandomOrnaments() {
  let ornaments = []
  let success = false;

  if (!isDemoMode) {
    // Calls the random_ornaments() Postgres function from supabase/schema.sql
    const { data, error } = await supabase.rpc('random_ornaments', { n: SLOT_COUNT })
    if (error) console.error('Failed to load ornaments:', error)
    else {
      ornaments = data; 
      success = true;
    }
  }

  while (ornaments.length < SLOT_COUNT) ornaments.push(plainOrnament(ornaments.length))
  return { ornaments, success }
}

/** Sends a new ornament to /api/submit. Throws an Error with a friendly message on failure. */
export async function submitOrnament({ color, image }) {
  if (isDemoMode) {
    console.info('[demo mode] Pretending to submit ornament', { color, bytes: image.length })
    return
  }

  let res
  try {
    res = await fetch('/api/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ color, image }),
    })
  } catch {
    // fetch only throws when no response arrives at all (offline, dropped connection).
    // HTTP errors like 429 or 500 don't throw; they're handled below.
    throw new Error("Couldn't reach the server. Check your connection and try again.")
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || 'Could not submit your ornament. Please try again.')
  }
}
