const illustratedCast = [
  ['chintu','Detective Chintu','#f6bf65','🕵️','Saboot kam hai, shak full hai.','Short on clues. Long on suspicion.'],
  ['bunty','Overconfident Bunty','#f39b86','😎','Confidence unlimited.','Confidence has no limits.'],
  ['uncle','Chai Uncle','#a6c7a0','☕','Chai strong hai, argument weak hai.','Strong tea. Weak argument.'],
  ['pappu','Professor Pappu','#bca8df','📓','Theory strong hai, practical pending hai.','Theory sorted. Practice pending.'],
  ['aunty','Aunty Intelligence Agency','#f7a7bb','🔭','Mujhe pehle se doubt tha.','I had my doubts all along.'],
  ['golu','Gym Bro Golu','#9ecad9','🏋️','Confidence ka leg day kabhi skip nahi karta.','Never skip confidence day.'],
  ['jatin','Jugaadu Jatin','#e1cb86','🛠️','Logic nahi mila toh jugaad kar lenge.','No logic? I can improvise.'],
  ['billi','Billi Boss','#acc9ba','🐱','Meow. Faisla final.','Meow. My ruling stands.']
] as const

export const portraitFiles = [
  "ACP-pendulum.webp",
  "Binod Badmash.webp",
  "despression!!.webp",
  "jonny bhai.webp",
  "laudene bhujyam...webp"
] as const

const uploadedCast = portraitFiles.map(file => {
  const name = file.slice(0, file.lastIndexOf('.'))
  return [name, name, '#e6dbef', '🎭', '', ''] as const
})

export const cast = [...illustratedCast, ...uploadedCast]
