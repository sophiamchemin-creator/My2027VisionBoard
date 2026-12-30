const $=q=>document.querySelector(q),screenEl=$('#screen'),scene=$('#scene'),dialog=$('#dialog'),field=$('#field')
const realms=[
 {name:'Orchard Library',area:'Intellectual',friend:'Pippin',plant:'Wisdom Apple',keepsakes:[1,3,33,12,18,20,21,32,27,30,29],
  wish:'Grow intellectually',practice:'Try a new idea from each page.',
  aspiration:'Is your goal to play a Chopin piece, sketch a portrait or code a game? Each skill grows when you try what you learn.',
  greeting:'Prepare the Wisdom Apple’s bed. Find my three guide pages and use each lesson to decide what your seed needs.',
  habit:'After dinner, I’ll practice piano for ten minutes.',prompt:'You tried three new ideas. What skill will you keep practicing?',task:'Apply lesson ',finish:'Grow the Wisdom Apple',item:'page'},
 {name:'Stillwater Sanctuary',area:'Spiritual',friend:'Clover',plant:'Dawn Lily',keepsakes:[10,35,13,16,19,34,28],
  wish:'Grow spiritually',practice:'Pause to pray at each dewdrop.',
  aspiration:'What would a deeper faith look like for you? Even a quiet moment before breakfast can make room for prayer.',
  greeting:'Plant the Dawn Lily. Pause by three dewdrops to water it. Let each pause be a moment for prayer or gratitude.',
  habit:'Before I check my phone, I’ll read a verse and pray.',prompt:'You paused for each drop. When could you make time for faith?',task:'Pause for dew',finish:'Water the lily',item:'dew'},
 {name:'Helios Terrace',area:'Physical',friend:'Fig',plant:'Sunburst Flower',keepsakes:[4,6,37,11,22,24,25,36,26,31],
  wish:'Grow physically',practice:'Dig for seeds at a steady pace.',
  aspiration:'Would you love to run farther, swim more laps or learn ballet? Each goal takes small movements repeated over time.',
  greeting:'Prepare the bed, then dig up three golden seeds. Press Space or tap Dig repeatedly. Find a rhythm you can keep, just like in training.',
  habit:'On Friday mornings, I’ll run with a friend.',prompt:'You dug one scoop at a time. What movement will you repeat each week?',task:'Dig up seed ',finish:'Plant the golden seeds',item:'seed'},
 {name:'Lantern Grove',area:'Social',friend:'Plum',plant:'Friendship Camellia',keepsakes:[2,5,39,7,8,9,14,15,17,38,23],
  wish:'Grow socially',practice:'Reach out with an invitation.',
  aspiration:'I’m Plum, the tanuki who tends this grove! Who would you love to grow closer to in 2027?',
  greeting:'Plant the Friendship Camellia and invite three villagers to the lantern festival. Each invitation gives a friendship a chance to grow.',
  habit:'Every Sunday, I’ll invite someone to spend time together.',prompt:'You brought friends together. Who will you reach out to this week?',task:'Invite friends',finish:'Host the festival',item:'friend'}
]
const storageKey='cultivate-your-future-2027-v1'
function freshState(){return {begun:false,habits:{},order:[],checkins:{},word:'Growth',letter:'',angles:{},zoom:{},stickers:[],land:0,gardens:realms.map(()=>({stage:0,items:[]}))}}
const state=freshState()
try{Object.assign(state,JSON.parse(localStorage.getItem(storageKey)||'{}'))}catch{$('#warning').hidden=false}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{$('#warning').hidden=false}}
const complete=i=>state.order.includes(realms[i].keepsakes[0])
const totalKeepsakes=keepsakes.length-1
// Backfill bonus art for previously completed gardens without changing the
// relative order of any cards the player has already arranged.
realms.forEach((realm,i)=>{
 if(!complete(i))return
 realm.keepsakes.forEach((id,j)=>{
  if(state.order.includes(id))return
  const prev=state.order.indexOf(realm.keepsakes[j-1])
  state.order.splice(prev===-1?state.order.length:prev+1,0,id)
 })
})
const bloomCount=()=>realms.filter((r,i)=>complete(i)).length
const boardComplete=()=>bloomCount()===realms.length
const send=data=>window.parent.postMessage(data,'*')
const tone=pitch=>send({pitch})
const el=(tag,cls,label,parent=screenEl)=>{
 const n=document.createElement(tag);n.className=cls
 if(label!==undefined)n.textContent=label
 parent.append(n);return n
}
function button(parent,label,fn,cls=''){
 const b=el('button',cls,label,parent);b.type='button';b.onclick=fn;return b
}
function actions(parent){return el('div','actions',undefined,parent)}
let round=0,view='home',chosen=0
function startView(name,bg){
 stopWalk();round++;view=name;dialog.close();dialog.replaceChildren()
 scene.className=bg;scene.replaceChildren()
 screenEl.replaceChildren();screenEl.scrollTop=0
 screenEl.className=name==='garden'?'outdoors':''
 field.hidden=name!=='garden'
 send({page:['board','journal'].includes(view)?view:'play'})
}
function gameBar(parent,title,label,fn){
 const bar=el('div','top',undefined,parent)
 button(bar,'‹ Garden',fn)
 el('strong','',title,bar)
 el('span','count',state.order.length+' / '+totalKeepsakes,bar)
}
function meadow(){
 const cover=el('canvas','landscape',undefined,scene)
 cover.width=320;cover.height=180
 cover.setAttribute('role','img')
 cover.setAttribute('aria-label','Pippin the giant panda in a straw hat watering flowers beside a rabbit.')
 const picture=new Image()
 picture.onload=()=>{
  const c=cover.getContext('2d')
  c.imageSmoothingEnabled=false
  c.drawImage(picture,0,0,320,180)
 }
 picture.src='../assets/panda.png'
}
function fallingPetals(root){
 for(let i=0;i<24;i++){
  const leaf=el('i','petal',undefined,root)
  leaf.style.cssText='left:'+Math.random()*97+'%;top:0;animation-delay:-'+Math.random()*14+'s;animation-duration:'+(7+Math.random()*6)+'s;background:'+(i%2?'#fff0b9':'#ffbbcf')
 }
}
function home(){
 startView('home','cover')
 meadow()
 const root=el('div','splash')
 fallingPetals(root)
 el('div','label2027','2027',root)
 const title=el('canvas','logo',undefined,root)
 title.setAttribute('role','img');title.setAttribute('aria-label','Cultivate Your Future');logo(title)
 const startLabel=state.begun?'Continue growing':'Grow my vision board'
 button(root,startLabel,()=>{tone(12);state.begun?explore():intro()},'begin').setAttribute('aria-label',startLabel)
}
function popup(title,talk=false){
 stopWalk()
 if(dialog.open)dialog.close()
 dialog.replaceChildren();dialog.className=talk?'talk':''
 const header=el('h2','',title,dialog);header.id='dialogTitle'
 return dialog
}
function speak(index,title,text,answer,action){
 popup(title,true)
 const row=el('div','speaker',undefined,dialog)
 const portrait=el('canvas','',undefined,row)
 portrait.width=38;portrait.height=38;villager(portrait.getContext('2d'),19,34,index,0)
 if(Array.isArray(text)){
  const copy=el('div','',undefined,row)
  for(const line of text)el('p','',line,copy)
 }else el('p','',text,row)
 button(actions(dialog),answer,()=>{dialog.close();action?.()},'gold')
 dialog.showModal()
}
function intro(){
 popup('Everblossom Gardens')
 dialog.classList.add('invitation')
 const postmark=el('div','postmark','A letter from December 2027',dialog)
 dialog.prepend(postmark)
 const seal=el('canvas','seal',undefined,dialog)
 seal.width=34;seal.height=40;seal.setAttribute('aria-hidden','true')
 flower(seal.getContext('2d'),17,38,3,4)
 el('p','salutation','Dear me,',dialog)
 el('p','','Hold this seed up to the light. It opens the gate to Everblossom Gardens. Each garden gives you a way to act on one of your four wishes for 2027.',dialog)
 const wishes=el('ul','wishList',undefined,dialog)
 realms.forEach((r,i)=>{
  const item=el('li','',undefined,wishes)
  const plant=el('canvas','',undefined,item)
  plant.width=30;plant.height=40;plant.setAttribute('aria-hidden','true')
  flower(plant.getContext('2d'),15,39,i,4)
  el('strong','',r.wish,item)
  el('span','',r.practice,item)
 })
 el('p','','Each bloom reveals pictures for your vision board. Choose one small habit to keep each wish growing all year.',dialog)
 el('p','signed','With love, your future self',dialog)
 if(view==='journal')button(dialog,'Back to my journal',()=>dialog.close(),'gold')
 else button(dialog,'Step into the garden',()=>{
  state.begun=true;save();travel(0)
 },'gold')
 dialog.showModal()
 dialog.scrollTop=0
}
function help(){
 popup('How to grow your year')
 for(const line of [
  'Grow your 2027 vision board in Everblossom Gardens. Each task helps you work toward a wish. Put a lesson to use, pause for prayer, move steadily or invite a friend. All four blooms complete your board.',
  'Walk with WASD or the arrow keys. Use E or Space near a glowing object. You can also tap the ground to walk or tap a character to talk.',
  'Follow the gold star or tap your task to walk there. When a plant blooms, choose a habit and select Add to journal. Your habit goes in the journal and the pictures go on your vision board.',
  'Press P or select Pause to take a break or restart. Press M for the garden map. Each butterfly carries a hidden letter from your future self. Open your journal to read the letters again and mark days you practice.'
 ])el('p','',line,dialog)
 button(dialog,'Let’s grow',()=>dialog.close(),'gold')
 dialog.showModal()
}
function backToPlay(){if(state.begun)explore();else home()}
function map(){
 popup('Everblossom Gardens')
 el('strong','mapProgress',boardComplete()?'Your 2027 vision board is complete!':'2027 vision board  ·  '+bloomCount()+' of 4 gardens in bloom',dialog)
 const cards=el('div','tiles',undefined,dialog)
 realms.forEach((r,i)=>{
  const b=button(cards,'',()=>{dialog.close();travel(i)})
  const pic=el('div','preview',undefined,b)
  pic.style.backgroundPosition=(i%2?'right':'left')+' '+(i<2?'top':'bottom')
  el('strong','',r.name,b);el('small','',r.wish+'  ·  '+(complete(i)?'✓ Bloomed':r.plant),b)
 })
 const row=actions(dialog)
 button(row,'Close',()=>dialog.close())
 button(row,'Vision Board',board)
 button(row,'Journal',journal)
 dialog.showModal()
}

// The game's clock excludes paused time. Timers keep the remaining delay
// and active animation frames resume on the same game timeline.
const gameClock=(()=>{
 let stoppedAt=null,offset=0,animations=[]
 const jobs=new Set()
 const now=()=>(stoppedAt??performance.now())-offset
 function schedule(job){
  if(stoppedAt!==null)return
  const run=()=>{
   if(stoppedAt!==null||!jobs.delete(job))return
   job.fn(now())
  }
  job.handle=job.frame?requestAnimationFrame(run):setTimeout(run,Math.max(0,job.due-now()))
 }
 function enqueue(fn,ms,frame){
  const job={fn,due:now()+ms,frame}
  jobs.add(job);schedule(job)
  return job
 }
 function stop(job){
  if(job.frame)cancelAnimationFrame(job.handle)
  else clearTimeout(job.handle)
 }
 function pause(){
  if(stoppedAt!==null)return
  stoppedAt=performance.now()
  jobs.forEach(stop)
  animations=document.getAnimations().filter(a=>a.playState==='running')
  animations.forEach(a=>a.pause())
 }
 function resume(){
  if(stoppedAt===null)return
  offset+=performance.now()-stoppedAt
  stoppedAt=null
  animations.forEach(a=>{if(a.playState==='paused')a.play()})
  animations=[]
  jobs.forEach(schedule)
 }
 function reset(){
  jobs.forEach(stop);jobs.clear()
  animations.forEach(a=>a.cancel())
  animations=[];offset=0;stoppedAt=null
 }
 return {now,pause,resume,reset,get paused(){return stoppedAt!==null},
  frame:fn=>enqueue(fn,0,true),after:(fn,ms)=>enqueue(fn,ms,false),
  cancel:job=>{if(jobs.delete(job))stop(job)}
 }
})()

function restartGame(eraseJournal){
 const fresh=freshState()
 if(!eraseJournal){
  for(const key of ['word','letter','habits','checkins','restart']){
   if(Object.hasOwn(state,key))fresh[key]=state[key]
  }
 }
 gameClock.reset()
 for(const key of Object.keys(state))delete state[key]
 Object.assign(state,fresh)
 save()
 moveTo(240,211);bits.length=0;chosen=0;freezeUntil=0
 home()
}
