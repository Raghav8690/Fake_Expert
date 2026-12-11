export const clips = {
  'cid-acp-mc': 'CID ACP',
  'depression-indian': 'Depression Indian',
  'modi-ji-bhojyam': 'Modi Ji Bhojyam',
  'modi-ji-bkl': 'Modi Ji BKL',
  'aree-babre': 'Aree Babre',
  'anime-ahh': 'Anime Ahh',
  'buzzer': 'Buzzer',
  'chin-tapak-dum-dum': 'Chin Tapak Dum Dum',
  'gian-hain-aap': 'Gian Hain Aap',
  'jaldibol': 'Jaldi Bol',
  'no': 'No',
  'raja-gujjar': 'Raja Gujjar',
  'fahhhhhhhhhhhhhh': 'Fahhhhh',
  'meow-ghop-ghop-ghop-ghop': 'Meow Ghop Ghop',
  'nahi-nahi-saluke-yaha-kuchh-to-gadbad-hai': 'Kuchh To Gadbad Hai',
  'oh-shit_4': 'Oh Shit',
  'original-fah': 'Original Fah',
  'what-a-good-boy': 'What a Good Boy',
  'among-us-role-reveal-sound': 'Among Us Role Reveal',
  'vaste-gana-hoiyeinnn': 'Vaste Gana Hoiyeinn'
} as const

export type Clip = keyof typeof clips
export function isClip(value: unknown): value is Clip {
  return typeof value === 'string' && Object.hasOwn(clips, value)
}
export const characterClips = new Map<string, Clip>([
  ['ACP-pendulum', 'cid-acp-mc'],
  ['despression!!', 'depression-indian'],
  ['laudene bhujyam..', 'modi-ji-bhojyam'],
  ['jonny bhai', 'modi-ji-bkl'],
  ['Binod Badmash', 'aree-babre']
])
