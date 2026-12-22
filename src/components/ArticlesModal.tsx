import { useI18n } from '../i18n'
import { ARTICLES, articleUrl } from '../data/articles'

/** List of articles — opened from the 📰 header button and from Profile. */
export default function ArticlesModal({ onClose }: { onClose: () => void }) {
  const { lang } = useI18n()

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal preamble-modal articles-modal" onClick={(e) => e.stopPropagation()}>
        <div className="row-between">
          <h3>📰 {lang === 'ro' ? 'Articole și ghiduri' : 'Articles & guides'}</h3>
          <button className="link" onClick={onClose}>
            ✕
          </button>
        </div>
        <p className="dim small">{lang === 'ro' ? 'Ghiduri scrise pentru drumul tău — fiecare deschidere poate fi trimisă și altora.' : 'Guides written for your path — each one is shareable.'}</p>
        <div className="journal-list">
          {ARTICLES.map((a) => (
            <a
              key={a.slug}
              className="card article-card"
              href={articleUrl(a.slug)}
              target="_blank"
              rel="noreferrer"
            >
              <div className="article-title">{a.title}</div>
              <p className="dim small">{a.intro}</p>
              <span className="link small">{lang === 'ro' ? 'Deschide' : 'Open'} ↗</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
