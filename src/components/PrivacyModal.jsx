import { useEffect } from 'react'

// Keep this in step with what the site really does. If you change what's stored,
// add a third-party service, or start deleting things on a schedule, update the
// text and the date below.
const LAST_UPDATED = 'December 24, 2026'

export default function PrivacyModal({ onClose }) {
  // Close on Escape
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="overlay" onClick={onClose}>
      <div
        className="card modal-card privacy-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="privacy-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="close-button" onClick={onClose} aria-label="Close" autoFocus>×</button>
        <div className="privacy-text">
          <h2 id="privacy-title">Privacy Policy</h2>
          <p className="fine-print">Last updated: {LAST_UPDATED}</p>

          <p>
            Christmas Communitree is a personal project by Madilyn Tavares. There are no accounts or ads, and I don't
            sell your information. Here is what the site collects and why.
          </p>

          <h3>When you submit an ornament</h3>
          <p>I store:</p>
          <ul>
            <li>your drawing and the ornament color you chose</li>
            <li>the date and time you submitted it</li>
            <li>
              a scrambled code (a salted hash) made from your IP address, used to limit how many ornaments can be sent
              in a short time and prevent abuse. I don't save the IP address itself in the ornament database.
            </li>
          </ul>
          <p>
            I review each ornament before it can appear on the site. Approved drawings and their colors are public, and
            anyone can view or copy them. The time and the code are never shown publicly.
          </p>
          <p>
            <strong>Please don't draw personal information</strong>, such as full names, phone numbers, or addresses.
          </p>

          <h3>How long ornaments are kept</h3>
          <p>
            Approved ornaments stay up indefinitely, though I may remove any of them at any time, for example to free up
            space. Ornaments I don't approve are deleted. The time and the code are kept for as long as the ornament is.
          </p>
          <p>
            Because there are no accounts, I can't verify who drew an ornament, so I generally can't edit or remove one
            on request. Please only submit a drawing you're happy to leave up.
          </p>
          <p>
            If an ornament contains personal information or something harmful, let me know and I'll review it.
          </p>

          <h3>Analytics</h3>
          <p>
            I use Vercel Web Analytics to see how many people visit. It records things like the page visited, the site
            that linked you here, your approximate location (country, region, and city), and your browser, operating
            system, and device type. It doesn't use third-party cookies. It recognizes visits using a code created from
            your browser's request, and Vercel says visitor sessions are discarded after 24 hours. See{' '}
            <a href="https://vercel.com/docs/analytics/privacy-policy">Vercel's analytics privacy details</a>.
          </p>

          <h3>Saved on your device</h3>
          <p>
            If you turn the snow on or off, your browser remembers that choice in its local storage. It isn't sent to me,
            and you can remove it by clearing this site's data in your browser.
          </p>

          <h3>Services this site relies on</h3>
          <p>
            These companies receive your IP address and basic browser details when your browser connects to them, and may
            keep their own logs. They may process data outside your country.
          </p>
          <ul>
            <li>
              <a href="https://vercel.com/legal/privacy-policy">Vercel</a> hosts the site and provides analytics
            </li>
            <li>
              <a href="https://supabase.com/privacy">Supabase</a> stores the ornaments
            </li>
            <li>
              <a href="https://policies.google.com/privacy">Google Fonts</a> provides the fonts
            </li>
          </ul>

          <h3>Questions and changes</h3>
          <p>
            Depending on where you live, you may have legal rights over your personal information. For questions or
            concerns, contact me through <a href="https://maddietavares.dev">maddietavares.dev</a>. If this policy
            changes, I'll update it here along with the date at the top.
          </p>
        </div>
        {/* The × has scrolled out of view by the time you reach the end */}
        <button className="primary" onClick={onClose}>Close</button>
      </div>
    </div>
  )
}
