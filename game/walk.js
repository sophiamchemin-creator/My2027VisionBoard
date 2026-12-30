// Locations are in the same 480 × 270 coordinate space as each landscape.
const ctx=field.getContext('2d'),lands=new Image()
// Keep the original world coordinates for movement and saves. Rasterize the
// landscape and sprite positions at 2/3 resolution with native-size sprites.
const grid=2/3
const tiles=[]
lands.onload=()=>{
 const sw=lands.naturalWidth/2,sh=lands.naturalHeight/2
 for(let i=0;i<4;i++){
  const tile=document.createElement('canvas')
  tile.width=320;tile.height=180
  const c=tile.getContext('2d')
  c.imageSmoothingQuality='high'
  c.drawImage(lands,sw*(i%2)+1,sh*Math.floor(i/2)+1,sw-2,sh-2,0,0,320,180)
  tiles.push(tile)
 }
}
lands.src='../assets/lands.png'
const hero={x:240,y:211,dir:'up',step:0}
const keys=new Set(),bits=[]
let dest=null,objective=null,info=null,last=0,freezeUntil=0,rest=0,frameId=0
let camera={x:0,y:0,w:480,h:270}
let arrived=-5000
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches
const letterSpots=[[372,100],[83,118],[172,203],[235,102]]
const letters=[
 'I kept a notebook beside the piano. Every evening I wrote one question in it. By morning I was curious enough to sit down again.',
 'I used to wait for a perfectly quiet morning. Then I started praying while the kettle warmed up. I found a little peace in that ordinary minute.',
 'One rainy week, I missed every run. On Saturday I walked to the corner and back. That short walk taught me how to begin again.',
 'I almost didn’t send the invitation. The kitchen was a mess. We ended up laughing for two hours, and now we bake together every month.'
]
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n))
const distance=o=>Math.hypot(hero.x-o.x,hero.y-o.y)
const moveKeys={ArrowUp:[0,-1],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowRight:[1,0],w:[0,-1],a:[-1,0],s:[0,1],d:[1,0]}
const spots=[
 [[328,115],[105,192],[310,205]],
 [[348,176],[128,196],[233,106]],
 [[325,201],[96,172],[325,109]],
 [[321,116],[325,203],[122,202]]
]
function stopWalk(){keys.clear();dest=null;rest=0;hero.step=0}
function moveTo(x,y){hero.x=x;hero.y=y;hero.dir='up';stopWalk()}
function travel(id,entry){
 state.land=id;save();bits.length=0
 moveTo(entry==='left'?101:entry==='right'?364:240,entry?160:211)
 arrived=gameClock.now();explore();tone(12);sparkle(hero.x,hero.y,25)
}
function explore(){
 startView('garden','')
 const r=realms[state.land],hud=el('div','hud')
 const label=el('div','locate',r.name,hud)
 el('small','',r.area+' goals  ·  2027',label)
 const count=el('div','score',undefined,hud)
 el('img','',undefined,count).src='../assets/sprout.svg'
 count.append(bloomCount()+'/4')
 button(hud,'Map',map)
 const boardLink=button(hud,'',board)
 el('span','boardLabel','Board ',boardLink)
 boardLink.append(state.order.length+'/'+totalKeepsakes)
 boardLink.setAttribute('aria-label','Vision board, '+state.order.length+' keepsakes')
 const task=button(screenEl,'',()=>{
  if(state.gardens[state.land].stage===3)return boardComplete()?board():map()
  walkTo(objects().find(o=>o.goal))
 },'task')
 el('small','taskWish','My wish  ·  '+r.wish,task)
 objective=el('span','objective',undefined,task)
 objective.setAttribute('aria-live','polite')
 const pad=el('div','pad'),cross=el('div','cross',undefined,pad)
 for(const [key,arrow,cell] of [['ArrowUp','↑','1/2'],['ArrowLeft','←','2/1'],['ArrowRight','→','2/3'],['ArrowDown','↓','3/2']]){
  const b=button(cross,arrow,()=>{})
  b.style.gridArea=cell;b.setAttribute('aria-label',key)
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);dest=null;keys.add(key)}
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys.delete(key)
 }
 button(pad,'Act',nearby,'use')
 info=el('div','toastbox',undefined,screenEl);info.hidden=true
 gameClock.cancel(frameId);last=gameClock.now();tick(last)
}
let infoTimer
function notify(s){
 gameClock.cancel(infoTimer);info.textContent=s;info.hidden=false
 infoTimer=gameClock.after(()=>info.hidden=true,2400)
}
function objects(){
 const id=state.land,g=state.gardens[id],n=g.items.length
 const a=[
  {kind:'butterfly',x:letterSpots[id][0],y:letterSpots[id][1]},
  {kind:'host',x:161,y:126,goal:g.stage===0},
  {kind:'soil',x:240,y:156,goal:g.stage===1||g.stage===2&&n===3},
  {kind:'left',x:70,y:156},{kind:'right',x:385,y:156}]
 if(g.stage===2){
  spots[id].forEach(([x,y],i)=>{
   if(!g.items.includes(i))a.push({kind:'fetch',i,x,y,goal:n===i})
  })
  if(!a.some(o=>o.goal))a.find(o=>o.kind==='fetch').goal=true
 }
 return a
}
function taskText(){
 const g=state.gardens[state.land],r=realms[state.land],n=g.items.length
 if(!g.stage)return 'Meet '+r.friend
 if(g.stage===1)return [0,2].includes(state.land)?'Prepare the seed bed':'Plant the '+r.plant
 if(g.stage===3)return boardComplete()?'View completed vision board':'In bloom!  ·  Open map'
 if(n===3)return r.finish
 if(state.land===0||state.land===2)return r.task+(n+1)+' of 3'
 return r.task+'  ·  '+n+'/3'
}
function use(o){
 if(!o||dialog.open||view!=='garden'||gameClock.now()<freezeUntil)return
 const id=state.land,r=realms[id],g=state.gardens[id]
 stopWalk();info.hidden=true
 if(o.kind==='butterfly'){
  state.letters??={}
  state.letters[id]=letters[id];save();tone(16);sparkle(o.x,o.y,11)
  popup('A letter from '+r.name)
  el('p','',letters[id],dialog)
  el('strong','','With love, your future self  ·  2027',dialog)
  button(dialog,'Keep in journal',()=>dialog.close(),'gold')
  dialog.showModal();return
 }
 if(o.kind==='right'||o.kind==='left'){
  const right=o.kind==='right',next=(id+(right?1:3))%4
  popup('Garden trail')
  el('p','','Follow the path to '+realms[next].name+'? Your plant will be here when you return.',dialog)
  const row=actions(dialog);button(row,'Stay',()=>dialog.close())
  button(row,'Travel',()=>travel(next,right?'left':'right'),'gold');dialog.showModal();return
 }
 if(o.kind==='host'){
  const welcome=[
   'Your wish for 2027  ·  '+r.wish,
   r.aspiration,r.greeting,
   'When your '+r.plant+' blooms, add its pictures to your vision board and choose a habit for this goal.'
  ]
  if(g.stage===0)speak(id,r.friend+'  ·  '+r.name,welcome,id===2?'Take the shovel':'Take the seed',()=>{
   g.stage=1;save();tone(12);sparkle(o.x,o.y,12)
  })
  else if(g.stage===3){
   speak(id,r.friend,'Your '+r.plant+' is in bloom! Want to practice again? Your keepsakes and intentions will stay in your journal.','Stay here')
   const actionsRow=dialog.querySelector('.actions')
   button(actionsRow,'Open journal',journal)
   button(actionsRow,'Play again',()=>{
    g.stage=0;g.items=[];g.bloomed=false;delete g.digs
    save();dialog.close();use(o)
   })
  }
  else speak(id,r.friend+'  ·  '+r.name,welcome,'Back to growing')
  return
 }
 if(o.kind==='soil'){
  if(!g.stage)return notify('Meet '+r.friend+' to get started.')
  if(g.stage===3)return reveal()
  if(g.stage===1){
   g.stage=2;save();tone(9);sparkle(o.x,o.y,15)
   return notify(['Follow the star and try the first lesson.','Stand still at each drop. Take a moment to give thanks.','Dig at your own pace with Space or the Dig button.','Make the first move. Invite a villager to the festival.'][id])
  }
  if(g.items.length<3)return notify(taskText())
  return plantHabit()
 }
 if(o.kind==='fetch'){
  if(g.items.includes(o.i))return
  if(id===0&&o.i!==g.items.length)return notify('Find page '+(g.items.length+1)+' first.')
  if(id===0)return studyPage(o)
  if(id===2)return digSeed(o)
  if(id===1){dest={...o,resting:true};return}
  if(id===3)return speak(o.i,realms[o.i].friend+'  ·  '+r.wish,[
   'A festival? I’ll bring apple pies. Save me a seat by the tea house!',
   'I’ll string up the lanterns. Thank you for remembering me!',
   'I’ll teach everyone the sun dance. Even Pippin, if he puts down the pie.'
  ][o.i],'Invite to the festival',()=>collect(o))
 }
}
function collect(o){
 const g=state.gardens[state.land]
 if(g.stage!==2||g.items.includes(o.i))return
 g.items.push(o.i);save();tone([7,12,16][g.items.length-1]);sparkle(o.x,o.y,14)
 if(state.land===1&&g.items.length<3)notify(g.items.length===1?'One quiet moment. What are you grateful for?':'One more drop. Who could you pray for today?')
 if(g.items.length===3){
  notify('Back to the garden bed! Your pictures are ready to bloom.')
  const token=round
  gameClock.after(()=>{
   if(token===round&&!dialog.open&&!dest&&!keys.size&&g.stage===2&&!g.bloomed)
    walkTo(objects().find(point=>point.kind==='soil'))
  },850)
 }
}
function nearby(){
 const o=objects().sort((a,b)=>distance(a)-distance(b))[0]
 if(distance(o)<=35)use(o)
 else notify('Walk closer or tap the gold star.')
}
function walkTo(o){
 if(!o||dialog.open)return
 keys.clear();rest=0;dest=o;info.hidden=true
}
field.addEventListener('pointerdown',e=>{
 const rect=field.getBoundingClientRect()
 const x=camera.x+(e.clientX-rect.left)*camera.w/rect.width,y=camera.y+(e.clientY-rect.top)*camera.h/rect.height
 const score=o=>{
  const tall=o.kind==='host'||o.kind==='fetch'&&state.land===3
  const height=tall?42:o.kind==='soil'?12:22
  const bottom=o.y+6,top=o.y-height-(o.goal?34:0)
  return Math.hypot(x-o.x,y-clamp(y,top,bottom))
 }
 const nearest=objects().sort((a,b)=>score(a)-score(b))[0]
 if(score(nearest)<24)walkTo(nearest)
 else walkTo({x:clamp(x,61,391),y:clamp(y,96,220)})
})
function advance(dt,t){
 if(dialog.open||t<freezeUntil)return
 let dx=0,dy=0
 for(const k of keys){dx+=moveKeys[k][0];dy+=moveKeys[k][1]}
 if(dest){
  if(dest.resting){
   rest+=dt
   if(rest>.85){collect(dest);stopWalk()}
   return
  }
  const d=distance(dest)
  if(d<(dest.kind?31:2)){
   const target=dest;dest=null;hero.step=0
   if(target.kind)use(target)
   return
  }
  dx=dest.x-hero.x;dy=dest.y-hero.y
 }
 const mag=Math.hypot(dx,dy)
 if(mag){
  const scale=Math.min(dt*89,dest?mag:Infinity)/mag
  const x=clamp(hero.x+dx*scale,61,391),y=clamp(hero.y+dy*scale,96,220)
  hero.x=x;hero.y=y
  hero.dir=Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down'
  hero.step+=dt*13
 }else hero.step=0
}
function sparkle(x,y,n){
 for(let i=0;i<n;i++)bits.push({x,y,dx:(Math.random()-.5)*90,dy:-Math.random()*70-10,life:.6+Math.random()*.45})
}
function star(x,y,s,color){
 ctx.fillStyle=color
 ctx.fillRect(Math.round(x-s),Math.round(y),s*2+1,1)
 ctx.fillRect(Math.round(x),Math.round(y-s),1,s*2+1)
}
function badge(x,y,s){
 ctx.fillStyle='#482d1f';ctx.fillRect(x-7,y-7,15,14)
 ctx.fillStyle='#fff2ae';ctx.fillRect(x-6,y-6,13,12)
 ctx.textAlign='center';ctx.font='bold 10px monospace';ctx.fillStyle='#583721'
 ctx.fillText(s,x+.5,y+4)
}
function drawObject(o,t){
 const {x,y,kind,i}=o,id=state.land,g=state.gardens[id]
 const bob=Math.round(Math.sin(t/262)*2)
 let top=30
 if(kind==='butterfly'){
  const flap=reduceMotion||Math.sin(t/110)>-.15
  const pattern=flap?['hh.....hh','hrh...hrh','hzyh.hyzh','.hzyhyzh.','..yyhyy..','.hrrhrrh.','.hhh.hhh.']:['..h.h..','..hrh..','..hyh..','..hyh..','..hrh..','...h...']
  stamp(ctx,pattern,x,y+bob,[{}, {r:'#5295f0',y:'#8becff'}, {r:'#c14b21',y:'#ffc729'},{r:'#ad40ae',y:'#ff91d6'}][id])
  if(!state.letters?.[id])star(x+6,y-10+bob,2,'#fff7ac')
 }else if(kind==='host'){
  villager(ctx,x,y,id,t)
  top=39
 }else if(kind==='soil'){
  shadow(ctx,x,y,20)
  for(let v=-7;v<7;v+=2){
   const w=Math.round(Math.sqrt(49-v*v)*2.7)
   ctx.fillStyle=v>4?'#613623':v%4===1?'#b37241':'#97562e';ctx.fillRect(x-w,y+v,w*2,3)
  }
  for(let j=0;j<11;j++){ctx.fillStyle='#e6aa65';ctx.fillRect(x+(j*11%23)-11,y+(j*5%11)-5,2,1)}
  const phase=g.stage===3||g.bloomed?4:g.stage!==2||id===2?0:Math.min(3,(id===0?0:1)+g.items.length)
  flower(ctx,x,y,id,phase);top=phase?34:17
  if(!g.stage||g.stage===1)star(x,y-2,2,'#ffeda3')
 }else if(kind==='left'||kind==='right'){
  shadow(ctx,x,y,9)
  stamp(ctx,['hhhhhhhhhhhhhhh..','hyyyyyyyyyyyyyyh.','hbbbbbbbbbbbbbbbh','hbbbbbwwwwwbbbbbh','hbbbbbbbbwwwwbbbh','hbbwwwwwwwwwwwbbh','hbbbbbbbbwwwwbbbh','hbbbbbwwwwwbbbbbh','hbbbbbbbbbbbbbbbh','hhhhhhhhhhhhhhhh.','.....hrbh........','.....hrbh........','.....hrbh........','.....hrbh........','.....hrbh........','.....hhhh........'],x,y,{},kind==='left')
 }else if(id===3){villager(ctx,x,y,i,t);top=38}
 else if(id===0){
  shadow(ctx,x,y,8)
  stamp(ctx,['.hhhhhhhhhhhh','hzzzzzzzzzzzh','hwwwwwwwwwwhh','hwwwwwwwwwwh.','hwwwwwwwwwwh.','hwwwwwwwwwwh.','hwwwwwwwwwwh.','hwwwwwwwwwwh.','hwwwwwwwwwwh.','hwwwwwwwwwwh.','hwwwwwwwwwwh.','hzzzzzzzzzzh.','hhhhhhhhhhh..'],x,y+bob)
  badge(x,y-8+bob,String(i+1));top=23
 }else if(id===1){
  shadow(ctx,x,y,7)
  stamp(ctx,['.....k.....','....kak....','....kak....','...kawak...','..kaawaak..','.kawaaaagk.','kawaaaaaggk','kawaaaagggk','kaaaaaggggk','.kaaaggggk.','..kgggggk..','...kkkkk...'],x,y-3+bob,{a:'#89efff',g:'#3883cf',k:'#214174'})
  top=24
 }else{
  shadow(ctx,x,y,12)
  stamp(ctx,mound,x,y)
  stamp(ctx,spade,x+3,y-5,toolColors)
  top=27
 }
 if(o.goal){
  const sy=y-top+bob
  stamp(ctx,['....h....','...hyh...','...hyh...','hhhzyyhhh','hzyzzyyyh','.hyyyyyh.','..hyyyh..','.hyhyhyh.','.hh...hh.'],x,sy)
  if(x<9||x>field.width-9){
   badge(x<9?12:field.width-12,y-10,x<9?'‹':'›')
  }
 }
}
function draw(t,dt){
 const id=state.land
 const ratio=field.clientWidth/field.clientHeight
 const width=clamp(Math.round(180*ratio),123,320)
 const offset=clamp(Math.round(hero.x*grid-width/2),0,320-width)
 camera={x:offset/grid,y:0,w:width/grid,h:270}
 if(field.width!==width)field.width=width
 ctx.imageSmoothingEnabled=false
 if(tiles[id])ctx.drawImage(tiles[id],-offset,0)
 const px=x=>Math.round(x*grid)-offset,py=y=>Math.round(y*grid)
 if(!reduceMotion&&t-arrived<1100){
  const f=(t-arrived)/1100
  ctx.globalAlpha=Math.max(0,1-f)
  for(let i=0;i<24;i++){
   const a=i*Math.PI/12+f*3
   star(px(hero.x)+Math.cos(a)*(15+f*60),py(hero.y)-12+Math.sin(a)*(14+f*42),i%3?2:4,i%2?'#fffed0':'#92feeb')
  }
  ctx.globalAlpha=1
 }
 if(dest&&!dest.kind)star(px(dest.x),py(dest.y),4,'#fff')
 const list=objects()
 list.push({...hero,kind:'hero'})
 list.sort((a,b)=>a.y-b.y).forEach(o=>{
  if(o.kind==='hero')farmer(ctx,px(o.x),py(o.y),o.dir,o.step)
  else drawObject({...o,x:px(o.x),y:py(o.y)},t)
 })
 if(rest){
  ctx.fillStyle='#244432';ctx.fillRect(px(hero.x)-13,py(hero.y)-38,26,5)
  ctx.fillStyle='#6fecf9';ctx.fillRect(px(hero.x)-12,py(hero.y)-37,24*rest/.85,3)
 }
 for(let j=0;j<26;j++){
  const x=px((j*137+t*.009)%480),y=py((j*73+t*.012)%270)
  if(j%3)star(x,y,1,id===3?'#ffd4e8':'#fffab1')
  else{ctx.fillStyle=id===3?'#ff99ae':'#ffffffb0';ctx.fillRect(x,y,3,2)}
 }
 for(let j=bits.length-1;j>=0;j--){
  const p=bits[j];p.x+=p.dx*dt;p.y+=p.dy*dt;p.life-=dt
  star(px(p.x),py(p.y),2,j%2?'#ffef65':'white')
  if(p.life<0)bits.splice(j,1)
 }
}
function tick(t){
 if(view!=='garden')return
 const dt=Math.min(.04,Math.max(0,(t-last)/1000));last=t
 advance(dt,t);draw(t,dt)
 const text=taskText()
 if(objective.textContent!==text)objective.textContent=text
 frameId=gameClock.frame(tick)
}
