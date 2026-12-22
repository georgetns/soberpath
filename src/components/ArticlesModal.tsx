import { useState } from 'react'
import { useI18n } from '../i18n'
import { ARTICLES, articleUrl, type ArticleMeta } from '../data/articles'

/** List of articles — opened from the 📰 header button and from Profile. */
export default function ArticlesModal({ onClose }: { onClose: () => void }) {
  const { lang } = useI18n()
  const [copied, setCopied] = useState<string | null>(null)

  const share = async (a: ArticleMeta) => {
    const url = location.origin + articleUrl(a.slug)
    const data = { title: a.title, text: 'Sober Path — Drumul Abstinenței 🌙', url }
    try {
      if (navigator.share) {
        await navigator.share(data)
      } else {
        await navigator.clipboard.writeText(url)
        setCopied(a.slug)
        window.setTimeout(() => setCopied(null), 2200)
      }
    } catch {
      /* user cancelled — fine */
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal preamble-modal articles-modal" onClick={(e) => e.stopPropagation()}>
        <div className="row-between">
          <h3>📰 {lang === 'ro' ? 'Articole și ghiduri' : 'Articles & guides'}</h3>
          <button className="link" onClick={onClose}>
            ✕
          </button>
        </div>
        <p className="dim small">{lang === 'ro' ? 'Ghiduri scrise pentru drumul tău — fiecare poate fi trimisă și altora.' : 'Guides written for your path — each one is shareable.'}</p>
        <div className="journal-list">
          {ARTICLES.map((a) => (
            <div key={a.slug} className="card article-card-wrap">
              <a className="article-card" href={articleUrl(a.slug)} target="_blank" rel="noreferrer">
                <div className="article-title">{a.title}</div>
                <p className="dim small">{a.intro}</p>
                <span className="link small">{lang === 'ro' ? 'Deschide' : 'Open'} ↗</span>
              </a>
              <div className="article-actions">
                <button
                  className="link small"
                  onClick={() => void share(a)}
                >
                  {copied === a.slug ? '✅ Link copiat' : `📤 ${lang === 'ro' ? 'Trimite' : 'Share'}`}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
