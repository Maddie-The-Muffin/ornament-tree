// Vercel serverless function: POST /api/submit
// Any file in /api becomes an endpoint when deployed on Vercel.
// Note: `npm run dev` (Vite) does NOT run this. Use `vercel dev` to test it locally.

import { createClient } from '@supabase/supabase-js'
import { createHash } from 'node:crypto'

const MAX_IMAGE_LENGTH = 100_000 // ~75 KB of PNG; a 128x128 drawing is usually far smaller
const RATE_LIMIT_COUNT = 5 // submissions allowed...
const RATE_LIMIT_WINDOW_MINUTES = 10 // ...per this many minutes, per IP

// These come from Vercel's Environment Variables (or .env.local with `vercel dev`).
// SUPABASE_SERVICE_ROLE_KEY bypasses Row Level Security. Keep it server-side only.
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
)

function hashIp(ip) {
  // Salting means the stored hash can't be reversed by hashing every possible IP.
  return createHash('sha256')
    .update(`${process.env.IP_HASH_SALT}:${ip}`)
    .digest('hex')
}

function getClientIp(req) {
  // Vercel puts the real client IP first in x-forwarded-for.
  const forwarded = req.headers['x-forwarded-for']
  return (Array.isArray(forwarded) ? forwarded[0] : forwarded || '').split(',')[0].trim() || 'unknown'
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  // --- 1. Validate input. Never trust what the browser sends. ---
  const { color, image } = req.body ?? {}

  if (typeof color !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(color)) {
    return res.status(400).json({ error: 'Invalid ornament color' })
  }
  if (
    typeof image !== 'string' ||
    !image.startsWith('data:image/png;base64,') ||
    image.length > MAX_IMAGE_LENGTH
  ) {
    return res.status(400).json({ error: 'Invalid drawing' })
  }

  // --- 2. Rate limit by hashed IP, using the database as the counter. ---
  // (An in-memory counter wouldn't work: serverless instances come and go.)
  const ipHash = hashIp(getClientIp(req))
  const since = new Date(Date.now() - RATE_LIMIT_WINDOW_MINUTES * 60_000).toISOString()

  const { count, error: countError } = await supabase
    .from('ornaments')
    .select('id', { count: 'exact', head: true })
    .eq('ip_hash', ipHash)
    .gte('created_at', since)

  if (countError) {
    console.error(countError)
    return res.status(500).json({ error: 'Something went wrong' })
  }
  if (count >= RATE_LIMIT_COUNT) {
    return res.status(429).json({ error: 'Too many ornaments! Try again in a few minutes.' })
  }

  // --- 3. Save it. approved defaults to false, so it waits for moderation. ---
  const { error: insertError } = await supabase
    .from('ornaments')
    .insert({ color, image, ip_hash: ipHash })

  if (insertError) {
    console.error(insertError)
    return res.status(500).json({ error: 'Something went wrong' })
  }

  return res.status(201).json({ ok: true })
}
