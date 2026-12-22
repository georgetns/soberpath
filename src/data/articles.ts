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
    slug: 'inventarul-de-seara',
    title: 'Inventarul de seară — ce este și cum se face',
    intro: 'Patru întrebări, cinci minute seara. Metoda din Pasul 10, adaptată pentru viața de zi cu zi.',
  },
  {
    slug: '90-de-zile-sobru',
    title: '90 de zile sobru — ce se schimbă în corp și minte',
    intro: 'Ce se întâmplă cu somnul, energia și capul tău în primele 90 de zile — și de ce al treilea lună e diferit.',
  },
  {
    slug: 'pofta-de-alcool',
    title: 'Ce fac când mi-e poftă de alcool — 7 metode care funcționează',
    intro: 'Pofta durează de obicei 20–30 de minute. Șapte metode simple ca să o treci — inclusiv respirația 4-7-8.',
  },
  {
    slug: 'alcoolici-anonimi-romania',
    title: 'Alcoolici Anonimi în România — cum funcționează întâlnirile',
    intro: 'Cum arată o întâlnire AA, ce e deschis și ce e închis, online vs. fizic — și cum găsești una lângă tine.',
  },
]

export const articleUrl = (slug: string): string => `/articole/${slug}.html`
