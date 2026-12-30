const lessons=[
 {title:'A winter under the leaves',text:'Pippin keeps Wisdom Apple seeds cool and damp before planting. This little winter helps wake the seed up.',
  question:'Which spot feels like winter under the leaves?',answers:['A warm, dry windowsill','A cool bed of damp moss'],right:1,tip:'Look for a spot that is cool and holds a little water.'},
 {title:'A path for the roots',text:'A sprouted seed needs air as well as water. Pippin loosens the soil so the first root can grow down and extra water can drain away.',
  question:'How will you cover the sprouted seed?',answers:['With a light layer of loose soil','Under a tightly packed mound'],right:0,tip:'Leave tiny spaces in the soil for air and water.'},
 {title:'The first green leaves',text:'Now the little tree needs light to make food. Pippin checks the soil before watering. He keeps it slightly damp without leaving the roots in a puddle.',
  question:'The soil is still damp. What should you do?',answers:['Give it another full watering can','Let it enjoy the light and check again later'],right:1,tip:'The roots have enough water for now.'}
]
function studyPage(o){
 const page=lessons[o.i]
 popup(page.title)
 dialog.classList.add('lesson')
 el('small','wishNote',realms[0].wish+'  ·  Put this lesson to use.',dialog)
 const book=el('div','lessonPaper',undefined,dialog)
 el('strong','','Pippin’s planting guide  ·  '+(o.i+1)+' / 3',book)
 el('p','',page.text,book)
 el('p','questionLine',page.question,dialog)
 const choices=el('div','answers',undefined,dialog)
 const hint=el('small','',undefined,dialog);hint.setAttribute('role','status')
 page.answers.forEach((text,i)=>button(choices,text,()=>{
  if(i!==page.right){hint.textContent=page.tip;tone(0);return}
  dialog.close();collect(o)
  if(o.i<2)notify(['Your seed has sprouted!','The first roots are settling in.'][o.i])
 }))
 button(dialog,'Read later',()=>dialog.close(),'quiet')
 dialog.showModal()
}
const mound=['.......hhh.........','.....hhrobhhh......','...hhrobrorbrhh....','..hrbrbrobbrorbhh..','.hbrobrbdbrbbbbrbh.','hbbbdbrdbbbbdrbbbdh','hhhhhhhhhhhhhhhhhhh']
const spade=['...kkkkk...','...koyok...','...k...k...','...kkykk...','....kbk....','....kbk....','....kbk....','....kbk....','....kbk....','..kkkbkkk..','..kzwvvvk..','..kzwwvvk..','...kwvvk...','....kvk....','.....k.....']
const toolColors={v:'#8194a6',w:'#cce6e6',z:'#ffffff'}
function digSeed(o){
 const g=state.gardens[2]
 g.digs??=[0,0,0]
 const total=5+o.i
 popup('Unearth a golden seed')
 dialog.classList.add('digging')
 el('small','wishNote',realms[2].wish+'  ·  Practice a steady rhythm.',dialog)
 const scene=el('canvas','digScene',undefined,dialog)
 scene.width=116;scene.height=46;scene.setAttribute('aria-hidden','true')
 const c=scene.getContext('2d')
 const label=el('p','digLabel',undefined,dialog)
 label.setAttribute('aria-live','polite')
 const progress=el('progress','',undefined,dialog);progress.max=total
 progress.setAttribute('aria-label','Digging progress')
 el('p','digHelp','Press Space repeatedly or tap Dig. Take it at your own pace.',dialog)
 const row=actions(dialog)
 const dig=button(row,'Dig',stroke,'gold')
 button(row,'Rest',()=>dialog.close())
 function paint(){
  const hits=g.digs[o.i],depth=Math.round(11*hits/total)
  progress.value=hits
  label.textContent=hits===total?'You found a golden seed!':'Seed '+(g.items.length+1)+' of 3  ·  '+hits+' / '+total+' digs'
  c.clearRect(0,0,116,46)
  c.fillStyle='#cae999';c.fillRect(0,0,116,46)
  c.fillStyle='#73b149';c.fillRect(0,22,116,5)
  c.fillStyle='#a46539';c.fillRect(0,27,116,19)
  for(let j=0;j<42;j++){c.fillStyle=j%2?'#80482d':'#e5a054';c.fillRect(j*31%116,28+j*7%18,2,1)}
  for(let d=0;d<depth;d++){c.fillStyle='#533629';c.fillRect(43+d,22+d,30-2*d,2)}
  stamp(c,mound,30,26);stamp(c,mound,89,26)
  stamp(c,['...hh...','..hyyh..','.hyzyyh.','hyzyyyoh','hyyoyyoh','.hyooyh.','..hhhh..'],58,hits===total?19:38)
  if(hits<total){
   c.save();c.translate(58,24+depth);c.rotate(.35+(hits%2)*.45);c.scale(1.5,1.5);stamp(c,spade,0,0,toolColors);c.restore()
  }else for(const x of [44,71])stamp(c,['..y..','..y..','yyzyy','..y..','..y..'],x,16)
  for(let x of [9,106])flower(c,x,23,2,2)
 }
 function stroke(){
  if(g.digs[o.i]>=total)return
  g.digs[o.i]++;save();paint();tone(g.digs[o.i])
  if(!reduceMotion)scene.animate([{transform:'translateY(3px)'},{transform:'none'}],{duration:125})
  if(g.digs[o.i]===total){
   dig.disabled=true;collect(o)
   const header=dialog.firstElementChild
   gameClock.after(()=>{if(dialog.firstElementChild===header)dialog.close()},620)
  }
 }
 paint();dialog.showModal();dig.focus()
}
dialog.addEventListener('keydown',e=>{
 if(e.code!=='Space'||!dialog.classList.contains('digging'))return
 e.preventDefault()
 if(!e.repeat)dialog.querySelector('button.gold')?.click()
})
function bloomScene(id){
 const r=realms[id],g=state.gardens[id]
 const isNew=g.stage!==3
 popup(r.plant+' in bloom')
 dialog.classList.add('bloomPage')
 const display=el('div','bloomDisplay',undefined,dialog)
 const stem=el('canvas','bloomPlant',undefined,display);stem.width=48;stem.height=44
 flower(stem.getContext('2d'),24,42,id,4)
 const keepsakesRow=el('div','bloomKeepsakes',undefined,display)
 keepsakesRow.style.setProperty('--card-width',Math.min(13,96/r.keepsakes.length)+'%')
 r.keepsakes.forEach((n,i)=>{
  const img=el('img','',undefined,keepsakesRow)
  img.src=keepsakes[n];img.alt=names[n]
  const offset=(i-(r.keepsakes.length-1)/2)/r.keepsakes.length
  img.style.setProperty('--delay',(.16+i*.065)+'s')
  img.style.setProperty('--angle',offset*28+'deg')
  img.style.setProperty('--rise',Math.abs(offset)*3+'em')
  img.style.setProperty('--from',-offset*84+'vw')
 })
 const photos=r.keepsakes.filter(n=>keepsakes[n].startsWith('data:image/jpeg')).length
 el('p','bloomCaption',photos+' photos and '+(r.keepsakes.length-photos)+' pixel-art keepsakes for your vision board',dialog)
 if(isNew){
  el('strong','',r.prompt,dialog)
  const row=actions(dialog);row.classList.add('presets')
  const label=el('label','','One habit to help me '+r.wish.toLowerCase(),dialog)
  const input=el('textarea','',undefined,label)
  input.rows=2;input.maxLength=130;input.value=g.draft??state.habits[id]??r.habit
  const sync=()=>Array.from(row.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(input.value===(paths[id][i][2]||r.habit))))
  input.oninput=()=>{g.draft=input.value;sync();save()}
  for(const [name,,habit] of paths[id])button(row,name,()=>{input.value=habit||r.habit;input.oninput()})
  sync()
  const lastBloom=!complete(id)&&bloomCount()===realms.length-1
  el('small','bloomHint',lastBloom?'Save your habit in the journal to complete your 2027 vision board!':'Save your habit in the journal and these pictures on your vision board.',dialog)
  const options=actions(dialog)
  button(options,'Later',()=>dialog.close())
  button(options,'Add to journal',()=>{
   if(!input.value.trim())return input.focus()
   state.habits[id]=input.value.trim()
   chosen=state.order.length
   state.order.push(...r.keepsakes.filter(n=>!state.order.includes(n)))
   delete g.draft;g.stage=3;save();tone(16)
   if(lastBloom)celebrate()
   else board()
  },'gold')
 }else{
  el('strong','wishNote','My wish  ·  '+r.wish,dialog)
  el('p','',state.habits[id],dialog)
  const row=actions(dialog)
  button(row,'Stay here',()=>dialog.close())
  button(row,'Vision Board',board,'gold')
 }
 dialog.showModal()
}
function plantHabit(){
 const id=state.land,g=state.gardens[id]
 g.bloomed=true;save()
 sparkle(240,145,40);tone(12)
 const token=round
 freezeUntil=gameClock.now()+550
 gameClock.after(()=>{if(round===token&&!dialog.open){tone(19);bloomScene(id)}},530)
}
function reveal(){bloomScene(state.land)}
