// Each side of the binding is packed independently. A tall keepsake on one
// side can sit opposite two small snapshots without lining up their edges.
function arrangeKeepsakes(n){
 const slots=[]
 const counts=[[],[1],[1,1],[1,2],[2,2],[2,3],[3,3],[2,3,2],[3,2,3],[3,3,3],[3,4,3],[4,3,4],[3,4,2,3],[3,4,3,3],[4,3,4,3],[4,3,5,3],[4,5,3,4],
  [4,5,4,4],[5,4,5,4],[4,5,3,4,3],[4,3,5,4,4]]
 for(let side=0;side<2;side++){
  const number=side?Math.ceil(n/2):Math.floor(n/2)
  const cols=counts[number].slice()
  if(side)cols.reverse()
  const weights=cols.map((count,i)=>(count===Math.min(...cols)?1.1:.95)+(i%2?.03:0))
  const span=weights.reduce((a,b)=>a+b,0)
  let left=side?1013:68
  cols.forEach((count,j)=>{
   const w=840*weights[j]/span
   const heights=Array.from({length:count},(_,k)=>[1.18,.83,1.06,.93,1.12][(j+side*2+k)%5])
   const height=823/heights.reduce((a,b)=>a+b,0)
   let top=175+((side+j)%2?15:-5)
   for(const portion of heights){
    const i=slots.length,h=portion*height
    const angle=[-7,5,-3,8,4,-8,6,-5,3,-6,7][i%11]
    slots.push({x:left+w/2+[-6,7,0,5][i%4],y:top+h/2,w:Math.min(438,w*[.97,.88,.99,.92][i%4]),h:Math.min(610,h*.95),angle})
    top+=h
   }
   left+=w
  })
 }
 return slots
}
function downloadBoard(canvas){
 const a=document.createElement('a')
 a.download='My-2027-Vision-Board.png';a.href=canvas.toDataURL('image/png');a.click()
}
function scrapbook(canvas,order,row,token){
 const c=canvas.getContext('2d'),n=order.length,slots=arrangeKeepsakes(n)
 chosen=clamp(chosen,0,n-1)
 const paper=document.createElement('canvas')
 paper.width=1920;paper.height=1080
 const p=paper.getContext('2d')
 const colors=['#efa5aa','#9ec9a2','#f6be6d','#bcb1de','#8fc9d3']
 function roundBox(ctx,x,y,w,h,r,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
 }
 function shine(ctx,x,y,size){
  ctx.save();ctx.translate(x,y)
  ctx.beginPath()
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,r=i%2?size*.29:size
   ctx.lineTo(Math.cos(a)*r*.78,Math.sin(a)*r)
  }
  ctx.closePath();ctx.fillStyle='#ffdb55';ctx.strokeStyle='#fffdf2';ctx.lineWidth=7;ctx.stroke();ctx.fill()
  ctx.lineWidth=2;ctx.strokeStyle='#bd7931';ctx.stroke();ctx.restore()
 }
 function tape(ctx,x,y,w,color,angle){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=.9
  ctx.fillStyle=color;ctx.fillRect(-w/2,-14,w,28)
  ctx.fillStyle='#fff7e985'
  for(let dx=-w/2+5;dx<w/2;dx+=14)for(let dy of [-9,3])ctx.fillRect(dx,dy,5,5)
  ctx.restore()
 }
 // Make die-cut stickers from the actual villagers and plants.
 const stickers=Array.from({length:8},(_,i)=>{
  const sprite=document.createElement('canvas');sprite.width=46;sprite.height=48
  const s=sprite.getContext('2d')
  if(i<4)villager(s,23,38,i,0)
  else flower(s,23,43,i-4,4)
  const decal=document.createElement('canvas');decal.width=46;decal.height=48
  const d=decal.getContext('2d')
  for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++)d.drawImage(sprite,x,y)
  d.globalCompositeOperation='source-in';d.fillStyle='#fffef9';d.fillRect(0,0,46,48)
  d.globalCompositeOperation='source-over';d.drawImage(sprite,0,0)
  return decal
 })
 function sticker(ctx,i,x,y,size,angle){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.imageSmoothingEnabled=false
  ctx.shadowColor='#63452860';ctx.shadowBlur=4;ctx.shadowOffsetY=4
  ctx.drawImage(stickers[i],-size/2,-size/2,size,size);ctx.restore()
 }
 function makePaper(){
  roundBox(p,0,0,1920,1080,36,'#6c452c')
  roundBox(p,7,7,1906,1066,32,'#ad7546')
  p.strokeStyle='#efcd8a';p.lineWidth=3;p.setLineDash([8,9]);p.strokeRect(18,19,1884,1042);p.setLineDash([])
  for(const left of [32,966]){
   roundBox(p,left,37,923,1011,20,'#d5ad75')
   roundBox(p,left,29,923,1011,20,'#efdfb8')
   roundBox(p,left,24,923,1004,20,'#fff7dd')
   for(let x=left+18;x<left+913;x+=25)for(let y=42;y<1020;y+=25){
    p.fillStyle='#a3835845';p.fillRect(x,y,2.4,2.4)
   }
  }
  const spine=p.createLinearGradient(913,0,1007,0)
  spine.addColorStop(0,'#703b1700');spine.addColorStop(.5,'#703b1760');spine.addColorStop(1,'#703b1700')
  p.fillStyle=spine;p.fillRect(913,28,94,1000)
  for(let y=76;y<=1000;y+=84){
   for(const x of [935,985])roundBox(p,x-9,y-8,18,18,9,'#69452b')
   roundBox(p,930,y-7,60,15,7,'#92622e');roundBox(p,931,y-6,58,10,5,'#f6bf61');roundBox(p,934,y-5,52,4,2,'#fff1b1')
  }
  p.textAlign='center'
  for(const [x,title,shade,ink,angle] of [[490,'My 2027','#f8cdba','#844531',-.028],[1429,state.word.trim()||'Growth','#d5e6ab','#395a3f',.022]]){
   p.save();p.translate(x,101);p.rotate(angle)
   roundBox(p,-254,-32,508,69,13,shade)
   tape(p,-250,0,75,'#edb559',-.66);tape(p,250,0,75,'#edb559',.72)
   p.font='italic bold 66px Georgia';p.fillStyle=ink;p.fillText(title,0,21,418)
   p.restore()
  }
  sticker(p,0,140,95,170,-.13);sticker(p,3,1780,94,177,.16)
  sticker(p,6,837,94,128,.17);sticker(p,7,1086,94,120,-.14)
  for(const x of [214,761,1151,1702]){shine(p,x,69,18);shine(p,x+14,121,11)}
 }
 makePaper()
 let hover=-1,held=false,frame=0,active=false
 const lift=order.map(()=>0)
 function card(i,editing){
  const id=order[i],img=library.get(id),s=slots[i]
  const t=editing?lift[i]:0,scale=1+t*(n>10?.34:.21)
  const W=s.w,H=s.h
  const angle=(s.angle+(state.angles[id]||0)-Math.sign(s.angle)*13*t)*Math.PI/180
  const halfX=(Math.abs(Math.cos(angle))*W+Math.abs(Math.sin(angle))*H)*scale/2
  const halfY=(Math.abs(Math.cos(angle))*H+Math.abs(Math.sin(angle))*W)*scale/2
  c.save();c.translate(clamp(s.x,halfX+12,1908-halfX),clamp(s.y-12*t,halfY+15,1065-halfY))
  c.rotate(angle);c.scale(scale,scale)
  c.shadowColor='#4d35195c';c.shadowBlur=10+16*t;c.shadowOffsetY=6+9*t
  roundBox(c,-W/2,-H/2,W,H,3,'#fffdfa');c.shadowColor='transparent'
  if(editing&&active&&i===chosen){c.strokeStyle='#ea9a40';c.lineWidth=6;c.strokeRect(-W/2,-H/2,W,H)}
  const edge=Math.max(8,Math.min(W,H)*.043),dw=W-edge*2,dh=H-edge*3.9
  const crop=Math.max(dw/img.naturalWidth,dh/img.naturalHeight)*(state.zoom[id]||1)
  const sw=dw/crop,sh=dh/crop
  c.drawImage(img,(img.naturalWidth-sw)/2,(img.naturalHeight-sh)/2,sw,sh,-W/2+edge,-H/2+edge,dw,dh)
  tape(c,0,-H/2,Math.min(125,W*.46),colors[i%5],i%2?.06:-.06)
  if(i%3===1||n<7){
   const num=[1,4,2,5,0,6,3,7][(i+Math.floor(i/3)*2)%8]
   sticker(c,num,(i%2?1:-1)*(W/2-17),H/2-20,Math.min(132,W*.5),i%2?.14:-.12)
  }
  if(state.stickers.includes(id)||i%4===0){
   shine(c,-W/2+15,-H/2+24,20);shine(c,-W/2+37,-H/2+6,10)
  }
  if(state.stickers.includes(id))shine(c,W/2-19,H/2-21,31)
  c.restore()
 }
 function draw(editing=true){
  c.clearRect(0,0,1920,1080);c.drawImage(paper,0,0)
  const front=editing?(hover>=0?hover:active?chosen:-1):-1
  for(let i=0;i<n;i++)if(i!==front)card(i,editing)
  if(front>=0)card(front,true)
  canvas.setAttribute('aria-description',names[order[chosen]])
 }
 // The celebration displays the same full-resolution board without editing controls.
 if(!row){draw(false);return}
 function animate(){
  frame=0
  if(round!==token)return
  let moving=false
  for(let i=0;i<n;i++){
   const goal=i===hover?1:0
   if(reduceMotion||Math.abs(goal-lift[i])<.025)lift[i]=goal
   else {lift[i]+=(goal-lift[i])*.32;moving=true}
  }
  draw();if(moving)frame=gameClock.frame(animate)
 }
 function highlight(i){
  if(hover===i)return
  hover=i;if(!frame)frame=gameClock.frame(animate)
 }
 function hit(e){
  const r=canvas.getBoundingClientRect()
  const x=(e.clientX-r.left)*1920/r.width,y=(e.clientY-r.top)*1080/r.height
  for(let i=n-1;i>=0;i--){
   const s=slots[i],angle=(s.angle+(state.angles[order[i]]||0))*Math.PI/180
   const dx=x-s.x,dy=y-s.y
   if(Math.abs(dx*Math.cos(angle)+dy*Math.sin(angle))<s.w/2&&Math.abs(dy*Math.cos(angle)-dx*Math.sin(angle))<s.h/2)return i
  }
  return -1
 }
 function swap(i,j){[order[i],order[j]]=[order[j],order[i]];save()}
 canvas.onpointerdown=e=>{
  const target=hit(e);if(target<0)return
  canvas.setPointerCapture(e.pointerId);held=true;active=true;chosen=target;highlight(target);draw()
 }
 canvas.onpointermove=e=>{
  const target=hit(e)
  if(held&&target>=0&&target!==chosen){swap(chosen,target);chosen=target;draw()}
  highlight(target)
 }
 canvas.onpointerleave=()=>{if(!held)highlight(-1)}
 canvas.onpointerup=canvas.onpointercancel=e=>{held=false;if(e.pointerType!=='mouse')highlight(-1)}
 canvas.onkeydown=e=>{
  const direction={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key]
  if(!direction)return
  e.stopPropagation();e.preventDefault()
  const here=slots[chosen]
  let next=chosen,min=Infinity
  slots.forEach((s,i)=>{
   const x=s.x-here.x,y=s.y-here.y,[a,b]=direction
   const dist=Math.hypot(x,y)+Math.abs(a*y-b*x)*2
   if(a*x+b*y>45&&dist<min){next=i;min=dist}
  })
  if(e.shiftKey)swap(chosen,next)
  active=true;chosen=next;highlight(-1);draw()
 }
 const edit=(name,fn)=>button(row,name,()=>{active=true;fn(order[chosen]);draw();save()})
 edit('↶ Tilt left',id=>state.angles[id]=Math.max(-20,(state.angles[id]||0)-5))
 edit('↷ Tilt right',id=>state.angles[id]=Math.min(20,(state.angles[id]||0)+5))
 edit('Zoom +',id=>state.zoom[id]=Math.min(2,(state.zoom[id]||1)+.2))
 edit('Zoom −',id=>state.zoom[id]=Math.max(1,(state.zoom[id]||1)-.2))
 edit('✦ Star',id=>{
  if(state.stickers.includes(id))state.stickers=state.stickers.filter(x=>x!==id)
  else state.stickers.push(id)
 })
 button(row,'Save PNG',()=>{
  draw(false);downloadBoard(canvas);draw()
 },'gold')
 if(n<totalKeepsakes)button(row,'Next garden  ›',()=>{
  for(let j=1;j<=4;j++){const next=(state.land+j)%4;if(!complete(next)){travel(next);break}}
 },'gold')
 else button(row,'✦ Celebrate',celebrate)
 draw()
}
