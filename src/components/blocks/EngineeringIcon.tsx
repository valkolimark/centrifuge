// Two stroke colors keep the moving parts legible on both light and dark cards.
const symbols = {
  bowl: [
    'M12 8h21c6 0 10 7 10 16s-4 16-10 16H12C3 40 3 8 12 8ZM12 8c10 0 10 32 0 32M10 24h3M30 8c9 0 9 32 0 32',
    'M12 14c5 0 5 20 0 20s-5-20 0-20ZM21 13h8M22 17h8M22 34h8M27 8c9 0 9 32 0 32',
  ],
  scroll: [
    'M3 22h6v4H3zM39 22h6v4h-6zM9 22v-3l27-2 3 5v4l-3 5-27-2v-3',
    'M8 31C5 26 10 11 14 14s-1 19 3 21 2-22 9-23-2 25 4 25 3-29 9-26c3 2 3 7 3 9',
  ],
  gear: [
    'M20 4h8l1 6 4 2 5-3 5 7-4 4v7l4 4-5 7-5-3-5 2-1 6h-7l-1-6-5-2-5 3-5-7 4-4v-7l-4-4 5-7 5 3 5-2zM24 19a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z',
    'M24 13a11 11 0 1 1 0 22 11 11 0 0 1 0-22ZM24 16v3',
  ],
  bearing: [
    'M24 4a20 20 0 1 1 0 40 20 20 0 1 1 0-40ZM24 14a10 10 0 1 1 0 20 10 10 0 1 1 0-20ZM24 17a7 7 0 1 1 0 14 7 7 0 1 1 0-14Z',
    'M24 7a2.5 2.5 0 1 1 0 5 2.5 2.5 0 1 1 0-5ZM24 36a2.5 2.5 0 1 1 0 5 2.5 2.5 0 1 1 0-5ZM7 24a2.5 2.5 0 1 1 5 0 2.5 2.5 0 1 1-5 0ZM36 24a2.5 2.5 0 1 1 5 0 2.5 2.5 0 1 1-5 0ZM12 14l2-2m20 0 2 2m0 20-2 2m-20 0-2-2',
  ],
  balance: [
    'M3 37h42v4H3ZM9 37V25H6v-6h7v6h-2v12m25 0V25h-2v-6h7v6h-3v12M13 21h5v3h-5m21-3h-5v3h5M18 15h11v15H18ZM21 15v15',
    'M4 11h8l3-4 4 5 4-9 4 8h7m2 0h2m2 0h3M6 29h7m21 0h7',
  ],
  inspect: [
    'M20 5a15 15 0 1 1 0 30 15 15 0 1 1 0-30ZM29 32l11 11 4-4-11-11M10 20a10 10 0 0 1 10-10',
    'M12 24h4l3-7 4 10 3-7h4M34 37l4-4',
  ],
  quote: [
    'M10 6h8v-2h12v2h8v37H10ZM17 6v5h14V6M22 19h10m-10 7h10m-10 7h7',
    'm14 18 2 2 3-4m-5 9 2 2 3-4m-5 9 2 2 3-4M21 7h6',
  ],
  tool: [
    'M32 5a11 11 0 0 0-11 14L6 34a5 5 0 0 0 7 7l15-15a11 11 0 0 0 14-14l-8 8-6-2-2-6 7-7Z',
    'm6 8 3-3 5 3 8 8-4 4-8-8ZM10 36l1 1m13-5 4-4 12 12-4 4ZM28 36l4-4',
  ],
  test: [
    'M4 7h40v28H4ZM17 42h14M21 35v7m6-7v7M8 12h4m-4 18h4m24 0h4',
    'M8 22h7l3-6 4 12 4-16 4 13 3-6 2 3h5',
  ],
  return: [
    'm5 13 19-9 19 9v22l-19 9-19-9Zm0 0 19 9 19-9M24 22v22M9 31l7 3m-7-7 4 2',
    'm13 9 19 9v8l4-2v-8L17 7M28 37l11-5',
  ],
  plant: [
    'M4 41V20l11-6v7l11-7v7l9-5 1-11h4l2 36H4ZM10 41v-8h9v8',
    'M10 26h3m5 0h3m5 0h3m5 0h3M26 33h3m5 0h3M36 10h4',
  ],
  pin: [
    'M14 32l-7 3v6h34v-6l-7-3M24 36C21 32 11 22 11 15a13 13 0 1 1 26 0c0 7-10 17-13 21Z',
    'M24 9a6 6 0 1 1 0 12 6 6 0 1 1 0-12ZM19 40h10',
  ],
  guide: [
    'M4 9q10-4 20 2 10-6 20-2v30q-10-4-20 2-10-6-20-2ZM24 11v30',
    'M10 16h5l4 1m-9 5h5l4 1m-9 5h5l4 1m10-12 4-1h5m-9 7 4-1h5m-9 7 4-1h5',
  ],
  basket: [
    'M8 11a16 6 0 1 0 32 0 16 6 0 1 0-32 0Zm0 0v26a16 6 0 0 0 32 0V11M8 32a16 6 0 0 0 32 0M12 11a12 3 0 1 0 24 0 12 3 0 1 0-24 0',
    'M13 20v1m5 0v1m6 0v1m6-2v1m5-2v1m-22 4v1m5 0v1m6 0v1m6-2v1m5-2v1m-22 4v1m5 0v1m6 0v1m6-2v1m5-2v1',
  ],
  stack: [
    'M18 8h12l11 11v13L30 41H18L7 32V19ZM21 8V3h6v5M7 19h34M7 32h34',
    'm12 29 12-6 12 6m-24-4 12-6 12 6m-20 6 8-4 8 4M21 36h6',
  ],
  call: [
    'M8 5h7l5 11-5 5c3 6 6 9 12 12l5-5 11 5v7a4 4 0 0 1-4 4C22 42 6 26 4 9a4 4 0 0 1 4-4Z',
    'M27 4a17 17 0 0 1 17 17M27 10a11 11 0 0 1 11 11m-11-5a5 5 0 0 1 5 5',
  ],
}
export type Mark = keyof typeof symbols
export function EngineeringIcon({ name, size = 42 }: { name: Mark; size?: number }) {
  const [outline, accent] = symbols[name]
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      strokeWidth="1.75"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      aria-hidden="true"
    >
      <path d={outline} />
      <path stroke="var(--cw-detail, #008abc)" d={accent} />
    </svg>
  )
}
export function capabilityIcon(text: string): Mark {
  const rules: [RegExp, Mark][] = [
    [/balance|balancing/i, 'balance'],
    [/test|vibrat|monitor/i, 'test'],
    [/diagnos|inspect|analysis|coverage|measurement|tracking/i, 'inspect'],
    [/quote|scope|scheduled|plan/i, 'quote'],
    [/return|ship|deliver/i, 'return'],
    [/call|24\/7|downtime/i, 'call'],
    [/bearing|seal|suspension/i, 'bearing'],
    [/gear|drive|brake|hydraulic|mechanism/i, 'gear'],
    [/scroll|conveyor|flight/i, 'scroll'],
    [/basket|screen|liner/i, 'basket'],
    [/disc|stack|nozzle|separator/i, 'stack'],
    [/bowl|decanter|rotor|shaft|assemblies/i, 'bowl'],
    [/field|on-site/i, 'pin'],
    [/install|shop|housing/i, 'plant'],
  ]
  return rules.find(([pattern]) => pattern.test(text))?.[1] ?? 'tool'
}
