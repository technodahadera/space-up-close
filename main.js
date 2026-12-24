const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog'),query=new URLSearchParams(location.search)
const ic=(name)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>'
const pic=k=>window.embedded?.[k]||'art/'+k+'.webp',idNum=n=>String(n).padStart(2,'0')
const btn=(s,a,c='',label='')=>'<button class="'+c+'" data-a="'+a+'" '+(label?'aria-label="'+label+'"':'')+'>'+s+'</button>',cta=(s,a)=>btn(s+ic('arrow-left'),a,'primary wide'),round=(i,a,l)=>btn(ic(i),a,'round',l)
const image=(w,sym=false,cap='')=>'<div class="photo '+w.id+'"><img alt="'+(sym?'תצלום מהשלט':w.name)+'" src="'+pic(w.id)+'">'+(sym?'<span class="symbol">'+ic(w.icon)+'</span>':'')+(cap?'<small>'+cap+'</small>':'')+'</div>'
const storage={get(k){try{return localStorage.getItem(k)}catch{}},set(k,v){try{localStorage.setItem(k,v)}catch{}},remove(k){try{localStorage.removeItem(k)}catch{}}}
const entry=query.get('start')==='1', forced=Number(query.get('r'))
const pick=()=>1+Math.floor(Math.random()*W.length)
let route=Number.isInteger(forced)&&forced>=1&&forced<=W.length?forced:Number(storage.get('tn-self-route'))
if(!Number.isInteger(route)||route<1||route>W.length)route=pick()
const queueFor=()=>{const q=W.map((_,i)=>i).filter(i=>i!==route-1)
 for(let j=q.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[q[j],q[k]]=[q[k],q[j]]}
 return [route-1,...q]}
let key=()=>'tn-self-v1-'+route,fresh=()=>({page:'find',started:false,queue:queueFor(),done:[],answers:{}}),state,screen='home',world=()=>W[state.queue[0]],sim,sound=false,audioCtx,tm
function restore(){try{state=JSON.parse(storage.get(key()))||fresh()}catch{state=fresh()}}
restore()
// Preserve journeys already underway; a new family sees orientation before its first clue.
if(typeof state.started!=='boolean')state.started=state.page!=='find'||state.done.length>0||state.queue[0]!==route-1||Object.keys(state.answers).length>0
if(!forced)storage.set('tn-self-route',route)
storage.set(key(),JSON.stringify(state))
const choose=(a,i)=>a.slice(i).concat(a.slice(0,i))
function tone(ok=true){if(!sound)return;try{audioCtx??=new AudioContext();audioCtx.resume();(ok?[440,659,880]:[392,330]).forEach((f,i)=>{let osc=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime+i*.078;osc.frequency.value=f;osc.connect(g);g.connect(audioCtx.destination);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.052,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.35);osc.start(t);osc.stop(t+.38)})}catch{}}
function toast(s){$('#notice').textContent=s;clearTimeout(tm);tm=setTimeout(()=>$('#notice').textContent='',3300)}
const restartButton=()=>btn(ic('rotate-ccw')+' חזרה להתחלה','reset','restart-button')
let resetPending=false,previousDialog=null
function pop(title,content,confirming=false){modal.innerHTML='<div class="split dialog-head"><h3>'+title+'</h3><div class="row modal-tools">'+(confirming?'':restartButton())+round('x',confirming?'cancelReset':'close','סגירה')+'</div></div>'+content;if(!modal.open)modal.showModal()}
function requestReset(){if(resetPending)return;previousDialog=modal.open?modal.innerHTML:null;resetPending=true;pop('בטוחים שתרצו לחזור להתחלה?','<p>ההתקדמות במסע הנוכחי והתגליות ששמרתם יימחקו, ותתחילו מסע חדש ממסך קבלת הפנים.</p>'+btn('לא, המשיכו במסע','cancelReset','primary wide')+btn('כן, חזרה להתחלה','confirmed','wide'),true)}
function cancelReset(){resetPending=false;if(previousDialog!==null){modal.innerHTML=previousDialog;previousDialog=null;modal.querySelector('[data-a="reset"]')?.focus()}else{modal.close();document.querySelector('header [data-a="reset"]')?.focus()}}
modal.addEventListener('cancel',e=>{if(resetPending){e.preventDefault();cancelReset()}})
function go(p){state.started=true;state.page=p;storage.set(key(),JSON.stringify(state));render(p)}
function head(){$('header').innerHTML='<div class="brand">'+ic('orbit')+'טכנודע <small>מוזיאון המדע</small></div><div class="row">'+restartButton()+round(sound?'volume-2':'volume-x','sound',sound?'כיבוי צלילים':'הפעלת צלילים')+round('circle-help','help','איך משחקים?')+'</div>'}
const bar=()=>'<div class="bar"><span>מסלול '+idNum(route)+'</span><div class="progress">'+W.map((_,i)=>'<i class="'+(i<state.done.length?'done':'')+'"></i>').join('')+'</div>'+btn(ic('book-open')+' '+state.done.length,'journal','text','יומן תגליות')+'</div>'
const title=(k,s)=>'<div class="tag">'+k+'</div><h2 tabindex="-1">'+s+'</h2>'
const opts=(o,act)=>'<div class="choices">'+o.map((s,i)=>btn('<b>'+'אבגד'[i]+'</b>'+s,act+i)).join('')+'</div>'
const gallery=()=>'<div class="grid" id="gallery">'+W.map((w,i)=>btn('<img alt="תמונת יעד '+(i+1)+'" src="'+pic(w.id)+'"><span class="symbol">'+ic(w.icon)+'</span>','zoom'+i)).join('')+'</div>'
function album(){return '<div class="album">'+state.done.map(i=>{let w=W[i];return btn('<img alt="" src="'+pic(w.id)+'"><strong>'+w.name+'</strong>'+w.headline,'card'+i)}).join('')+'</div>'}
let order=[]
function render(p){
 disposeScene();screen=p;head();modal.close();main.className=p=='home'?'home':''
 let w=world(),n=state.done.length,i=state.queue[0],h=bar(),again=state.started
 if(p=='home')h='<div class="copy welcome-copy"><div class="kicker">שבוע החלל הישראלי · 2027</div><div class="welcome-greeting">ברוכים הבאים למוזיאון המדע!</div><h1>דברים שרואים מכאן<br><span>לא רואים משם</span></h1><p class="desc">ברחבי המוזיאון מסתתרים עשרה עולמות. צאו למסע משפחתי וגלו מה אפשר ללמוד כשמתבוננים מקרוב!</p><ol class="welcome-steps"><li>'+ic('binoculars')+'<div><b>קחו משקפת אחת למשפחה.</b><br>קראו את הרמז וחפשו את השלט המתאים במוזיאון.</div></li><li>'+ic('search')+'<div><b>מצאו את הסמל שבפינת השלט.</b><br>התבוננו במשקפת ובחרו את הסמל בטלפון.</div></li><li>'+ic('sparkles')+'<div><b>חקרו את העולם שגיליתם.</b><br>העלו השערה, השוו בין תצפיות ושמרו תגלית ביומן.</div></li></ol><p class="welcome-goal">המטרה: לאסוף 5 תגליות. רוצים עוד? המשיכו עד 10!</p><div class="actions">'+cta(again?(state.page==='end'?'ליומן המסע':'ממשיכים במסע'):'בואו נתחיל במסע!','start')+'<small class="welcome-safety">עוצרים לפני שמביטים במשקפת. בסיום מחזירים אותה לעמדת ההחזרה.</small>'+btn(ic('eye')+' התנסות ללא שלטים','demo','text wide')+'</div></div><div class="hero"><div id="hero" style="width:100%;height:100%"></div><label>SATURN · VI</label></div>'
 if(p=='find'){
 let symbols=[i,(i+2)%10,(i+5)%10,(i+7)%10];order=choose(symbols,(i*3+route+n)%4)
 h+=title('תגלית '+(n+1)+' מתוך '+(n<5?5:10),'מה רואים במשקפת?')+'<section class="panel"><div class="tag">'+ic('binoculars')+' רמז לחיפוש במוזיאון</div><h2>'+w.clue+'</h2>'+btn('רמז נוסף','hint','text')+'</section><p>הביטו במשקפת בפינת השלט. איזה סמל מצאתם?</p><div class="grid">'+order.map(k=>btn(ic(W[k].icon)+W[k].symbol,'symbol'+k)).join('')+'</div><div class="line">'+btn(ic('search')+' תצוגת השלטים','gallery','text')+(state.queue.length>1?btn(ic('route')+' עמוס כאן','skip','text'):'')+'</div><small>אחרי 5 תגליות אפשר להמשיך עד 10. עוצרים לפני שמביטים במשקפת ומורידים אותה לפני שממשיכים ללכת.</small>'
 }
 if(p=='identify'){order=choose([i,(i+3)%10,(i+6)%10],(i+route)%3);h+=title('זיהוי היעד  /  '+w.symbol,'איזה עולם מצאתם?')+image(w,true)+opts(order.map(k=>W[k].name),'identify')+'<div id="feedback" role="status"></div>'}
 if(p=='about')h+=title('היכרות עם היעד','הכירו: '+w.name)+image(w,false)+ '<section class="panel about-card"><div class="tag">'+ic('globe')+' מי אני?</div><p>'+w.about+'</p></section>'+cta('ממשיכים לשאלת החקר','toGuess')
 if(p=='guess')h+=title('השערה משפחתית',w.name)+(w.id==='mars'?'<div class="photo"><img alt="תצלום הר געש מלמעלה" src="'+pic('olympus')+'"><small>מבט מלמעלה</small></div>':image(w,false,'תצפית מרחוק'))+'<p>'+w.intro+'</p><h3>'+w.q+'</h3>'+opts(w.options,'guess')+'<small>כל השערה היא התחלה טובה. מיד נבדוק אותה יחד.</small>'
 if(p=='lab'){
 let pair=({ven:['עננים','מכ״ם'],mer:['בוקר','ערב'],jup:['התחלה','המשך'],mars:['מלמעלה','מהצד'],enc:['מלמעלה','מהצד']})[w.id]||['מרחוק','מקרוב']
 h+=title(w.name+'  /  חוקרים מקרוב',w.title)+'<p>'+w.task+'</p><div class="scene"><div id="model"></div><small id="caption">המחשה • לא בקנה מידה</small>'+(!['mars','moon','mer','eur','plu','ven'].includes(w.id)?round(motion.matches?'play':'pause','pause','הפעלה או עצירה'):'')+'</div><div class="control">'+btn(pair[0],'far')+'<input aria-label="שליטה בהמחשה" type="range" value="0" min="0" max="100">'+btn(pair[1],'near')+'</div><div class="artnote">'+({ven:'צילום ומפת מכ״ם משתי תצפיות שונות, להמחשת שיטת המיפוי.',jup:'סמני התנועה מדגימים סיבוב על גבי צילום, לא מדידה של מהירות הרוח.',mer:'האזור המסומן בתכלת מדגים מקום שעשוי להישאר מוצל.',mars:'דגם סכמטי בהגזמה אנכית.',eur:'תצלום קרח על גבי תבליט להמחשה.'}[w.id]||'גררו את המחוון או השתמשו בכפתורים כדי לשנות את נקודת המבט.')+'</div>'+(['mars','enc'].includes(w.id)?btn(ic('zoom-in')+' לתקריב מהחלל','extra','text wide'):'')+cta('מה גילינו?','discover')+btn('חזרה להשערה','backGuess','text wide')
 }
 if(p=='reveal'){
 let a=state.answers[i];h+=title(w.name+'  /  התגלית שלכם',w.headline)+image(w,false,'מבט חוזר')+'<div class="box">חשבתם שזו התשובה: '+w.options[a]+'<br><b>'+(a===w.correct?'צדקתם!':'גילינו משהו אחר!')+' '+w.options[w.correct]+'</b></div><p>'+w.fact+'</p><h3>'+w.reflect+'</h3>'+cta('שמירת כרטיס התגלית','collect')+btn('בחזרה להמחשה','lab','text wide')
 }
 if(p=='finish'||p=='end')h+=title('מסלול '+idNum(route)+'  /  '+n+' תגליות',n===10?'גיליתם את כל עשרת העולמות!':'כל הכבוד, השלמתם את המסע!')+'<p>בחרו תגלית שהפתיעה אתכם והשלימו יחד את המשפט ״בהתחלה חשבנו ש… ואז ראינו ש…״</p><div class="stick">'+(p=='finish'&&n<10?cta('ממשיכים לעולם הבא','more'):'')+(p=='finish'?btn('סיום והחזרת המשקפת','end','wide'):'<div class="box">הניחו את המשקפת בעמדת ההחזרה ליד הרול־אפ. תודה שיצאתם איתנו למסע!</div>')+'</div><br>'+album()+btn(ic('rotate-ccw')+' מסע חדש','reset','text wide')
 main.innerHTML=h;scrollTo(0,0)
 if(p=='home')sim=stage($('#hero'),'sat',true)
 else main.querySelector('h2')?.focus({preventScroll:true})
 if(p=='lab'){
 sim=stage($('#model'),w.id)
 if(!motion.matches&&!sim.fallback){
 const fly=document.createElement('div');fly.className='fly';fly.innerHTML='<img alt="" src="'+pic(w.id)+'">';$('.scene').append(fly);fly.onanimationend=()=>fly.remove()
 }
 if(sim.fallback){$('#caption').textContent='מצב תצלום • תלת־ממד אינו זמין';$('.artnote').textContent=sim.comparison?'עברו בין שתי תצפיות בעזרת הכפתורים או המחוון. אלו אינן שתי הגדלות של אותו תצלום.':'השתמשו במחוון להגדלת התמונה. אפשר להמשיך להסבר גם בלי תלת־ממד.';$('.scene button')?.remove()}
 $('input').oninput=e=>{$('.fly')?.remove();sim.set(e.target.value/100)}
 }
}
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-a]');if(!b)return
 let a=b.dataset.a,k=Number(a.match(/\d+$/)?.[0]),w=world(),i=state.queue[0]
 if(a=='close')modal.close()
 if(a=='sound'){sound=!sound;head();tone();toast(sound?'צלילים פעילים':'הצלילים כבויים')}
 if(a=='help')pop('איך משחקים?', '<p>קחו משקפת אחת למשפחה. סורקים פעם אחת בטלפון משפחתי אחד. לפי הרמז חפשו שלט, עצרו, הביטו במשקפת ובחרו בסמל שבפינה.</p><p>זהו את העולם, הכירו אותו בעזרת שני משפטים, העלו השערה ובדקו אותה. שמרו כל כרטיס תגלית ביומן הדיגיטלי. אחרי חמש תגליות תוכלו לסיים או להמשיך לעשר. אם עמוס, דלגו וחזרו בהמשך.</p><p>אין שלטים בסביבה? פתחו את תצוגת השלטים ובחרו תמונה להגדלה.</p>'+btn('הצגת מסך ההסבר (ללא איפוס)','home','text wide')+btn('מקורות וקרדיטים','sources','text wide'))
 if(a=='sources')pop('מקורות וקרדיטים','<p>תצלומים ומפות ממשימות נאס״א ושותפיה. ההמחשות הממוחשבות סכמטיות. מקורות מדעיים לפי יעד</p>'+W.map(x=>'<a target="_blank" rel="noopener" href="https://science.nasa.gov/'+x.ref+'">'+x.name+' – שאלת החקר</a><a target="_blank" rel="noopener" href="https://science.nasa.gov/'+x.aboutRef+'">'+x.name+' – היכרות</a>').join('')+'<small>NASA / JPL-Caltech / SSI / USGS / APL / SwRI / MSSS / Kinetikon Pictures • Three.js • Rubik • Lucide</small>')
 if(a=='home')render('home')


 if(a=='start'||a=='demo'){tone();if(a==='demo'&&state.page!=='find'){pop('השלטים במוזיאון',gallery());return}go(state.page);if(a=='demo'&&state.page=='find')pop('השלטים במוזיאון','<p>'+w.clue+'</p>'+gallery())}
 if(a=='gallery')pop('השלטים במוזיאון','<p>'+w.clue+'</p>'+gallery())
 if(a.startsWith('zoom'))pop('מה הסמל ליד התמונה?',image(W[k],true)+btn('בחירת סמל','close','primary wide')+btn('לכל השלטים','gallery','text wide'))
 if(a=='hint')b.outerHTML='<p class="hint">'+w.hint+'</p>'
 if(a=='skip'&&state.queue.length>1){state.queue.push(state.queue.shift());go('find');toast('התחנה תחכה לכם בהמשך')}
 if(a.startsWith('symbol')){if(i===k){tone();go('identify')}else{tone(false);b.classList.add('error');toast('חפשו שוב. '+w.hint)}}
 if(a.startsWith('identify')){if(order[k]===i){tone();go('about');toast('כל הכבוד, זיהיתם נכון!')}else{tone(false);b.disabled=true;$('#feedback').innerHTML='<p class="hint">'+w.hint+'</p>'+(document.querySelectorAll('.choices button:disabled').length>=2?cta('זהו היעד שלכם – '+w.name,'toAbout'):'')}}
 if(a=='toAbout')go('about')
 if(a=='toGuess')go('guess')
 if(a.startsWith('guess')){state.answers[i]=k;tone();go('lab')}
 if(a=='near'||a=='far'){$('.fly')?.remove();$('input').value=a=='near'?100:0;$('input').dispatchEvent(new Event('input'))}
 if(a=='pause')b.innerHTML=ic(sim.toggle()?'play':'pause')
 if(a=='discover')go('reveal')
 if(a=='lab')go('lab')
 if(a=='backGuess')go('guess')
 if(a=='collect'){tone();state.done.push(state.queue.shift());go(state.done.length>=5?'finish':'find');if(state.done.length<5)toast('נוספה תגלית ליומן • החליפו תפקידים')}
 if(a==='extra'){pop(w.title,'<div class="photo"><img src="'+pic(w.id==='enc'?'jets':'olympus')+'" alt="תקריב"></div><p>'+(w.id==='enc'?'סדקים ורכסים על אנסלדוס • NASA / JPL-Caltech / SSI':'מבט מלמעלה על אולימפוס מונס • NASA / JPL')+'</p>')}
 if(a=='journal')pop('יומן התגליות',(state.done.length?album():'<p>כאן יופיעו כרטיסי התגלית שלכם.</p>')+btn('סגירת יומן','close','text wide'))
 if(a.startsWith('card')){let x=W[k];pop(x.name,image(x)+'<h3>'+x.headline+'</h3><p>'+x.fact+'</p><p class="hint">'+x.reflect+'</p>'+btn('חזרה','close','wide'))}
 if(a=='more')go('find')
 if(a=='end')go('end')
 if(a=='reset')requestReset()
 if(a=='cancelReset')cancelReset()
 if(a=='confirmed'&&resetPending){resetPending=false;previousDialog=null;storage.remove(key());clearTimeout(tm);$('#notice').textContent='';route=(route+Math.floor(Math.random()*(W.length-1)))%W.length+1;storage.set('tn-self-route',route);try{history.replaceState(null,'','?start=1')}catch{}state=fresh();storage.set(key(),JSON.stringify(state));render('home')}
})
function stars(){let c=$('#sky'),x=c.getContext('2d'),r=Math.random;c.width=innerWidth*1.5;c.height=innerHeight*1.5;c.style.width='100%';c.style.height='100%';for(let i=0;i<c.width*c.height/2050;i++){let a=r()*c.width,b=r()*c.height,s=r()**6*1.9+.38;x.fillStyle='rgba(207,229,255,'+(.13+r()*.72)+')';x.beginPath();x.arc(a,b,s,0,Math.PI*2);x.fill();if(s>2.16){x.fillRect(a-5,b-.35,10,.7);x.fillRect(a-.35,b-5,.7,10)}}}
stars();addEventListener('resize',stars);render(entry&&state.started?state.page:'home')
