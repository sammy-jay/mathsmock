// The option shaded on each row of the drawing. -1 is the row still to be answered.
const SHADED = [2, 0, 3, 1, 1, 0, 2, -1, 3, 0, 2, 1];
const [GAP, ROW, RADIUS] = [58, 66, 21];

/** A large answer sheet, part of the way through being shaded. Decoration only. */
export default function SheetArt() {
  return (
    <svg aria-hidden="true" className="sheet-art" preserveAspectRatio="xMaxYMid slice" viewBox="0 0 300 800">
      <g fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="2.5">
        {SHADED.flatMap((_, row) => [0, 1, 2, 3].map((option) => <circle cx={52 + option * GAP} cy={36 + row * ROW} key={`${row}-${option}`} r={RADIUS} />))}
      </g>
      {SHADED.map((option, row) => option >= 0 && <circle cx={52 + option * GAP} cy={36 + row * ROW} fill={row === 6 ? "#ffdc4a" : "#fff"} className="sheet-shade" fillOpacity={row === 6 ? 1 : 0.9} key={row} r={RADIUS + 1} style={{ animationDelay: `${0.25 + row * 0.09}s` }} />)}
    </svg>
  );
}
