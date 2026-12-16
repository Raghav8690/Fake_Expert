const shapes = {
  boost: <path d="M3 5l7 7-7 7m10-14 7 7-7 7" strokeWidth="3.5"/>,
  back: <path d="m14 5-7 7 7 7M7 12h14"/>,
  help: <><circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4 3c-.8.2-1 .7-1 1.6M12 17h.01"/></>,
  sound: <><path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="M16 8q4 4 0 8M19 5q7 7 0 14"/></>,
  mute: <><path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="m16 9 6 6m-6 0 6-6"/></>,
  time: <><circle cx="12" cy="13" r="8.5"/><path d="M10 2h4M12 5V2M12 13l3-4M18 7l2-2"/></>,
  speed: <><path d="M3 18a10 10 0 1 1 18 0zM12 15l5-6"/><circle cx="12" cy="15" r="1"/></>,
  diamond: <g stroke="#88ffe1" strokeWidth="1.2"><path fill="#37cfa8" d="M2 9 6 4H18L22 9 12 21Z"/><path d="M7 9 12 4 17 9 12 21Z" fill="#acfff0"/><path d="M2 9H22"/></g>,
  ghost: <g strokeWidth="1.2">
    <path d="M2 21V11a10 10 0 0 1 20 0v10l-5-2-5 3-5-3z" fill="#be9aff" stroke="#f0ddff"/>
    <circle cx="8" cy="10" r="3.6" fill="white" stroke="#21162d"/>
    <circle cx="9" cy="11" r="2" fill="#21162d" stroke="none"/>
    <path d="m14 8 4 4m0-4-4 4" stroke="#21162d" strokeWidth="2.2"/>
    <path d="M7 15q6 2 11-1-4 8-11 1" fill="#21162d" stroke="none"/>
    <path d="M12 17q1-1 3 0v2a1.5 1.5 0 0 1-3 0z" stroke="none" fill="#ff5c85"/>
  </g>,
  next: <><path d="M20 10a8.5 8.5 0 1 0-1 6M16 10h5V5M12 8v4l-3 3"/></>,
  edit: <path d="m4 16 12-12q4-3 5 2L9 19l-6 2zM14 6l5 5"/>,
  trophy: <path d="M7 3h10v5q0 8-5 8t-5-8zM7 6H3q0 7 6 7M17 6h4q0 7-6 7M12 16v5M8 21h8"/>,
  play: <path d="M6 4v16l14-8Z" fill="currentColor" strokeWidth="3"/>,
  dots: <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="4.5"/>,
  portal: <path d="M21 12a9 9 0 1 0-9 9 6.5 6.5 0 1 0-6.5-6.5 4 4 0 1 0 4-4"/>,
  vanish: <><path d="M2 12q10-13 20 0Q12 25 2 12Zm2-9 16 18"/><circle cx="12" cy="12" r="2.7"/></>,
  rush: <path d="M14 2 4 14h7l-1 8 10-13h-7Z" fill="currentColor"/>,
  block: <g strokeWidth="1.5" stroke="#ffbb86"><rect x="2" y="3" width="20" height="19" rx="5" fill="#ff665f"/>
    <path fill="#ffdb9b" d="M4 6 3 1 8 4m12 2 1-5-5 3"/>
    <path stroke="#40153c" strokeWidth="2.5" d="m6 9 4 2m8-2-4 2M8 16q4-3 8 0"/>
  </g>,
  shuffle: <path d="M3 6h2c6 0 8 12 14 12h2m-3-3 3 3-3 3M3 18c3 0 4 0 6-3m6-7q2-2 6-2m-3-3 3 3-3 3"/>,
}

export function Icon({name}:{name:keyof typeof shapes}) {
  return <svg className={'icon '+name} width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shapes[name]}</svg>
}
