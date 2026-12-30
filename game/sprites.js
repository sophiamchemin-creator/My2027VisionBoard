// Draw original sprites directly on a low resolution canvas.
const colors={
 k:'#392b30',h:'#703830',b:'#a65533',r:'#d67237',o:'#f69843',y:'#ffd456',z:'#fff1a8',s:'#ffce99',
 w:'#fff9dc',p:'#fb9291',t:'#11534d',g:'#228774',a:'#50c298',d:'#825040',l:'#bedb49',u:'#40853a',f:'#f26969'
}
function stamp(ctx,rows,x,y,palette={},flip=false){
 ctx.save();ctx.translate(Math.round(x),Math.round(y));if(flip)ctx.scale(-1,1)
 rows.forEach((s,j)=>[...s].forEach((v,i)=>{
  if(v==='.')return
  ctx.fillStyle=palette[v]||colors[v];ctx.fillRect(i-Math.floor(s.length/2),j-rows.length,1,1)
 }));ctx.restore()
}
const hat=[
 '.......kkkkkkkk.......',
 '......kzyzzzyyyk......',
 '.....kzyyyyoyyyyk.....',
 '.....kyyyoyyyyyyk.....',
 '.....krrrrrrrrwwk.....',
 '...kkkyyyyyyywywwkk...',
 '.kkyzyyyzyyyyywwyyyk..',
 'kzyyyyyyyyyyyyyyyyoook',
 '.kkooooooooooooooookk.',
 '...kkkkkkkkkkkkkkkk...']
const glasses={q:'#302143',v:'#ffdeb4'}
const girl=[
 '..khbbbbbbbbbbbhk..',
 '.khhbbbbbbbbbbbhhk.',
 '.khhbhhhbhhbhhbhhk.',
 '.khhqqqqsssqqqqbhk.',
 '.khqwwvvqsqwwvvqhk.',
 '.kqqvkkvqqqvkkvqqk.',
 '.khqvkwvqsqvkwvqhk.',
 '.khqvvvvqsqvvvvqhk.',
 '.khbqqqqsssqqqqbhk.',
 'khhbppsssbbsspphbhk',
 'khbhhhkksssskkhhbhk',
 '.khhkwgwwwwwgwkhhk.',
 '..kkkwgygggygwkkk..',
 '...kwwgaaaagawwkk..',
 '...kssgaggggassk...',
 '...kkkgggggggkkk...',
 '....ktggtaaggtk....',
 '....ktttttttttk....',
 '.....kkkkkkkkk.....']
const back=[
 '..khbbbbbbbbbbbhk..',
 '.khbbbbbbbbbbbbhhk.',
 '.khhbbbhbbhbbbbhhk.',
 '.khhhbhhbhhhbhhhhk.',
 '.khhhbhhbhhhbhhhhk.',
 '.khhhhhhhhhhhhhhhk.',
 '.khbhhhhhhhhhhbhhk.',
 '.khhhhhhhhhhhhhhhk.',
 '.khhbhhhhhhbhhhbhk.',
 'khhbhhhhhbhhhhbhbhk',
 'khbhhkkkkkkkkkhhbhk',
 '.khhkgyyyyyyygkhhk.',
 '..kkkgooooooogkkk..',
 '...kwkooorookwwk...',
 '...kskoyyyyokssk...',
 '...kkkoooorookkk...',
 '....kgkkkkkkkgk....',
 '....ktttttttttk....',
 '.....kkkkkkkkk.....']
const ears=[
 null,
 ['....kk......kk....','...kwwk....kwwk...','...kwpk....kpwk...','...kwpk....kpwk...','...kwpk....kpwk...','...kwwkkkkkkwwk...','..kwwwwwwwwwwwwk..'],
 ['.....kk......kk.....','....kwwk....kwwk....','..kkrwwkkkkkkwwrkk..','.krskrrrrrrrrrrksrk.','.krrrorrrrrrrrorrrk.'],
 ['....kkk......kkk....','...krrrk....krrrk...','..krrrrrkkkkrrrrrk..','..krrrrrrrrrrrrrrk..','..krrrrrrrrrrrrrrk..']
]
const face=[
 '..krrrooorrrooorrrk..',
 '.krrowwwororowwworrk.',
 'krrwwrrrrrrrrrrrwwrrk',
 'krrrrkkrrrrrrrkkrrrrk',
 'krrrrkwrrrrrrrkwrrrrk',
 'krrwrkkrrwwwrrkkrwrrk',
 'krwwppwwwwkwwwwppwwrk',
 '.kwwwwwwwkkkwwwwwwwk.',
 '..kwwwwwwwwwwwwwwwk..',
 '...kkrwwwwwwwwwrkk...',
 '....kgwggwwwggwgk....',
 '...krrgygggggygrrk...',
 '...krrgggaaggggrrk...',
 '....kkgggaaggggkk....',
 '.....ktttttttttk.....',
 '.....kkrrkkkrrkk.....',
 '.....kkkk..kkkk......']
const panda=[
 '....kkkkkkkkkkkkk....',
 '..kkwwwwwwwwwwwwwkk..',
 '.kwwwwwwwwwwwwwwwwwk.',
 '.kwwwkkkwwwwwkkkwwwk.',
 'kwwwkkkkkwwwkkkkkwwwk',
 'kwwkkwkkkwwwkkkwkkwwk',
 'kwwkkkkkwwkwwkkkkkwwk',
 'kwwwkkkwwkkkwwkkkwwwk',
 '.kwppwwwwwkwwwwwppwk.',
 '.kwwwwwwwkpkwwwwwwwk.',
 '..kkwwwwwwwwwwwwwkk..',
 '....kkkkwwwwwkkkk....',
 '...kkkgwwwwwwwgkkk...',
 '...kkkgygggggygkkk...',
 '...kkkggaaaaaggkkk...',
 '....kkggatttaggkk....',
 '.....kgggggggggk.....',
 '.....ktttttttttk.....',
 '.....kkkk..kkkk......',
 '.....kkkk..kkkk......']
const villagerColors=[{k:'#24202d',w:'#fffdf0'}, {r:'#fff8e4',o:'#fff3ca',g:'#eb9b32',a:'#ffdc58',t:'#b96029'},
 {r:'#c37648',o:'#ffc46c',g:'#b54a39',a:'#ef7652',t:'#8f352d'},
 {r:'#4b4151',o:'#ffefe1',g:'#914479',a:'#f27b9a',t:'#62335d'}]
function shadow(c,x,y,w=12){
 c.fillStyle='#273e3652';c.beginPath();c.ellipse(x,y,w,3,0,0,Math.PI*2);c.fill()
}
function villager(c,x,y,i,t){
 shadow(c,x,y)
 const bounce=Math.round(Math.sin(t/390))
 if(i===0){
  stamp(c,panda,x,y+bounce,villagerColors[0])
  stamp(c,hat,x,y-18+bounce)
  const ear=['.kkk.','kkkkk','kkkkk','kkkkk','.kkk.']
  for(const dx of [-8,8])stamp(c,ear,x+dx,y-21+bounce,villagerColors[0])
  stamp(c,['.w.','wyw','.w.'],x+5,y-22+bounce)
  return
 }
 stamp(c,ears[i],x,y-15+bounce,villagerColors[i])
 stamp(c,face,x,y+bounce,villagerColors[i])
 if(i===3)stamp(c,['..p..','.pfp.','pfyfp','.pfp.','..p..'],x+6,y-16+bounce)
}
function farmer(c,x,y,dir,step){
 shadow(c,x,y,10)
 const walk=step?Math.sin(step):0
 const left=Math.round(Math.max(0,walk*3)),right=Math.round(Math.max(0,-walk*3))
 const boot=['.ksk.','.krk.','kbbbk','kkkkk']
 stamp(c,boot,x-3,y-left);stamp(c,boot,x+3,y-right)
 const up=Math.round(Math.abs(walk))
 const off=dir==='left'?-1:dir==='right'?1:0
 stamp(c,dir==='up'?back:girl,x+off,y-3-up,glasses,dir==='left')
 stamp(c,hat,x+off,y-20-up,{},dir==='left')
}
function flower(c,x,y,kind,phase){
 if(!phase)return
 const base=['...tt...','..tlat..','...tt...']
 stamp(c,base,x,y)
 const leaf=['ttt....','tlltt..','.tuult.','...tutt','.....tt']
 const height=[0,6,13,21,27][phase]
 c.fillStyle='#22603d';c.fillRect(x-1,y-height,3,height)
 for(let i=0;i<phase;i++)stamp(c,leaf,x+(i%2?4:-4),y-2-i*5,{},i%2)
 if(phase===4){
  if(kind===0){
   for(let [a,b] of [[-7,4],[7,4],[0,-3]]){
    stamp(c,['..ttttt..','.tlllllt.','tlllllllt','tlulllult','tuuuluuut','.tuuuuut.','..ttttt..'],x+a,y-height+b+5)
    stamp(c,['..u..','.frff.','fwpff','fffrf','.rrr.'],x+a,y-height+b+6)
   }
  }else{
   const petals=[[],['....www....','..wwwww.w..','wwwwwwwwwww','wwzwwwwwzww','.wwwyyywww.','..wwzyzww..','....www....'],
   ['....yy.yy....','..yoyyyyyoy..','oyyyyoyyyyyyo','yyyoohhhooyyy','.yyhhbbbhhyy.','yyyoohhhooyyy','oyyyyoyyyyyyo','..yoyyyyyoy..','....yy.yy....'],
   ['...ff...ff...','..fppffpppf..','ffpwpffpwppff','fpwpppppppwpf','.fpppyyypppf.','..fpppypfpf..','..fpwpfpwpf..','...fff.fff...']][kind]
   for(const [a,b] of [[-5,5],[6,8],[0,0]])stamp(c,petals,x+a,y-height+b+2)
  }
 }else if(phase>1)stamp(c,['.tt.','tllt','tult','.tt.'],x,y-height)
}
function logo(canvas){
 const letters={
 C:'0111110/1110111/1100011/1100000/1100000/1100000/1100011/1110111/0111110',
 u:'110011/110011/110011/110011/110011/011111',l:'11/11/11/11/11/11/11/11/11',
 t:'01100/01100/11111/11111/01100/01100/01101/00111',i:'11/11/00/11/11/11/11/11/11',
 v:'1100011/1100011/1100011/0110110/0111110/0011100',a:'011110/000011/011111/110011/110011/011111',
 e:'011110/110011/111111/110000/110011/011110',
 Y:'1100011/1100011/1100011/0110110/0111110/0011100/0011100/0011100/0011100',
 o:'011110/110011/110011/110011/110011/011110',r:'11011/11111/11000/11000/11000/11000',
 F:'111111/111111/110000/110000/111110/111110/110000/110000/110000',' ':'00'
 }
 canvas.width=224;canvas.height=80
 const c=canvas.getContext('2d')
 function line(str,sy,shade,main){
  let x=0,dots=[]
  for(const ch of str){
   const rows=letters[ch].split('/')
   rows.forEach((s,j)=>[...s].forEach((b,i)=>{if(b==='1')dots.push([x+i*3,sy+(9-rows.length+j)*3])}))
   x+=rows[0].length*3+3
  }
  function layer(dx,dy,r,color){
   c.fillStyle=color
   for(const [a,b] of dots)c.fillRect(Math.floor((224-x+3)/2)+a+dx-r,b+dy-r,3+2*r,3+2*r)
  }
  layer(0,4,4,'#fff5cb');layer(0,0,4,'#fff5cb')
  layer(0,4,2,'#4a3025');layer(0,0,2,'#4a3025')
  layer(0,2,0,shade);layer(0,0,0,main)
  c.globalAlpha=.25;layer(0,1,0,'#fffbd3');c.globalAlpha=1
 }
 line('Cultivate',5,'#217442','#65b442')
 line('Your Future',41,'#d27733','#ffca4c')
}
