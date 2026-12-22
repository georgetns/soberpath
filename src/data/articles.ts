// Articolele de pe site — sursa unică: modalul din aplicație + sitemap.
export interface ArticleMeta {
  slug: string
  title: string
  intro: string
}

export const ARTICLES: ArticleMeta[] = [
  {
    slug: 'opreste-bautul',
    title: 'Cum să te lași de alcool — principii din AA și sfaturi practice',
    intro: 'Cel mai complet ghid: 12 principii din programul AA aplicate în viața reală — „doar pentru astăzi”, mediul, pofta, inventarul, recăderea și un plan zilnic simplu.',
  },
  {
    slug: 'pofta-de-alcool',
    title: 'Ce fac când mi-e poftă de alcool — 7 metode care funcționează',
    intro: 'Pofta durează de obicei 15–30 de minute. 7 metode testate în timp: amintește-ți consecințele, roagă-te, acceptă că trece, schimbă-ți gândul, sună pe cineva, mergi la o întâlnire.',
  },
  {
    slug: 'alcoolici-anonimi-romania',
    title: 'Alcoolici Anonimi în România — cum funcționează întâlnirile',
    intro: 'Cum arată o întâlnire AA, ce e deschis și ce e închis, online vs. fizic — și cum găsești una lângă tine.',
  },
]

export const articleUrl = (slug: string): string => `/articole/${slug}`
