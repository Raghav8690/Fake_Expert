type Pair = [string,string]
const lines = {
  home: [['Degree optional. Confidence compulsory.', 'Degree optional. Confidence compulsory.'], ['Ek room, ek faker, bahut saara drama.', 'One room. One faker. Plenty of drama.']],
  lobby: [['Squad ready hai, logic raste mein hai.', 'The squad is here. Logic is on its way.'], ['Sabki entry ho gayi. Ab saboot lao.', 'Everyone is here. Bring the evidence.']],
  real: [['Clue do, pura chapter nahi.', 'Give a clue. Spare us the chapter.'], ['Expert ho, walking spoiler nahi.', 'Be an expert. Avoid spoilers.']],
  fake: [['Syllabus missing. Confidence present.', 'Missed the syllabus. Brought the confidence.'], ['Notes ghar pe reh gaye.', 'Your notes are at home. Improvise.']],
  answer: [['Confidence se likho, essay nahi.', 'Write with confidence. Keep it short.'], ['Chhota jawaab, bada suspense.', 'Short answer. Long suspense.']],
  vote: [['Dosti apni jagah, suspicion apni jagah.', 'Friends first. Suspects for fifteen seconds.'], ['Dil ki suno ya evidence ki?', 'Trust your heart or the evidence?']],
  wait: [['Dimaag ki sab tabs open hain.', 'Someone has all their brain tabs open.'], ['Final guess ka practical chal raha hai.', 'The final guess is sitting its practical exam.']],
  tied: [['Saboot bhi confused hain.', 'Even the evidence is confused.']],
  caught: [['Bluff ka warranty period khatam.', 'Your bluff just expired.'], ['Investigation successful!', 'Case cracked!']],
  escaped: [['Confidence ne case jeet liya.', 'Confidence won the case.'], ['Aaj detective department ki chhutti.', 'The detective department took the day off.']],
  innocent: [['Galat number lag gaya.', 'The detectives called the wrong number.']],
  correct: [['Clues ka full syllabus complete!', 'Every clue made it into the revision notes!']],
  wrong: [['Bhai ka question paper alag tha.', 'Someone got a different exam paper.']],
  blank: [['Answer sheet blank reh gayi.', 'The answer sheet came back blank.']],
  comeback: [['Pakde gaye, par comeback solid tha!', 'Caught, with a comeback on the final guess!']],
  win: [['Bluffing mein distinction.', 'Graduated with honours in bluffing.'], ['Aaj ka plot twist champion.', 'Today’s plot-twist champion.']],
  again: [['Ek aur round?', 'Play again?']],
  example: [['Bhai, example de.', 'Give us a specific example.']],
  detail: [['Thoda detail mein batao, professor.', 'A little more detail, professor?']],
  explain: [['Aayein? Samjhaoge?', 'Wait, can you explain?']]
} satisfies Record<string,Pair[]>
export function caption(event:keyof typeof lines, en:boolean, round:number) {
  const choices=lines[event]
  return choices[round % choices.length][en ? 1 : 0]
}
