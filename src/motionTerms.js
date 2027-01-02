// Describe the shot in chronological order, regardless of the order of selection.
export const groups=[
  {key:'approach',zh:'站立、轉身向前走',en:'Stand, turn and walk forward',cue:['往前走','Walk forward']},
  {key:'pause',zh:'停步，身體前傾',en:'Stop and lean forward',cue:['停步','Stop']},
  {key:'landing',zh:'單膝跪地',en:'Kneel on one knee',cue:['單膝跪地','Drop to one knee']}
]
export const allTags=groups.map(g=>g.key)
export function describe(tags,en){
  const parts=groups.filter(g=>tags.includes(g.key)).map(g=>g[en?'en':'zh'])
  if(!tags.includes('landing'))parts.push(en?'Kneel':'跪下')
  return parts.join(' → ')
}
export function shotCues(tags,en){
  return groups.filter(g=>tags.includes(g.key)).map(g=>g.cue[en?1:0])
}
