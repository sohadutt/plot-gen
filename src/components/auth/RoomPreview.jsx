import { useState } from 'react'
import { Box, Scan } from 'lucide-react'

function Dimension({ x, y, angle, length, label }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path stroke="currentColor" fill="none" strokeWidth="1.6"
        d={`M0 -14v28 M${length} -14v28 M0 0H${length / 2 - 46} M${length / 2 + 46} 0H${length}`} />
      <text x={length / 2} y="6" textAnchor="middle" fontSize="18" fontWeight="600" fill="currentColor">{label}</text>
    </g>
  )
}

function Plan() {
  return (
    <g fill="#f7fbff" stroke="#4175c7" strokeWidth="3" strokeLinejoin="round">
      <rect x="94" y="130" width="552" height="437" strokeWidth="14" />
      <path d="M94 210v277" stroke="white" strokeWidth="10" />
      <path d="M94 210v277m-7-92h14m-14-92h14" />
      <rect x="187" y="264" width="366" height="252" rx="6" fill="#e8f2ff" strokeDasharray="6 6" />
      <rect x="205" y="162" width="330" height="122" rx="16" fill="#90bdff" />
      <path d="M234 284v-85h272v85m-136-85v85" fill="#bddaff" />
      <rect x="112" y="310" width="55" height="225" rx="6" fill="#ffe2b8" />
      <circle cx="370" cy="390" r="74" fill="#ffe2b8" />
      <circle cx="583" cy="201" r="37" />
      {[[149, 205], [582, 505]].map(([x,y]) => (
        <g key={x} transform={`translate(${x} ${y})`} fill="#bbe8ce">
          {[0, 60, 120].map(angle => <ellipse key={angle} rx="16" ry="44" transform={`rotate(${angle})`} />)}
        </g>
      ))}
    </g>
  )
}

export function RoomPreview() {
  const [is3D, setIs3D] = useState(true)
  return (
    <div className="room-preview">
      <svg viewBox="0 0 740 740" role="img" aria-label={`Living room in ${is3D ? '3D' : '2D'}`}>
        {is3D ? (
          <>
            <image href="/living-room.webp" width="740" height="740" />
            <Dimension x={43} y={503} angle={30} length={392} label="4.80 m" />
            <Dimension x={429} y={698} angle={-30} length={310} label="3.80 m" />
          </>
        ) : (
          <>
            <Plan />
            <Dimension x={94} y={615} angle={0} length={552} label="4.80 m" />
            <Dimension x={696} y={567} angle={-90} length={437} label="3.80 m" />
          </>
        )}
      </svg>
      <div className="glass flex gap-1 rounded-full p-1.5" role="group" aria-label="Room preview">
        <button aria-pressed={!is3D} onClick={() => setIs3D(false)}><Scan />2D</button>
        <button aria-pressed={is3D} onClick={() => setIs3D(true)}><Box />3D</button>
      </div>
    </div>
  )
}
