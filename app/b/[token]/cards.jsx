'use client'
import { useState } from 'react'

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

const columns = [
  { key: 'name', label: 'Card' },
  { key: 'printing', label: 'Printing' },
  { key: 'condition', label: 'Condition' },
  { key: 'usd', label: 'Price' },
]

// The conditions the app offers, best first (ScannedCard.conditions in the app).
const conditions = ['Near Mint', 'Lightly Played', 'Moderately Played', 'Heavily Played', 'Damaged']

// Where a card stands in a column that is not sorted as text; null for a card with nothing there.
const rank = {
  usd: (card) => (card.usd == null ? null : -card.usd),
  condition: (card) => (card.condition == null ? null : conditions.indexOf(card.condition)),
}

// The cards in `sort`'s order. Text runs A to Z, conditions best first and prices dearest first, as
// someone asking for each wants them; `flip` turns that round. A card with no price, or no
// condition, is last whichever way.
function sorted(cards, sort) {
  if (!sort) return cards
  const place = rank[sort.key]
  return [...cards].sort((a, b) => {
    if (!place) return (sort.flip ? -1 : 1) * a[sort.key].localeCompare(b[sort.key], 'en', { numeric: true })
    const [x, y] = [place(a), place(b)]
    if (x == null || y == null) return (x == null) - (y == null)
    return sort.flip ? y - x : x - y
  })
}

// The binder's cards as a table. They arrive newest first; a heading sorts by its column, and a second press reverses it.
export default function Cards({ cards }) {
  const [sort, setSort] = useState(null)  // { key, flip }, or null for the order they arrived in
  const graded = cards.some((card) => card.condition)  // conditions are optional: a binder with none has no column for them
  return (
    <table className="cards">
      <thead>
        <tr>
          {columns.filter(({ key }) => graded || key !== 'condition').map(({ key, label }) => {
            const on = sort?.key === key
            const rising = on && (key === 'usd') === sort.flip  // prices start dearest first, so flipped is rising
            return (
              <th key={key} className={key} aria-sort={on ? (rising ? 'ascending' : 'descending') : undefined}>
                <button onClick={() => setSort({ key, flip: on && !sort.flip })}>
                  {label}
                  <span aria-hidden="true">{on ? (rising ? ' ↑' : ' ↓') : ''}</span>
                </button>
              </th>
            )
          })}
        </tr>
      </thead>
      <tbody>
        {sorted(cards, sort).map((card, i) => (
          <tr key={i}>
            <td className="name">
              <div>
                <img src={card.image} alt="" loading="lazy" decoding="async" />
                <span>
                  {card.name}
                  <small>{[card.printing, card.condition].filter(Boolean).join(' · ')}</small>
                </span>
              </div>
            </td>
            <td className="printing">{card.printing}</td>
            {graded && <td className="condition">{card.condition}</td>}
            <td className="usd">{card.usd == null ? '—' : dollars.format(card.usd)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
