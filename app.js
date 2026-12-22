const groups=[
 ["Morning",["Wake up on time","Morning routine + breakfast","Attend college (7:00–11:30 AM)","Lunch + proper rest"]],
 ["Afternoon",["BCA study (1.5 hours)","15-minute mind refresh: chess or Rubik’s cube",".NET learning + coding (1.5 hours)"]],
 ["Evening",["Personal work / refresh","Assignments + revision","NRB preparation (1 hour)"]],
 ["Night",["Dinner + refresh","Attend online class (8:00–9:00 PM)","Revise online class","Plan tomorrow","Personal time + sleep"]]
];
const $=id=>document.getElementById(id);
const today=()=>new Date().toISOString().slice(0,10);
const key=(k)=>`puju_${k}_${today()}`;
let checks=JSON.parse(localStorage.getItem(key('checks'))||'{}');
let timerSeconds=25*60,remaining=timerSeconds,interval=null,selectedMinutes=25;
function renderTasks(){
 const root=$('taskGroups');root.innerHTML='';
 groups.forEach(([name,items])=>{const section=document.createElement('div');section.className='group';const h=document.createElement('h3');h.textContent=name;section.append(h);
 items.forEach(item=>{const label=document.createElement('label');label.className='task'+(checks[item]?' done':'');const input=document.createElement('input');input.type='checkbox';input.checked=!!checks[item];input.addEventListener('change',()=>{checks[item]=input.checked;localStorage.setItem(key('checks'),JSON.stringify(checks));renderTasks();updateStats();renderWeek();});const span=document.createElement('span');span.textContent=item;label.append(input,span);section.append(label);});root.append(section);});
}
function updateStats(){const all=groups.flatMap(g=>g[1]),done=all.filter(x=>checks[x]).length,pct=Math.round(done/all.length*100);$('progressPercent').textContent=pct+'%';$('progressBar').style.width=pct+'%';$('taskCount').textContent=done+'/'+all.length;$('remaining').textContent=done===all.length?'Everything checked off ✨':`${all.length-done} tasks left`; $('streak').textContent=calcStreak()+' 🔥';}
function calcStreak(){let n=0,d=new Date();for(let i=0;i<365;i++){const date=new Date(d);date.setDate(d.getDate()-i);const k=`puju_checks_${date.toISOString().slice(0,10)}`;const obj=JSON.parse(localStorage.getItem(k)||'{}');if(Object.values(obj).some(Boolean))n++;else if(i>0)break;}return n;}
function startWeek(){const d=new Date();const day=(d.getDay()+6)%7;d.setDate(d.getDate()-day);return d;}
function renderWeek(){const start=startWeek(),labels=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];$('weekBars').innerHTML='';let total=0;const counts={};labels.forEach((label,i)=>{const d=new Date(start);d.setDate(start.getDate()+i);const date=d.toISOString().slice(0,10),obj=JSON.parse(localStorage.getItem(`puju_checks_${date}`)||'{}');const done=groups.flatMap(g=>g[1]).filter(x=>obj[x]).length,pct=Math.round(done/15*100);total+=done;const el=document.createElement('div');el.className='daybar';el.innerHTML=`<small>${pct}%</small><div class="bar-track"><div class="bar-fill" style="height:${pct}%"></div></div><b>${label}</b>`;$('weekBars').append(el);});const end=new Date(start);end.setDate(start.getDate()+6);$('weekRange').textContent=start.toLocaleDateString(undefined,{month:'short',day:'numeric'})+' – '+end.toLocaleDateString(undefined,{month:'short',day:'numeric'});$('focusSummary').innerHTML='';groups.forEach(([name,items])=>{const n=items.filter(x=>checks[x]).length;const row=document.createElement('div');row.className='focus-row';row.innerHTML=`<span>${name}</span><strong>${n}/${items.length}</strong>`;$('focusSummary').append(row);});}
function switchTab(id){document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===id));document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('active',p.id===id));}
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>switchTab(b.dataset.tab)));
$('resetDay').onclick=()=>{if(confirm('Clear today’s ticks?')){checks={};localStorage.setItem(key('checks'),'{}');renderTasks();updateStats();renderWeek();}};
$('datePill').textContent=new Date().toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
$('todayLabel').textContent=new Date().toLocaleDateString(undefined,{weekday:'long'}).toUpperCase();
$('winNote').value=localStorage.getItem(key('win'))||'';$('winNote').addEventListener('input',e=>localStorage.setItem(key('win'),e.target.value));
$('notesArea').value=localStorage.getItem(key('notes'))||'';$('saveNotes').onclick=()=>{localStorage.setItem(key('notes'),$('notesArea').value);$('notesStatus').textContent='Saved on this device ✓';};
function showTimer(){const m=Math.floor(remaining/60),s=remaining%60;$('timerDisplay').textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');}
function finishTimer(){clearInterval(interval);interval=null;const subject=$('focusSubject').value,mins=selectedMinutes;const logs=JSON.parse(localStorage.getItem(key('sessions'))||'[]');logs.push({subject,mins,at:Date.now()});localStorage.setItem(key('sessions'),JSON.stringify(logs));$('timerMessage').textContent='Session complete! Nice work 🌷';updateFocusMinutes();}
function updateFocusMinutes(){const logs=JSON.parse(localStorage.getItem(key('sessions'))||'[]');$('focusMinutes').textContent=logs.reduce((a,x)=>a+x.mins,0)+' min';}
document.querySelectorAll('.timer-presets button').forEach(b=>b.onclick=()=>{if(interval)return;document.querySelectorAll('.timer-presets button').forEach(x=>x.classList.remove('chosen'));b.classList.add('chosen');selectedMinutes=Number(b.dataset.min);timerSeconds=selectedMinutes*60;remaining=timerSeconds;showTimer();});
$('startTimer').onclick=()=>{if(interval)return;$('timerMessage').textContent='You’re in focus mode. One thing at a time.';interval=setInterval(()=>{remaining--;showTimer();if(remaining<=0)finishTimer();},1000);};
$('pauseTimer').onclick=()=>{clearInterval(interval);interval=null;$('timerMessage').textContent='Paused. Resume whenever you’re ready.';};
$('resetTimer').onclick=()=>{clearInterval(interval);interval=null;remaining=timerSeconds;showTimer();$('timerMessage').textContent='Timer reset.';};
$('offlineStatus').textContent=navigator.onLine?'● Ready offline':'● Offline mode';
window.addEventListener('online',()=>$('offlineStatus').textContent='● Ready offline');window.addEventListener('offline',()=>$('offlineStatus').textContent='● Offline mode');
let installPrompt;$('installBtn').classList.add('hidden');window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('installBtn').classList.remove('hidden');});$('installBtn').onclick=async()=>{if(installPrompt){installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$('installBtn').classList.add('hidden');}};
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
renderTasks();updateStats();renderWeek();showTimer();updateFocusMinutes();
