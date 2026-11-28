import { notFound } from 'next/navigation'
import { cache } from 'react'

// A binder its owner shared from the app: its picture, its name and its cards, for anyone with the link.
// The token in the address is the only key. shared_binder (scandile/supabase/shares.sql) answers null
// for one that matches nothing, which is also what an owner switching the link off leaves behind.

// The app's Supabase project and its publishable key, as in public/index.html. SUPABASE_URL is for trying the page against a stand-in.
const supabase = process.env.SUPABASE_URL ?? 'https://pcrwwckdiaucipyygfmb.supabase.co'
const key = 'sb_publishable_fPT3XbFCcm1dTfrvxXk-KA_ibaapVGo'

// cache: the page and its title ask for the same binder, and one request should fetch it once
const shared = cache(async (token) => {
  const response = await fetch(`${supabase}/rest/v1/rpc/shared_binder`, {
    method: 'POST',
    headers: { apikey: key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
    cache: 'no-store',  // a link switched off must stop working at once
  })
  if (!response.ok) throw new Error(`shared_binder answered ${response.status}`)
  return response.json()
})

const count = (cards) => `${cards.length} ${cards.length === 1 ? 'card' : 'cards'}`

export async function generateMetadata({ params }) {
  const binder = await shared((await params).token)
  const robots = { index: false }  // the link is the only way in
  if (!binder) return { title: 'Collecki', robots }
  const about = { title: binder.name, description: `${count(binder.cards)}, shared from Collecki.` }
  return {
    ...about,
    robots,
    openGraph: { ...about, images: [binder.cards[0]?.image ?? 'https://collecki-site.vercel.app/og.png'] },
  }
}

export default async function Page({ params }) {
  const binder = await shared((await params).token)
  if (!binder) notFound()
  // the app stores a cut-out PNG, or a JPEG when nothing could be cut out; base64 PNG always starts "iVBOR"
  const photo = binder.photo && `data:image/${binder.photo.startsWith('iVBOR') ? 'png' : 'jpeg'};base64,${binder.photo}`
  return (
    <div className="wrap">
      <a className="name" href="/">Collecki</a>
      <main>
        <header className="binder">
          {photo && <img src={photo} alt="" />}
          <h1>{binder.name}</h1>
          <p>{count(binder.cards)}</p>
        </header>
        <ul className="cards">
          {binder.cards.map((card, i) => (
            <li key={i}>
              <img src={card.image} alt={`${card.name}, ${card.printing}`} title={`${card.name}, ${card.printing}`} loading="lazy" decoding="async" />
            </li>
          ))}
        </ul>
      </main>
      <footer>
        Scanned with <a href="/">Collecki</a>, the iPhone app that knows your cards on sight. Not affiliated with, endorsed or sponsored by Nintendo, Game Freak or The Pokémon Company.
      </footer>
    </div>
  )
}
