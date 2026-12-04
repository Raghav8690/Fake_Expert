export const cast = [
  ['chintu','Detective Chintu','#f6bf65','🕵️','Saboot kam hai, shak full hai.','Short on clues. Long on suspicion.'],
  ['bunty','Overconfident Bunty','#f39b86','😎','Confidence unlimited.','Confidence has no limits.'],
  ['uncle','Chai Uncle','#a6c7a0','☕','Chai strong hai, argument weak hai.','Strong tea. Weak argument.'],
  ['pappu','Professor Pappu','#bca8df','📓','Theory strong hai, practical pending hai.','Theory sorted. Practice pending.'],
  ['aunty','Aunty Intelligence Agency','#f7a7bb','🔭','Mujhe pehle se doubt tha.','I had my doubts all along.'],
  ['golu','Gym Bro Golu','#9ecad9','🏋️','Confidence ka leg day kabhi skip nahi karta.','Never skip confidence day.'],
  ['jatin','Jugaadu Jatin','#e1cb86','🛠️','Logic nahi mila toh jugaad kar lenge.','No logic? I can improvise.'],
  ['billi','Billi Boss','#acc9ba','🐱','Meow. Faisla final.','Meow. My ruling stands.']
] as const
export const randomCharacter = () => cast[Math.floor(Math.random() * cast.length)][0]
export const character = (id: string) => cast.find(c => c[0] === id) ?? cast[0]
export type Expression = 'neutral' | 'suspicious' | 'shocked' | 'happy'

// Inline shapes keep every expression available without a role-dependent fetch.
export function Portrait({id, mood = 'neutral'}: {id: string, mood?: Expression}) {
  const [key,name,color,emoji] = character(id)
  const dark = '#30272f'
  const skin = ['#c5845c','#ae704d','#d19768','#b77e55','#cb8e6a','#a96e50','#c58b64','#e5a256'][cast.findIndex(c=>c[0]===key)]
  const cat = key === 'billi'
  const glasses = key === 'uncle' || key === 'pappu'
  return <span className="portrait" role="img" aria-label={name + ', ' + mood}>
    <span className="emoji-fallback" aria-hidden="true">{emoji}</span>
    <svg viewBox="0 0 140 150" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <g stroke={dark} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <path fill={color} d="M16 145q2-36 33-39l21 5 17-6q31 0 38 40Z"/>
        <path fill="#fff1d7" d="m50 107 20 23 19-24-18-6Z"/>
        <path fill={skin} d="M59 95h22v15q-12 12-22-1Z"/>
        <path fill={skin} d="M29 59q0-35 41-35t42 38l-1 13q12-6 11 5-1 11-14 9-5 24-37 24-31 0-40-24-12 1-13-10-1-9 11-4Z"/>
        {cat ? <g fill={skin}><path d="m30 60-6-43 34 17m25-1 28-16-1 41"/><path fill="#d98789" d="m33 42-3-16 14 10m51 1 10-10-1 15"/></g>
        : <path fill={dark} d={key==='pappu' ? 'M28 65 17 51l14-2-9-18 16 3-2-21 17 8 8-16 13 15 18-9-1 12 20 2-6 11 13 9-10 19-9-17-14-6-7 9-14-10-13 10-14-1Z' : 'M28 65q-6-28 10-40 37-25 65 3 11 11 8 36l-12-14-1-12q-11 14-25 11l5-10q-11 14-37 14l-7 13Z'}/>}
        {key==='aunty' && <g fill={dark}><circle cx="104" cy="27" r="16"/><path fill="#da6f74" d="m91 37 17-8 1 5-15 9Z"/></g>}
        {key==='chintu' && <g><path fill="#988667" d="M24 49q0-34 37-38 35-8 46 26l-20 11Z"/><path fill="#cfb991" d="m23 50 72-19q29-1 31 8L82 50l-58 7Z"/><path fill="none" d="M46 43q4-22 18-31m9 0q14 6 18 21"/></g>}
        {key==='golu' && <path fill="#e78173" d="m26 48 80-6 3 10-82 8Z"/>}
        {key==='jatin' && <g><path fill="#65858c" d="m28 45 77-13 3 10-77 13Z"/><rect fill="#f9d45c" x="54" y="34" width="24" height="15" rx="5"/></g>}
        <g fill="white">{[51,88].map((x,i)=><g key={x}><ellipse cx={x} cy="73" rx="12" ry={mood==='happy'?6:11}/><circle fill={dark} cx={x+(mood==='suspicious'?4:-1)} cy="74" r="4"/><path fill="none" strokeWidth="4" d={`M${x-9} ${mood==='shocked'?54:59} l16 ${mood==='suspicious' && i===0?5:-2}`}/></g>)}</g>
        {glasses && <g fill="none" strokeWidth="4"><circle cx="51" cy="73" r="15"/><circle cx="88" cy="73" r="15"/><path d="M66 72q4-4 7 0"/></g>}
        {key==='bunty' && <g fill={dark}><path d="m34 65 31 2-3 13q-17 14-25-4Zm39 2 31-3-4 15q-16 12-24-1Z"/><path d="M64 69h10"/><path stroke="white" d="m44 69 7-1m30 1 7-1"/></g>}
        <path fill={cat?dark:'none'} d={cat?'m65 84 10 0-5 6Z':'m67 80-3 6 7 1'}/>
        {mood==='shocked'?<ellipse fill={dark} cx="71" cy="98" rx="6" ry="8"/>:<path fill={mood==='happy'?'white':'none'} d={mood==='happy'?'M54 94q16 6 33-1-10 24-33 1Z':mood==='suspicious'?'M61 99q11-6 21-1':'M61 96q10 7 22-2'}/>}
        {key==='uncle' && <path fill={dark} d="M68 89q-10-5-19 7 12 3 21-3 8 6 20 0-12-9-22-4Z"/>}
        {cat && <g fill="none"><path d="m27 82 15 4m-18 7 18-2m54-6 17-5m-15 12 18 2"/><path fill="#d56c60" d="m66 124 7 1 3 15-7 6-4-7Z"/></g>}
        {key==='chintu' && <g><path strokeWidth="9" d="m109 92 16 27"/><circle cx="96" cy="72" r="24" fill="#c9e5df" fillOpacity=".35" strokeWidth="6"/><path stroke="white" fill="none" d="M80 69q2-10 11-12"/></g>}
        {key==='uncle' && <g fill="#ffdf9c"><path d="M99 116q22-6 13 9l-12 4"/><path d="m77 113 27 1-4 19q-12 10-21-1Z"/></g>}
        {key==='pappu' && <path fill="#c55c52" d="m82 118 24-5 7 28-24 5Z"/>}
        {key==='aunty' && <g fill="#718881"><circle cx="83" cy="129" r="9"/><circle cx="103" cy="129" r="9"/><path d="M89 123h8"/></g>}
        {key==='golu' && <g fill="#647386"><path d="M74 129h45v6H74Z"/><rect x="72" y="120" width="9" height="24" rx="3"/><rect x="112" y="120" width="9" height="24" rx="3"/></g>}
        {key==='jatin' && <path fill="#d2dcdd" d="m83 143 14-19q-4-11 9-15l-3 8 6 2 5-7q3 14-10 16l-12 19Z"/>}
      </g>
    </svg>
  </span>
}

export function Picker({value,onChange,en}: {value:string,onChange:(id:string)=>void,en:boolean}) {
  const selected = character(value)
  return <fieldset className="picker"><legend>Choose your character</legend><div className="cast-grid">
    {cast.map(([id,name,color])=><button key={id} type="button" aria-pressed={id===value} onClick={()=>onChange(id)} style={{backgroundColor:color}}>
      <Portrait id={id} mood={id===value?'happy':'neutral'}/><span>{name}</span></button>)}
    </div><p key={value} className="signature">{selected[en?5:4]}</p></fieldset>
}
