const $=q=>document.querySelector(q)
const game=$('iframe'),frame=$('#frame')
function tell(action){game.contentWindow.postMessage({action},'*');game.contentWindow.focus()}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>tell(b.dataset.go))
function updateSize(){
 const full=!!document.fullscreenElement||document.body.classList.contains('expanded')
 $('#fullscreen span').textContent=full?'Exit full screen':'Full screen'
 game.contentWindow.postMessage({full},'*')
}
async function expand(){
 if(document.fullscreenElement)await document.exitFullscreen()
 else if(document.body.classList.contains('expanded'))document.body.classList.remove('expanded')
 else try{await frame.requestFullscreen()}catch{document.body.classList.add('expanded')}
 updateSize();game.contentWindow.focus()
}
$('#fullscreen').onclick=expand
document.addEventListener('fullscreenchange',updateSize)
let ctx,enabled=false,beat=0
function note(pitch,length=.6){
 if(!enabled||pauseMenu.open||document.hidden)return
 const osc=ctx.createOscillator(),amp=ctx.createGain(),t=ctx.currentTime
 osc.frequency.value=261.63*2**(pitch/12)
 amp.gain.setValueAtTime(.0001,t)
 amp.gain.exponentialRampToValueAtTime(.085,t+.03)
 amp.gain.exponentialRampToValueAtTime(.0001,t+length)
 osc.connect(amp).connect(ctx.destination);osc.start();osc.stop(t+length)
}
$('#sound').onclick=()=>{
 ctx??=new AudioContext();ctx.resume()
 enabled=!enabled
 $('#sound').setAttribute('aria-pressed',String(enabled))
 $('#sound').setAttribute('aria-label',enabled?'Turn sound off':'Turn sound on')
 $('#sound span').textContent=enabled?'Sound on':'Sound off'
 $('#sound use').setAttribute('href',enabled?'#vol':'#mute')
 if(enabled)note(12)
}
setInterval(()=>{
 if(!enabled||pauseMenu.open||document.hidden)return
 const tune=[0,4,7,14,12,7,9,4,5,9,12,16,14,12,7,9,4,7,11,14,12,9,7,4,-3,4,7,12,9,7,4,2]
 if(beat%8===0)note(tune[beat]-12,3.5)
 note(tune[beat],1.65);beat=(beat+1)%tune.length
},405)
window.addEventListener('message',e=>{
 if(e.source!==game.contentWindow)return
 const d=e.data
 if(d.page)document.querySelectorAll('nav button').forEach(b=>b.dataset.go===d.page?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'))
 if(d.exit)expand()
 if(d.pause)openPause()
 if(typeof d.pitch==='number')note(d.pitch)
})
window.addEventListener('keydown',e=>{
 if(pauseMenu.open||e.ctrlKey||e.altKey||e.metaKey)return
 if(e.key.toLowerCase()==='p'){e.preventDefault();if(!e.repeat)openPause();return}
 if(e.target===document.body&&['Enter','ArrowLeft','ArrowRight','Escape'].includes(e.key)){e.preventDefault();tell(e.key)}
})

// Keep the menu outside the iframe so the active conversation or puzzle
// can stay open underneath it, even when playing in full screen.
const pauseMenu=$('#pauseMenu')
function confirmMode(show){
 $('#pauseChoices').hidden=show
 $('#restartChoices').hidden=!show
 $('#pauseHeading').textContent=show?'Restart progress?':'Game paused'
 $('#eraseJournal').checked=false
 if(pauseMenu.open)$(show?'#cancelRestart':'#resume').focus()
}
function openPause(){
 if(pauseMenu.open)return
 confirmMode(false)
 game.contentWindow.postMessage({action:'pause'},'*')
 pauseMenu.showModal()
 if(ctx&&enabled)ctx.suspend()
}
function closePause(restart=false){
 if(!pauseMenu.open)return
 const eraseJournal=restart&&$('#eraseJournal').checked
 pauseMenu.close()
 game.contentWindow.postMessage({action:restart?'restart':'resume',eraseJournal},'*')
 if(ctx&&enabled)ctx.resume()
 game.contentWindow.focus()
}
$('#pause').onclick=$('#pauseFull').onclick=openPause
$('#resume').onclick=()=>closePause()
$('#restart').onclick=()=>confirmMode(true)
$('#cancelRestart').onclick=()=>confirmMode(false)
$('#confirmRestart').onclick=()=>closePause(true)
pauseMenu.addEventListener('cancel',e=>{
 e.preventDefault()
 if($('#restartChoices').hidden)closePause()
 else confirmMode(false)
})
pauseMenu.addEventListener('keydown',e=>{
 if(e.key.toLowerCase()==='p'&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
  e.preventDefault();e.stopPropagation()
  if(!e.repeat)closePause()
 }
})
