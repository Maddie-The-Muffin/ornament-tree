// Vercel serverless function: POST /api/submit
// Any file in /api becomes an endpoint when deployed on Vercel.
// Note: `npm run dev` (Vite) does NOT run this. Use `vercel dev` to test it locally.

import { createClient } from '@supabase/supabase-js'
import { createHash } from 'node:crypto'

const MAX_IMAGE_LENGTH = 100_000 // ~75 KB of PNG; a 128x128 drawing is usually far smaller
const IMAGE_SIZE = 128 // must match CANVAS_SIZE in OrnamentEditor.jsx
const DATA_URL_PREFIX = 'data:image/png;base64,'
// Every PNG file starts with these 8 bytes, followed by the length (13) and name of its header chunk.
const PNG_START = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex')
const RATE_LIMIT_COUNT = 20 // submissions allowed...
const RATE_LIMIT_WINDOW_MINUTES = 10 // ...per this many minutes, per IP

// These come from Vercel's Environment Variables (or .env.local with `vercel dev`).
// SUPABASE_SERVICE_ROLE_KEY bypasses Row Level Security. Keep it server-side only.
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
)

// A PNG is an 8-byte signature followed by chunks: length (4 bytes), name (4), data, checksum (4).
// An "acTL" chunk makes it animated, which could hide a second picture from moderation.
// Walk the chunks instead of searching for the text, which could appear in pixel data by chance.
function isStillPng(bytes) {
  let offset = 8
  while (offset + 12 <= bytes.length) {
    const name = bytes.toString('latin1', offset + 4, offset + 8)
    if (name === 'acTL') return false
    offset += 12 + bytes.readUInt32BE(offset)
    if (name === 'IEND') return offset === bytes.length // nothing may follow the last chunk
  }
  return false // cut short or malformed
}

// The data URL prefix is only a label the sender chose, so look at the bytes themselves.
function isValidDrawing(image) {
  if (typeof image !== 'string' || image.length > MAX_IMAGE_LENGTH) return false
  if (!image.startsWith(DATA_URL_PREFIX)) return false

  // Buffer.from silently skips characters that aren't base64, so check for them first.
  const base64 = image.slice(DATA_URL_PREFIX.length)
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) return false

  // Width and height are the two 4-byte numbers right after PNG_START.
  const bytes = Buffer.from(base64, 'base64')
  return (
    bytes.length >= 24 &&
    bytes.subarray(0, 16).equals(PNG_START) &&
    bytes.readUInt32BE(16) === IMAGE_SIZE &&
    bytes.readUInt32BE(20) === IMAGE_SIZE &&
    isStillPng(bytes)
  )
}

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
  if (!isValidDrawing(image)) {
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
