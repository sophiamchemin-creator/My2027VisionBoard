function journal(){
 startView('journal','paper',backToPlay)
 const page=el('div','page')
 gameBar(page,'My Journal','Play',backToPlay)
 const sheet=el('section','journal',undefined,page)
 const field=(label,value,limit,change,multi=false)=>{
  const group=el('label','',label,sheet)
  const input=el(multi?'textarea':'input','',undefined,group)
  input.value=value;input.maxLength=limit
  if(multi)input.rows=5
  input.oninput=()=>{change(input.value);save()}
  return input
 }
 if(state.begun)button(sheet,'Reread the letter from 2027',intro,'quiet')
 el('h2','','A word for 2027',sheet)
 field('This will appear on your vision board.',state.word,24,v=>state.word=v)
 el('h2','','My wishes and habits',sheet)
 if(!Object.keys(state.habits).length)el('p','','Grow your first plant in Everblossom Gardens. Each bloom adds pictures to your vision board and a habit to practice here.',sheet)
 const date=new Date().toLocaleDateString('sv-SE')
 realms.forEach((r,i)=>{
  if(!Object.hasOwn(state.habits,i))return
  const row=el('div','entry',undefined,sheet)
  const label=el('label','','I wish to '+r.wish.toLowerCase()+'.',row)
  const input=el('textarea','',undefined,label);input.value=state.habits[i];input.maxLength=130;input.rows=2
  input.oninput=()=>{state.habits[i]=input.value;save()}
  const days=state.checkins[i]??=[]
  const check=button(row,'',()=>{
   const at=days.indexOf(date)
   if(at<0){days.push(date);tone(12)}else days.splice(at,1)
   sync();save()
  })
  function sync(){
   check.classList.toggle('checked',days.includes(date))
   check.setAttribute('aria-pressed',String(days.includes(date)))
   check.textContent=(days.includes(date)?'✓ Today':'Mark today')+' · '+days.length+(days.length===1?' day':' days')
  }
  sync()
 })
 if(state.restart)field('When I need to begin again',state.restart,120,v=>state.restart=v)
 if(state.letters){
  el('h2','','Butterfly letters  ·  '+Object.keys(state.letters).length+' / 4',sheet)
  for(const [id,text] of Object.entries(state.letters)){
   const letter=el('details','',undefined,sheet)
   el('summary','',realms[id].name,letter)
   el('p','',text,letter)
  }
 }
 el('h2','','A letter to my future self',sheet)
 field('Dear me, on December 31, 2027…',state.letter,4000,v=>state.letter=v,true)
 el('small','','Saved in this browser as you write.',sheet)
 button(sheet,'Visit my vision board',board,'gold')
}
const library=new Map()
async function loadKeepsake(id){
 if(!library.has(id)){
  const image=new Image()
  image.src=keepsakes[id];library.set(id,image)
 }
 const img=library.get(id)
 await img.decode()
}
function board(){return showBoard(false)}
function celebrate(){return showBoard(true)}
async function showBoard(finale){
 startView('board',finale?'cover':'paper')
 const page=finale?celebrationPage():el('div','page')
 if(!finale)gameBar(page,'My 2027 Vision Board','Play',backToPlay)
 const order=state.order,n=order.length
 if(!n){
  const empty=el('div','empty',undefined,page)
  el('div','pip',undefined,empty)
  el('h2','','What will you grow in 2027?',empty)
  el('p','','Tend four plants in Everblossom Gardens to fill this board. Each bloom brings new pictures and a chance to choose one small habit.',empty)
  button(empty,state.begun?'Return to the garden':'Begin journey',state.begun?explore:intro,'gold')
  return
 }
 const token=round
 const note=el('div','helptext','Arranging your keepsakes…',page)
 try{await Promise.all(order.map(loadKeepsake))}
 catch{note.textContent='A keepsake could not be loaded. Please reload the garden.';return}
 if(token!==round)return
 const canvas=el('canvas','',undefined,page)
 canvas.width=1920;canvas.height=1080
 if(finale){
  note.remove()
  canvas.className='finishedBoard'
  canvas.setAttribute('role','img')
  canvas.setAttribute('aria-label','Your completed 2027 vision board with '+n+' keepsakes')
  scrapbook(canvas,order,null,token)
  el('p','closing','Look at the year you grew! Four wishes, four little habits. Keep tending them, even on days you only have a minute.',page)
  el('p','signed','With love, your future self',page)
  const row=actions(page)
  button(row,'View my vision board',board,'gold')
  button(row,'Save PNG',()=>downloadBoard(canvas))
  return
 }
 note.textContent=(boardComplete()?'Board complete!':bloomCount()+' of 4 gardens in bloom')+'  ·  Drag to rearrange or select a picture to edit.'
 canvas.id='board';canvas.tabIndex=0
 canvas.setAttribute('aria-label','Vision board. Use the arrow keys to select a keepsake and Shift plus an arrow to move it.')
 const row=actions(page);row.classList.add('edit')
 scrapbook(canvas,order,row,token)
}

function celebrationPage(){
 meadow()
 const shower=el('div','shower')
 fallingPetals(shower)
 const page=el('section','finale')
 el('div','postmark','Everblossom Gardens  ·  2027',page)
 const title=el('h1','','Congratulations!',page)
 title.tabIndex=-1;title.focus({preventScroll:true})
 el('strong','','Your 2027 vision board is complete.',page)
 const bouquet=el('canvas','bouquet',undefined,page)
 bouquet.width=138;bouquet.height=40;bouquet.setAttribute('aria-hidden','true')
 const c=bouquet.getContext('2d')
 realms.forEach((r,i)=>flower(c,18+i*34,39,i,4))
 for(const x of [2,35,69,103,135])stamp(c,['..o..','..y..','oyzyo','..y..','..o..'],x,x%2?17:28)
 const token=round
 const melody=[19,23,24]
 melody.forEach((pitch,i)=>gameClock.after(()=>{
  if(token===round)tone(pitch)
 },180*(i+1)))
 return page
}
