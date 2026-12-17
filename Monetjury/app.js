import '@fontsource-variable/inter'
import './style.css'
import {createIcons,History,Moon,Sun,AtSign,Files,ChevronDown,ArrowRight,Check,X,ArrowLeft,Printer,Bookmark} from 'lucide'
import {questions as qs,compare,result} from './audit.js'
const $=s=>document.querySelector(s), icons=()=>createIcons({icons:{History,Moon,Sun,AtSign,Files,ChevronDown,ArrowRight,Check,X,ArrowLeft,Printer,Bookmark}})
const icon=n=>'<i data-lucide="'+n+'"></i>',esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const panel=$('#panel'),dialog=$('dialog'), labels=['Few concerns','Review','High priority','Unknown']
let step=0,answers=[],saved=false
function theme(dark){document.body.classList.toggle('dark',dark);$('#theme').innerHTML=icon(dark?'sun':'moon');icons()}
theme(localStorage.mjTheme==='dark')
$('#theme').onclick=()=>{const d=!document.body.classList.contains('dark');theme(d);localStorage.mjTheme=d?'dark':'light'}
function modal(title,html){$('#heading').textContent=title;$('#content').innerHTML=html;dialog.showModal();icons()}
$('#close').onclick=()=>dialog.close()
$('#about').onclick=()=>modal('Method & privacy',`<p>Each answer is mapped to a review priority. Any high priority answer takes precedence, followed by review, unknown and few concerns. Unknown means we need more evidence. The result is a checklist based on your answers, not a probability or an official YouTube decision.</p><p>Channel lookup displays public videos for reference only. It sends your handle to our server and YouTube API Services. Google delivers the images. Requests may be logged and cached. No channel data contributes to your results.</p><p>Scripts are compared locally for exact sequences of five words. Similarity alone cannot establish a policy violation. We store your theme and reports you choose to save in this browser. Clear reports in History.</p><p>By using the lookup you agree to the <a href="https://www.youtube.com/t/terms">YouTube Terms</a>. See <a href="https://policies.google.com/privacy">Google’s privacy policy</a>.</p>`)
$('#lookup').onsubmit=async e=>{
 e.preventDefault()
 const box=$('#channel'),button=e.target.querySelector('button')
 button.disabled=true;box.textContent='Fetching public uploads…'
 try{
 const r=await fetch('/api/channel?handle='+encodeURIComponent($('input').value.trim()))
 const c=await r.json()
 if(!r.ok)throw Error(c.error)
 box.innerHTML=`<div class="line"><a class="profile" target="_blank" rel="noopener" href="https://www.youtube.com/channel/${encodeURIComponent(c.id)}">${c.avatar?'<img src="'+esc(c.avatar)+'" alt="">':''}${esc(c.name)}</a><button id="clear">Clear</button></div><p>YouTube · Recent uploads for reference only. Your answers determine the review.</p><div class="videos">${c.videos?.map(v=>`<a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}"><img src="${esc(v.image)}" alt=""><span>${esc(v.title)}</span></a>`).join('')||'No public uploads available.'}</div>`
 $('#clear').onclick=()=>{box.replaceChildren();$('input').value=''}
 }catch(err){box.textContent=err.message.includes('JSON')?'Channel lookup unavailable. Continue below.':err.message}
 finally{button.disabled=false}
}
function show(){
 $('#start').hidden=step===qs.length
 if(step===qs.length)return report()
 const [name,title,hint,...opts]=qs[step]
 panel.innerHTML=`<div class="line"><b class="category">${name}</b><small>Question ${step+1} of 6</small></div><div class="track">${qs.map((_,i)=>'<span class="'+(i<=step?'on':'')+'"></span>').join('')}</div>
 <h2 tabindex="-1">${title}</h2><p>${hint}</p><div class="choices" role="group" aria-label="${esc(title)}">${[...opts.slice(0,3),'I’m not sure'].map((v,i)=>`<button aria-pressed="${answers[step]===i}"><span>${icon('check')}</span>${v}</button>`).join('')}</div>
 <div class="line bottom"><button id="back" ${step?'':'disabled'}>${icon('arrow-left')} Back</button><button class="red" id="next" ${answers[step]===undefined?'disabled':''}>${step===5?'See report':'Next'} ${icon('arrow-right')}</button></div>`
 const choices=panel.querySelectorAll('.choices button')
 choices.forEach((b,i)=>b.onclick=()=>{answers[step]=i;saved=false;choices.forEach((btn,j)=>btn.setAttribute('aria-pressed',j===i));$('#next').disabled=false})
 $('#back').onclick=()=>move(step-1)
 $('#next').onclick=()=>move(step+1)
 icons()
}
function move(n){step=n;show();panel.querySelector('h2').focus({preventScroll:true});panel.scrollIntoView({block:'nearest'})}
const historyItems=()=>{try{return JSON.parse(localStorage.mjReports||'[]').filter(r=>r.answers.length===6&&r.answers.every(v=>[0,1,2,3].includes(v)))}catch{return []}}
function report(){
 const {counts,label}=result(answers)
 panel.innerHTML=`<div class="line"><b class="category">Your policy review</b><button id="edit">Edit answers</button></div><h2 tabindex="-1">${label}</h2><p>${counts[2]} high priority · ${counts[1]} to review · ${counts[3]} unknown · ${counts[0]} with few concerns</p>
 <p>Based on your answers only. This is a guide to what to check next. It cannot predict a YouTube decision.</p>
 ${[2,1,3,0].flatMap(n=>qs.map((q,i)=>answers[i]!==n?'':`<article><div class="line"><b>${q[0]}</b><strong class="level${n}">${labels[n]}</strong></div><p>${n===3?'You weren’t sure.':q[n+3]}</p><div>${q[6]}</div><a target="_blank" rel="noopener" href="https://support.google.com/youtube/answer/${q[7]}">YouTube guidance ↗</a></article>`)).join('')}
 <div class="line bottom"><button id="restart">New review</button><button id="print">${icon('printer')} Print / PDF</button><button id="save" class="red" ${saved?'disabled':''}>${saved?'Saved':'Save report'}</button></div>`
 $('#edit').onclick=()=>move(0)
 $('#restart').onclick=()=>{answers=[];saved=false;$('#channel').replaceChildren();$('input').value='';document.querySelectorAll('textarea,input[type=file]').forEach(t=>t.value='');$('#comparison').replaceChildren();move(0);scrollTo(0,0)}
 $('#print').onclick=()=>window.print()
 $('#save').onclick=()=>{try{localStorage.mjReports=JSON.stringify([{answers,date:Date.now()},...historyItems()].slice(0,20));saved=true;$('#save').disabled=true;$('#save').textContent='Saved'}catch{$('#save').textContent='Storage unavailable'}}
 icons()
}
$('#history').onclick=()=>{
 const rows=historyItems()
 modal('Saved reports',rows.length?'<p>Up to 20 reviews on this device. Opening a report replaces your current answers.</p>'+rows.map(r=>`<button class="past">${result(r.answers).label}<small>${new Date(r.date).toLocaleString()}</small></button>`).join('')+'<button id="erase">Clear history</button>':'<p>Complete a review and select Save report to keep it on this device.</p>')
 document.querySelectorAll('.past').forEach((b,i)=>b.onclick=()=>{answers=rows[i].answers;saved=true;dialog.close();move(6)})
 if(rows.length)$('#erase').onclick=()=>{if(confirm('Delete all saved reports?')){localStorage.removeItem('mjReports');saved=false;dialog.close();show()}}
}
$('.pair').innerHTML=['A','B'].map(n=>`<div><label>Script ${n}<textarea maxlength="75000" placeholder="Paste at least 30 words"></textarea></label><input type="file" aria-label="Load script ${n}" accept=".txt,.srt,.vtt"></div>`).join('')
document.querySelectorAll('.pair input').forEach(input=>input.onchange=async()=>{
 const f=input.files[0];if(!f)return
 if(f.size>300000)return $('#comparison').textContent='Choose a file under 300 KB.'
 const text=(await f.text()).replace(/^WEBVTT.*$|^\d+\s*$|^.*-->.*$/gm,'').trim()
 if(text.length>75000)return $('#comparison').textContent='Use an excerpt of up to 75,000 characters.'
 input.parentNode.querySelector('textarea').value=text;$('#comparison').textContent=''
})
$('.pair').oninput=()=>$('#comparison').textContent=''
$('#compare').onclick=()=>{
 const r=compare(...[...document.querySelectorAll('textarea')].map(t=>t.value))
 $('#comparison').textContent=r?`${r.percent}% of the smaller set of unique five-word phrases also appears in the other script. ${r.examples.length?'Examples include '+r.examples.join(' / ')+'. ':''}Check whether the main ideas differ. This comparison does not affect the review.`:'Use at least 26 distinct five-word phrases in each script. Try longer excerpts.'
}
show()
