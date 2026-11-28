'use client'
import { useState } from 'react'

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

const columns = [
  { key: 'name', label: 'Card' },
  { key: 'printing', label: 'Printing' },
  { key: 'usd', label: 'Price' },
]

// The cards in `sort`'s order. Text runs A to Z and prices dearest first, as someone asking for
// either wants them; `flip` turns that round. A card with no price is last whichever way.
function sorted(cards, sort) {
  if (!sort) return cards
  return [...cards].sort((a, b) => {
    if (sort.key === 'usd' && (a.usd == null || b.usd == null)) return (a.usd == null) - (b.usd == null)
    const order = sort.key === 'usd' ? b.usd - a.usd : a[sort.key].localeCompare(b[sort.key], 'en', { numeric: true })
    return sort.flip ? -order : order
  })
}

// The binder's cards as a table. They arrive newest first; a heading sorts by its column, and a second press reverses it.
export default function Cards({ cards }) {
  const [sort, setSort] = useState(null)  // { key, flip }, or null for the order they arrived in
  return (
    <table className="cards">
      <thead>
        <tr>
          {columns.map(({ key, label }) => {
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
                  <small>{card.printing}</small>
                </span>
              </div>
            </td>
            <td className="printing">{card.printing}</td>
            <td className="usd">{card.usd == null ? '—' : dollars.format(card.usd)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
