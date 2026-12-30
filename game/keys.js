// A header click can blur the iframe before the pause message arrives.
let lastControl=null
document.addEventListener('focusin',e=>{lastControl=e.target})
function resumeGame(){
 gameClock.resume()
 const target=lastControl?.isConnected?lastControl:null
 if(dialog.open){
  const field=dialog.contains(target)?target:dialog.querySelector('button:not(:disabled)')
  field?.focus({preventScroll:true})
 }else if(target?.matches('textarea,input,canvas')){
  target.focus({preventScroll:true})
 }
}
function control(key){
 if(dialog.open){
  if(key==='Escape')dialog.close()
  else if(key==='Enter'&&document.activeElement===document.body)dialog.querySelector('button')?.click()
  else return false
  return true
 }
 if(view==='garden'){
  if(key in moveKeys){keys.add(key);dest=null;rest=0}
  else if([' ','e','Enter'].includes(key))nearby()
  else if(key==='m')map()
  else if(key==='Escape')home()
  else return false
  return true
 }
 if(view==='home'&&key==='Enter'){$('.begin').click();return true}
 if(key==='Escape'&&view!=='home'){backToPlay();return true}
 return false
}
const normalize=k=>k.length===1?k.toLowerCase():k
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,textarea'))return
 if(gameClock.paused){e.preventDefault();return}
 if(normalize(e.key)==='p'){e.preventDefault();if(!e.repeat)send({pause:true});return}
 if(e.target.matches('button')&&['Enter',' '].includes(e.key)&&(!e.target.matches('.task')||dialog.open))return
 if(e.repeat&&!(normalize(e.key) in moveKeys)){e.preventDefault();return}
 if(control(normalize(e.key)))e.preventDefault()
})
window.addEventListener('keyup',e=>keys.delete(normalize(e.key)))
window.addEventListener('blur',()=>keys.clear())
$('#exit').onclick=()=>send({exit:true})
window.addEventListener('message',e=>{
 if(e.source!==parent||parent===window||!e.data)return
 if(location.protocol!=='file:'&&e.origin!==location.origin)return
 const {action,full}=e.data
 if(full!==undefined)$('#exit').hidden=!full
 if(!action)return
 if(action==='pause'){keys.clear();gameClock.pause();return}
 if(action==='resume'){resumeGame();return}
 if(action==='restart'&&gameClock.paused){restartGame(e.data.eraseJournal===true);return}
 if(gameClock.paused)return
 if(action==='play')backToPlay()
 else if(action==='board')board()
 else if(action==='journal')journal()
 else if(action==='help')help()
 else if(action==='home')home()
 else control(action)
})
home()
