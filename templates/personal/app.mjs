import { validateProfile, createLearningState, publishDailyPlan, publishDailyGames, recordFeedback, recordGameResult, getProfessionalProgress, buildPlanningContext, linkPracticeChat, startPractice, saveIllustration, updateProfile } from './core.mjs';

const VERSION='0.1.0';
const KEY='career-practice-studio:personal:v1:'+location.pathname.replace(/[^/]*\.html?$/i,'').replace(/\/$/,'');
let release={version:VERSION,releaseId:'unavailable'};
try{const r=await fetch('./release.json');if(r.ok)release=await r.json()}catch{}
const defaultLang='en';
const zone=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
const empty=()=>({format:'career-practice-personal',version:VERSION,releaseId:release.releaseId,settings:{name:'',language:defaultLang,siteLanguage:'en',localePacks:{},theme:'pastel',primary:'',secondary:'',time:'08:00',provider:'generic',model:'',background:'',goals:[]},learning:null,illustrations:{tasks:{},concepts:{}}});
let data=empty(), storageOK=true;
try{const raw=localStorage.getItem(KEY);if(raw){const saved=JSON.parse(raw);if(saved.format===data.format&&saved.version===VERSION)data={...data,...saved,settings:{...data.settings,...saved.settings}}}}catch{storageOK=false}
let themes=[], schemas={}, rules={};
try{[themes,schemas,rules]=await Promise.all(['themes.json','schemas.json','rules.json'].map(async f=>{const r=await fetch('./'+f);if(!r.ok)throw Error(f);return r.json()}))}catch{console.warn('Missing bundled release artifacts. Run template build before serving.')}
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const localeCode=value=>{try{return Intl.getCanonicalLocales(String(value).trim())[0]||''}catch{return ''}};
const activeLocale=()=>{const key=localeCode(data.settings.siteLanguage);return key&&Object.hasOwn(data.settings.localePacks||{},key)?key:'en'};
const tr=en=>{const pack=data.settings.localePacks?.[activeLocale()];const value=pack?.messages&&Object.hasOwn(pack.messages,en)?pack.messages[en]:null;return typeof value==='string'&&value.trim()?value:en};
let messageKeys=[];
try{const r=await fetch('./messages.json');if(r.ok)messageKeys=await r.json()}catch{}
function validateLocalePack(obj){
 const locale=localeCode(obj.locale);
 if(!locale||locale==='en'||!['ltr','rtl'].includes(obj.direction)||typeof obj.label!=='string'||!obj.label.trim()||obj.label.length>80||!obj.messages||typeof obj.messages!=='object'||Array.isArray(obj.messages)||!messageKeys.length)throw Error(tr('Invalid language pack.'));
 if(Object.keys(obj.messages).length!==messageKeys.length||messageKeys.some(key=>!Object.hasOwn(obj.messages,key)||typeof obj.messages[key]!=='string'||!obj.messages[key].trim()||obj.messages[key].length>Math.max(2000,key.length*5)))throw Error(tr('Language pack must translate every English message.'));
 return {locale,label:obj.label,direction:obj.direction,messages:Object.fromEntries(messageKeys.map(key=>[key,obj.messages[key]]))};
}
function localePrompt(locale){
 if(!localeCode(locale)||localeCode(locale)==='en')throw Error(tr('Enter a valid non-English language code, such as fr or es.'));
 return 'Translate the Career Practice Studio interface into '+localeCode(locale)+'. Return JSON only with this exact structure: {"type":"locale","locale":"'+localeCode(locale)+'","label":"native language name","direction":"ltr or rtl","messages":{...}}. Translate each value, preserving technical meaning. Copy each English key exactly. Do not omit keys, add markup, or translate identifiers. English message keys: '+JSON.stringify(messageKeys);
}
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const nl=v=>esc(v);
const uuid=()=>crypto.randomUUID?.()??Date.now()+'-'+Math.random().toString(36).slice(2);
const asArray=v=>Array.isArray(v)?v:[];
const dateToday=()=>{try{const a=new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:data.learning?.profile?.timezone||zone}).formatToParts(new Date());return ['year','month','day'].map(t=>a.find(i=>i.type===t)?.value).join('-')}catch{return new Date().toISOString().slice(0,10)}};
const dateDisplay=d=>{try{return new Intl.DateTimeFormat(activeLocale(),{dateStyle:'full',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'))}catch{return d}};
const dateWeekday=d=>['SU','MO','TU','WE','TH','FR','SA'][new Date(d+'T12:00:00Z').getUTCDay()];
const defaultDays=()=>zone==='Asia/Jerusalem'?['SU','MO','TU','WE','TH']:['MO','TU','WE','TH','FR'];
const domainName=v=>data.learning?.profile?.domains?.find(d=>d.id===v)?.name||v;
const allPlans=()=>Object.values(data.learning?.plans||{}).sort((a,b)=>b.day.localeCompare(a.day));
const allTasks=()=>allPlans().flatMap(x=>x.tasks);
const allGames=()=>Object.values(data.learning?.games||{}).sort((a,b)=>b.day.localeCompare(a.day)).flatMap(x=>x.questions);
const taskById=id=>allTasks().find(t=>t.id===id);
const gameById=id=>allGames().find(t=>t.id===id);
const stateText=s=>({not_started:tr('Not started'),in_progress:tr('In progress'),needs_retry:tr('Try again'),completed:tr('Completed'),independent:tr('Independent'),needs_reinforcement:tr('Needs reinforcement'),learned_recently:tr('Recently learned'),not_assessed:tr('Not assessed'),reported:tr('Reported experience'),independent_mastery:tr('Independent mastery'),independent_practice:tr('Independent practice'),learned:tr('Recently learned'),needs_review:tr('Needs reinforcement'),recognition_only:tr('Recognition only'),demonstrated:tr('Demonstrated'),unassessed:tr('Not assessed')}[s]||s);
const safeURL=v=>{try{const u=new URL(String(v));return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password?u.href:''}catch{return ''}};
const validImage=v=>typeof v==='string'&&/^data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(v)&&v.length<=1_500_000;
function save(){try{localStorage.setItem(KEY,JSON.stringify(data));storageOK=true}catch{storageOK=false}$('#storage-status').textContent=storageOK?tr('Stored on this device'):tr('Storage failed — export now')}
let timer;
function toast(s){clearTimeout(timer);$('#toast').textContent=s;$('#toast').hidden=false;timer=setTimeout(()=>{$('#toast').hidden=true},5000)}
function fail(e){toast(e?.message||String(e))}
function page(){return ['today','tasks','games','concepts','progress','projects','settings'].includes(location.hash.slice(1))?location.hash.slice(1):data.learning?'today':'settings'}
function navigate(p){location.hash=p;$('.shell').classList.remove('menu-open');$('#nav-toggle').setAttribute('aria-expanded','false');render()}
const navItems=()=>[['today','⌂',tr('Today')],['tasks','≡',tr('Tasks')],['games','◇',tr('Games')],['concepts','◫',tr('Glossary')],['progress','◴',tr('Progress')],['projects','▣',tr('Projects')],['settings','⚙',tr('Settings')]];
function themeStyle(){
 const t=themes.find(x=>x.id===data.settings.theme)||themes[0];if(!t)return;
 const c=t.colors, dark=t.id==='dark-tech', r=document.documentElement;
 const brand=/^#[0-9a-f]{6}$/i.test(data.settings.primary)?data.settings.primary:c.primary;
 const secondary=/^#[0-9a-f]{6}$/i.test(data.settings.secondary)?data.settings.secondary:c.secondary;
 const rgb=brand.slice(1).match(/../g)?.map(x=>parseInt(x,16))||[100,100,100];
 const l=rgb.map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
 const values={'--bg':c.background,'--surface':c.surface,'--surface-soft':`color-mix(in srgb,${secondary} ${dark?20:35}%,${c.surface})`,'--text':c.text,'--muted':`color-mix(in srgb,${c.text} 73%,${c.surface})`,'--brand':brand,'--brand-strong':dark?c.text:`color-mix(in srgb,${brand} 65%,${c.text})`,'--brand-light':`color-mix(in srgb,${secondary} ${dark?20:58}%,${c.surface})`,'--accent':secondary,'--border':`color-mix(in srgb,${c.text} ${dark?24:13}%,${c.surface})`,'--positive':dark?'#93e0b6':'#27764f','--negative':dark?'#ffb9bf':'#a13d50','--button-text':l>.179?'#101010':'#ffffff','--shadow':dark?'0 8px 28px #0002':'0 8px 28px #2d224609'};
 for(const [k,v] of Object.entries(values))r.style.setProperty(k,v);
 r.style.colorScheme=dark?'dark':'light';
}
const btn=(label,action,cls='secondary',id='')=>`<button type="button" class="${cls}" data-action="${esc(action)}"${id?' data-id="'+esc(id)+'"':''}>${esc(label)}</button>`;
function render(){
 document.documentElement.lang=activeLocale();document.documentElement.dir=data.settings.localePacks?.[activeLocale()]?.direction==='rtl'?'rtl':'ltr';
 themeStyle();
 const p=page(),items=navItems();
 $('#brand-name').textContent=data.settings.name||tr('Career Practice');
 $('#brand-subtitle').textContent=tr('Your own pace.');
 document.title=(data.settings.name||tr('Career Practice'))+' · '+items.find(x=>x[0]===p)[2];
 $('#nav').innerHTML=items.map(([id,icon,label])=>`<a href="#${id}" ${p===id?'aria-current="page"':''}><span class="nav-icon" aria-hidden="true">${icon}</span>${esc(label)}</a>`).join('');
 $('#page-heading').textContent=items.find(x=>x[0]===p)[2];
 $('#date-label').textContent=dateDisplay(dateToday());
 $('#header-import').textContent=tr('Import data');
 $('#storage-status').textContent=storageOK?tr('Stored on this device'):tr('Storage failed — export now');
 $('#nav-toggle').setAttribute('aria-label',tr('Open menu'));
 $('.skip').textContent=tr('Skip to content');
 $('.sidebar').setAttribute('aria-label',tr('Navigation'));
 $('.brand').setAttribute('aria-label',tr('Career Practice Studio'));
 $('#dialog-close').setAttribute('aria-label',tr('Close'));
 if(!data.learning&&p!=='settings'){ $('#main').innerHTML=emptyBlock(tr('Set up your personal workspace'),tr('Choose your topics, preferences and goals. You can also import a profile created by AI.'),btn(tr('Get started'),'navigate','primary','settings')+btn(tr('Import profile'),'import'));return}
 ({today:renderToday,tasks:renderTasks,games:renderGames,concepts:renderConcepts,progress:renderProgress,projects:renderProjects,settings:renderSettings}[p])();
}
function emptyBlock(title,desc,actions=''){return `<div class="empty"><h2>${esc(title)}</h2><p>${esc(desc)}</p>${actions?'<div class="actions">'+actions+'</div>':''}</div>`}
function heading(t,d=''){return `<div class="section-title"><div><h1>${esc(t)}</h1>${d?'<p class="muted">'+esc(d)+'</p>':''}</div></div>`}
function renderToday(){
 const today=dateToday(),plan=data.learning.plans?.[today],tasks=plan?.tasks||[],games=data.learning.games?.[today]?.questions||[];
 const done=tasks.filter(x=>x.status==='completed').length;
 const rest=!data.learning.profile.practiceWeekdays.includes(dateWeekday(today));
 $('#main').innerHTML=`<section class="hero"><span class="eyebrow">${esc(dateDisplay(today))}</span><h1>${esc(tr('A little progress today.'))}</h1><p>${esc(rest?tr('Today is a rest day. Nothing is owed.'):tr('Choose one exercise or a quick game. There is no obligation to finish everything.'))}</p><div class="actions">${!rest&&(!plan||!games.length)?btn(tr('Prepare today’s plan'),'plan','primary'):''}${games.length?btn(tr('Play a game'),'navigate','primary','games'):''}${btn(tr('Import data'),'import')}</div></section><div class="stat-row"><div class="stat"><strong>${tasks.length}</strong><small>${esc(tr('Today’s exercises'))}</small></div><div class="stat"><strong>${done}</strong><small>${esc(tr('Completed today'))}</small></div><div class="stat"><strong>${games.length}</strong><small>${esc(tr('Quick questions'))}</small></div></div><section><div class="section-title"><h2>${esc(tr('Today’s practice'))}</h2>${plan?btn(tr('All tasks'),'navigate','ghost','tasks'):''}</div>${tasks.length?'<div class="cards">'+tasks.map(taskCard).join('')+'</div>':emptyBlock(rest?tr('Enjoy your rest'):tr('No plan yet'),rest?tr('Your previous learning is saved.'):tr('Ask your AI assistant to create your personal plan, then import its JSON response.'),!rest?btn(tr('Copy plan prompt'),'plan','primary'):'')}</section>`;
}
function taskCard(t){
 const slot={A:tr('5–10 min'),B:tr('10–15 min'),C:tr('20–25 min'),D:tr('45–60 min')}[t.slot]||'';
 const img=data.learning.illustrations?.['task:'+t.id]?.src;
 const linked=safeURL(data.learning.chatLinks?.[t.id]);
 return `<article class="card task-card"><div class="task-top"><span class="slot">${esc(t.slot)}</span><span class="badge ${t.status==='completed'?'complete':t.status==='needs_retry'?'retry':''}">${esc(stateText(t.status))}</span></div><div class="meta"><span>${esc(slot)}</span>· <span>${esc(domainName(t.domain))}</span></div>${validImage(img)?`<img class="illustration" src="${esc(img)}" alt="${esc(t.title)}">`:''}<h3>${esc(t.title)}</h3><p>${nl(t.summary||t.prompt)}</p><div class="actions">${btn(linked?tr('Open practice'):t.status==='not_started'?tr('Start practice'):tr('Continue practice'),'practice','primary',t.id)}${btn(tr('Details'),'task-detail','secondary',t.id)}</div></article>`;
}
function renderTasks(){
 const plans=allPlans();
 $('#main').innerHTML=heading(tr('Practice history'),tr('Return to any exercise when it suits you. No overdue tasks.'))+(plans.length?plans.map(p=>`<section><div class="section-title"><h2>${esc(dateDisplay(p.day))}</h2></div><div class="cards">${p.tasks.map(taskCard).join('')}</div></section>`).join(''):emptyBlock(tr('No exercises yet'),tr('Generate your first daily plan.'),btn(tr('Prepare plan'),'plan','primary')));
}
function taskDetails(id){
 const t=taskById(id);if(!t)return;
 const entries=Object.values(data.learning.feedback||{}).filter(e=>e.taskId===id);
 const link=safeURL(data.learning.chatLinks?.[id]);
 openDialog(t.title,`<div class="meta">${esc(domainName(t.domain))} · ${esc(stateText(t.status))}</div><p class="prompt-text">${nl(t.prompt)}</p>${t.code?'<pre>'+esc(t.code)+'</pre>':''}<div><h3>${esc(tr('Practice history'))}</h3>${entries.length?'<div class="list">'+entries.map(e=>`<div class="list-item"><div class="main-content"><strong>${esc(e.answer)}</strong><p class="muted">${esc(e.feedback)}</p><small>${esc(e.independence)}</small></div></div>`).join('')+'</div>':'<p class="muted">'+esc(tr('No feedback saved yet.'))+'</p>'}</div><form id="chat-link-form" data-taskid="${esc(id)}"><label class="field">${esc(tr('Verified conversation URL (optional)'))}<input type="url" name="url" value="${esc(link)}" placeholder="https://…"><small>${esc(tr('Paste the actual URL after opening the conversation. No link is guessed.'))}</small></label><div class="actions" style="margin-top:10px"><button class="secondary" type="submit">${esc(tr('Save link'))}</button>${btn(tr('Copy practice prompt'),'copy-practice','primary',id)}</div></form>`);
}
function practicePrompt(t){
 const clean={id:t.id,title:t.title,domain:t.domain,prompt:t.prompt,criteria:t.criteria,code:t.code,skillIds:t.skillIds};
 const prior=Object.values(data.learning.feedback||{}).filter(e=>e.taskId===t.id);
 return tr('Act as my practice coach.')+'\n'+
 'Follow these rules: Present the task without any solution. Wait for my response. Ask one question at a time; if partial or incorrect give one focused hint only. Accept valid alternatives and different response formats when supported. Give full answers only if requested. Do not grade numerically. Never infer a gap from an unasked or unanswered criterion. Distinguish independent, hint-assisted, explanation and external help. Do not modify my real project. Mark completed only if all criteria met, or I explicitly requested a full explanation and demonstrated understanding. After each response give concise human feedback, then include a valid JSON feedback envelope that I can import into my personal dashboard. Use new stable entryId per exchange and same id on retries. No new tasks or illustrations.\n'+
 JSON.stringify({task:clean,prior,skills:data.learning.profile.skills,language:data.settings.language,feedbackEnvelope:{type:'feedback',entries:[{entryId:'unique-id',taskId:t.id,kind:'attempt',answer:'learner actual answer',feedback:'actual feedback',independence:'unknown',status:'in_progress',strengths:[],gaps:[]}]}},null,2)+'\nFeedback schema:\n'+JSON.stringify(schemas.$defs?.feedback||{},null,2)+'\nObservation schema:\n'+JSON.stringify(schemas.$defs?.observation||{},null,2);
}
function planPrompt(){
 const day=dateToday(); if(!data.learning)throw Error(tr('Create a profile first.'));
 if(!data.learning.profile.practiceWeekdays.includes(dateWeekday(day)))throw Error(tr('Today is a rest day.'));
 const context=buildPlanningContext(data.learning,day);
 if(context.alreadyPublished&&context.gamesAlreadyPublished)throw Error(tr('Today already has tasks and games.'));
 return tr('Prepare a new learning day for me in my personal dashboard.')+'\nGenerate ONLY missing data for this date. Use my real topics, goals, skills and evidence. No debt for rest days. No duplicated tasks or game prompts, and no task solutions. Create four A–D tasks (5–10,10–15,20–25,45–60 minutes) with concise prompt and success criteria and 2–4 distinct concepts; choose suitable work simulations. If no games exist yet, create 10–15 brief varied quiz, bug, fill, truefalse, order, match, flash or scenario questions with explanations; target 40% reinforce, 30% practice, 30% new, independent topic weights. Game domain IDs, skill IDs, all answers validated. Use current credible sources only if actual live browsing is available; don’t claim research otherwise. Do not overwrite existing plans/games. If useful skills are not yet registered, include newSkills:[{id,name,reported:false}] in the envelope and ensure tasks refer only to existing or new registered IDs. Return ONLY valid JSON shaped {type:"daily",newSkills:[],plan:{day,tasks:[]},games:{day,questions:[]}}; omit plan/games when already exists. Here are context, rules, schemas:\n'+JSON.stringify({day,existingPlan:!!data.learning.plans?.[day],existingGames:!!data.learning.games?.[day],context,background:data.settings.background,language:data.settings.language,providerPreference:data.settings.provider,modelPreference:data.settings.model,rules,schemas:schemas.$defs},null,2);
}
let gameIndex=0;
let gameDrafts=new Map();
function shuffle(a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}if(b.length>1&&b.every((v,i)=>v===a[i]))b.push(b.shift());return b}
function gameDraft(g){
 if(!gameDrafts.has(g.id))gameDrafts.set(g.id,{options:shuffle(g.options||[]),order:shuffle(g.steps||[]),pairs:shuffle((g.pairs||[]).map(p=>p.definition)),matching:{},choice:'',revealed:false,answered:false});
 return gameDrafts.get(g.id);
}
function renderGames(){
 const questions=allGames();
 if(!questions.length){$('#main').innerHTML=heading(tr('Quick games'))+emptyBlock(tr('Nothing to play yet'),tr('Import a daily game batch created by your assistant.'),btn(tr('Prepare today’s plan'),'plan','primary'));return}
 if(gameIndex>=questions.length)gameIndex=0;
 const g=questions[gameIndex],d=gameDraft(g);
 const recent=Object.values(data.learning.gameAttempts||{}).filter(x=>x.gameId===g.id).at(-1);
 const answered=d.answered;
 let controls='';
 if(g.kind==='order'){
  controls=`<div class="list">${d.order.map((v,i)=>`<div class="order-row"><span>${esc(v)}</span><button class="icon-button" data-action="move-up" data-id="${i}" ${i===0||answered?'disabled':''} aria-label="${esc(tr('Move up'))}">↑</button><button class="icon-button" data-action="move-down" data-id="${i}" ${i===d.order.length-1||answered?'disabled':''} aria-label="${esc(tr('Move down'))}">↓</button></div>`).join('')}</div>`;
 }else if(g.kind==='match'){
  controls=`<div class="list">${(g.pairs||[]).map((p,i)=>`<label class="match-row"><span>${esc(p.term)}</span><select data-match="${i}" ${answered?'disabled':''}><option value="">${esc(tr('Select definition'))}</option>${d.pairs.map((v,j)=>`<option value="${j}" ${d.matching[i]===String(j)?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`).join('')}</div>`;
 }else if(g.kind==='flash'){
  controls=d.revealed?`<div class="feedback"><p>${esc(g.answer||g.explanation)}</p><p class="muted">${esc(tr('Did you remember it before revealing?'))}</p><div class="actions">${!answered?btn(tr('Remembered'),'flash-yes','primary')+btn(tr('Not yet'),'flash-no'):''}</div></div>`:btn(tr('Reveal card'),'reveal-flash','primary');
 }else{
  controls=`<div class="game-options">${d.options.map((o,i)=>`<button class="secondary ${answered&&o===g.answer?'correct':answered&&d.choice===String(i)?'incorrect':d.choice===String(i)?'selected':''}" data-action="game-choice" data-id="${i}" ${answered?'disabled':''}>${esc(o)}</button>`).join('')}</div>`;
 }
 $('#main').innerHTML=heading(tr('Quick games'),tr('Practise recognition and understanding. No numerical rating.'))+`<article class="card"><div class="task-top"><span class="badge">${esc(domainName(g.domain))} · ${esc(g.kind)}</span><small>${gameIndex+1} / ${questions.length}</small></div><div class="progress-bar"><i style="width:${((gameIndex+1)/questions.length*100).toFixed(2)}%"></i></div><h2 class="prompt-text">${esc(g.prompt)}</h2>${g.code?'<pre>'+esc(g.code)+'</pre>':''}${controls}${answered?`<div class="feedback"><strong>${esc(d.correct?tr('Correct'):tr('A chance to learn'))}</strong><p>${esc(g.explanation)}</p></div>`:g.kind!=='flash'?btn(tr('Check answer'),'check-game','primary'):''}${recent&&!answered?'<small>'+esc(tr('Previously attempted'))+'</small>':''}<div class="actions">${btn(tr('Previous'),'prev-game')}${btn(tr('Next'),'next-game')}${answered?btn(tr('Try again'),'retry-game','ghost'):''}</div></article>`;
}
function submitGame(g,d,override){
 let answer,correct;
 if(g.kind==='order'){answer=d.order;correct=JSON.stringify(answer)===JSON.stringify(g.steps)}
 else if(g.kind==='match'){if(Object.keys(d.matching).length!==g.pairs.length||Object.values(d.matching).some(v=>v===''))throw Error(tr('Match every term first.'));answer=g.pairs.map((p,i)=>({term:p.term,definition:d.pairs[Number(d.matching[i])]}));correct=answer.every((p,i)=>p.definition===g.pairs[i].definition)}
 else if(g.kind==='flash'){answer=override?'self-reported remembered':'self-reported not remembered';correct=!!override}
 else {if(d.choice==='')throw Error(tr('Choose an answer first.'));answer=d.options[Number(d.choice)];correct=answer===g.answer}
 data.learning=recordGameResult(data.learning,{entryId:uuid(),gameId:g.id,correct,answer,timestamp:new Date().toISOString()});
 d.answered=true;d.correct=correct;save();render();
}
function renderConcepts(search=''){
 const concepts=Object.entries(data.learning.glossary||{}).filter(([,c])=>!search||(c.term+' '+c.explanation).toLowerCase().includes(search.toLowerCase()));
 $('#main').innerHTML=heading(tr('Glossary'),tr('Concept explanations appear with new exercises.'))+`<label class="field">${esc(tr('Search concepts'))}<input id="concept-search" type="search" value="${esc(search)}"></label>`+(concepts.length?'<div class="cards three">'+concepts.map(([key,c])=>{const img=data.learning.illustrations?.['concept:'+key]?.src;return `<article class="card concept-card">${validImage(img)?'<img class="illustration" src="'+esc(img)+'" alt="'+esc(c.term)+'">':''}<h3>${esc(c.term)}</h3><p>${esc(c.explanation)}</p></article>`}).join('')+'</div>':emptyBlock(tr('No concepts found'),tr('Concepts will appear when a new plan is imported.')));
}
function renderProgress(){
 const p=getProfessionalProgress(data.learning).profile||{};
 const groups=[[tr('Demonstrated strengths'),p.strengths],[tr('Areas to strengthen'),p.focus],[tr('Skills map'),p.skills]];
 $('#main').innerHTML=heading(tr('Professional progress'),tr('Evidence, not scores. Unanswered exercises do not count as weaknesses.'))+
 groups.map(([title,list])=>`<section><h2 style="margin-bottom:12px">${esc(title)}</h2>${asArray(list).length?'<div class="card list">'+list.map(v=>`<div class="list-item"><div class="main-content"><strong>${esc(v.name||v.skillId||v.id)}</strong><p>${esc(v.conclusion||v.text||'')}</p></div><span class="badge">${esc(stateText(v.state||''))}</span></div>`).join('')+'</div>':emptyBlock(tr('Not enough evidence yet'),tr('Your assessment will update after saved feedback.'))}</section>`).join('');
}
function renderProjects(){
 const projects=asArray(data.learning.profile.projects);
 $('#main').innerHTML=heading(tr('My projects'),tr('Use real projects in your learning, without changing them.'))+`<form id="project-form" class="card"><div class="form-grid"><label class="field">${esc(tr('Project name'))}<input required name="name"></label><label class="field">${esc(tr('Project URL (optional)'))}<input type="url" name="url" placeholder="https://"></label><label class="field full">${esc(tr('Brief project context'))}<textarea name="description"></textarea></label></div><div class="actions"><button type="submit" class="primary">${esc(tr('Add project'))}</button></div></form>`+(projects.length?'<div class="cards">'+projects.map((p,i)=>`<article class="card"><h3>${esc(p.name||p.title||tr('Project'))}</h3><p>${esc(p.description||'')}</p><div class="actions">${safeURL(p.url)?'<a class="secondary" target="_blank" rel="noopener noreferrer" href="'+esc(safeURL(p.url))+'">'+esc(tr('Open project'))+'</a>':''}${btn(tr('Remove'),'remove-project','ghost',i)}</div></article>`).join('')+'</div>':'');
}
function settingsForm(){
 const p=data.learning?.profile||{};
 const s=data.settings;
 const weekdays=Array.isArray(p.practiceWeekdays)?p.practiceWeekdays:defaultDays();
 const dayPairs=[['SU',tr('Sun')],['MO',tr('Mon')],['TU',tr('Tue')],['WE',tr('Wed')],['TH',tr('Thu')],['FR',tr('Fri')],['SA',tr('Sat')]];
 const providers=[['generic',tr('Other / desktop AI')],['chatgpt','ChatGPT / Codex'],['claude','Claude / Cowork'],['gemini','Gemini CLI'],['cursor','Cursor'],['copilot','GitHub Copilot']];
 const domainText=asArray(p.domains).map(d=>d.name+' | '+d.weight).join('\n');
 return `<form id="settings-form" class="card"><h2>${esc(tr('Professional profile'))}</h2><div class="form-grid"><label class="field">${esc(tr('Your site name'))}<input name="name" value="${esc(s.name)}" placeholder="${esc(tr('My learning space'))}"></label><label class="field">${esc(tr('Learning content language'))}<input required name="language" value="${esc(s.language)}" placeholder="en"><small>${esc(tr('Language for generated learning content (e.g. en, es, fr).'))}</small></label><label class="field full">${esc(tr('Professional background'))}<textarea name="background" placeholder="${esc(tr('Experience, target role, context…'))}">${esc(s.background)}</textarea></label><label class="field full">${esc(tr('Training goals (one per line)'))}<textarea name="goals">${esc(asArray(p.goals||s.goals).join('\n'))}</textarea></label><label class="field full">${esc(tr('Topics and relative weight'))}<textarea required name="domains" placeholder="${esc(tr('Topic name | 50\nAnother topic | 50'))}">${esc(domainText)}</textarea><small>${esc(tr('One topic per line. You can omit every weight to distribute equally. Weights must total 100 when specified.'))}</small></label><label class="field full">${esc(tr('Known or reported skills (one per line)'))}<textarea name="skills">${esc(asArray(p.skills).map(v=>v.name).join('\n'))}</textarea><small>${esc(tr('Listed experience is not proof of independent mastery.'))}</small></label></div><h2>${esc(tr('Schedule and AI provider'))}</h2><div class="form-grid"><label class="field">${esc(tr('Time zone'))}<input required name="timezone" value="${esc(p.timezone||zone)}"></label><label class="field">${esc(tr('Preferred time'))}<input type="time" name="time" value="${esc(s.time)}"><small>${esc(tr('Local mode does not run scheduled jobs.'))}</small></label><div class="field full"><span>${esc(tr('Practice days'))}</span><div class="days">${dayPairs.map(([val,l])=>`<label><input type="checkbox" name="days" value="${val}" ${weekdays.includes(val)?'checked':''}>${esc(l)}</label>`).join('')}</div></div><label class="field">${esc(tr('AI platform'))}<select name="provider">${providers.map(([id,x])=>`<option value="${id}" ${s.provider===id?'selected':''}>${esc(x)}</option>`).join('')}</select></label><label class="field">${esc(tr('Preferred model (optional)'))}<input name="model" value="${esc(s.model)}" placeholder="${esc(tr('Choose in your own AI account'))}"></label></div><div class="actions"><button class="primary" type="submit">${esc(data.learning?tr('Save profile'):tr('Create my workspace'))}</button>${btn(tr('Copy AI setup prompt'),'profile-prompt')+btn(tr('Import AI profile'),'import')}</div></form>`;
}
function localeSettings(){
 const packs=data.settings.localePacks||{};
 return `<section class="card"><h2>${esc(tr('Site language'))}</h2><p class="muted">${esc(tr('Choose the interface language separately from the learning content language. English is built in; install a language pack for any other language.'))}</p><form id="locale-form" class="form-grid"><label class="field">${esc(tr('Interface language'))}<select name="locale"><option value="en" ${activeLocale()==='en'?'selected':''}>English</option>${Object.entries(packs).filter(([k])=>k!=='en').map(([k,v])=>`<option value="${esc(k)}" ${activeLocale()===k?'selected':''}>${esc(v.label||k)}</option>`).join('')}</select></label><div class="actions"><button type="submit" class="secondary">${esc(tr('Apply language'))}</button></div></form><form id="locale-request" class="form-grid"><label class="field">${esc(tr('Add another language (language code)'))}<input name="requestedLocale" placeholder="es" required></label><div class="actions"><button class="secondary" type="submit">${esc(tr('Copy language pack prompt'))}</button>${btn(tr('Import language pack'),'import')}</div></form></section>`;
}
function renderSettings(){
 const s=data.settings;
 $('#main').innerHTML=heading(tr('Make it yours'),tr('Choose your professional goals, theme and learning preferences.'))+settingsForm()+localeSettings()+`<section class="card"><h2>${esc(tr('Theme'))}</h2><div class="themes">${themes.map(t=>`<button class="theme-option" data-action="theme" data-id="${esc(t.id)}" aria-pressed="${s.theme===t.id}"><span class="swatch">${[t.colors.background,t.colors.primary,t.colors.secondary,t.colors.text].map(c=>'<i style="background:'+esc(c)+'"></i>').join('')}</span><strong>${esc(tr(t.name))}</strong></button>`).join('')}</div><form id="colors-form" class="form-grid"><label class="field">${esc(tr('Primary color (hex)'))}<input name="primary" pattern="#[0-9A-Fa-f]{6}" value="${esc(s.primary)}" placeholder="#78569e"></label><label class="field">${esc(tr('Secondary color (hex)'))}<input name="secondary" pattern="#[0-9A-Fa-f]{6}" value="${esc(s.secondary)}" placeholder="#e5d4ef"></label><div class="actions"><button type="submit" class="secondary">${esc(tr('Apply colors'))}</button></div></form></section><section class="card"><h2>${esc(tr('Your data'))}</h2><p class="muted">${esc(tr('This template stores data in this browser only. Export backups regularly. It does not send prompts or run AI automatically.'))}</p><div class="notice">${esc(tr('Workspace release'))}: ${esc(data.releaseId||'unknown')} · ${esc(tr('App release'))}: ${esc(release.releaseId||'unknown')}</div><div class="actions">${btn(tr('Export backup'),'export','primary')}${btn(tr('Import data'),'import')}${btn(tr('Delete local data'),'reset','ghost')}</div></section>`;
}
function parseDomains(v,old=[]){
 const lines=v.split('\n').map(x=>x.trim()).filter(Boolean);
 if(!lines.length)throw Error(tr('At least one topic is required.'));
 const rows=lines.map(line=>{const [name,weight]=line.split('|');return {name:name.trim(),weight:weight?.trim()?Number(weight):null}});
 if(rows.some(r=>!r.name||r.weight!==null&&(!Number.isFinite(r.weight)||r.weight<0||r.weight>100)))throw Error(tr('Invalid topic or weight.'));
 const any=rows.some(r=>r.weight!==null);
 if(any&&rows.some(r=>r.weight===null))throw Error(tr('Specify all weights, or none.'));
 if(any&&Math.abs(rows.reduce((a,r)=>a+r.weight,0)-100)>.00001)throw Error(tr('Topic weights must total 100.'));
 if(new Set(rows.map(r=>r.name.toLowerCase())).size!==rows.length)throw Error(tr('Topics must be unique.'));
 return rows.map((r,i)=>({id:old.find(d=>d.name.toLowerCase()===r.name.toLowerCase())?.id||'domain-'+uuid(),name:r.name,weight:any?r.weight:i===rows.length-1?100-Math.floor(100/rows.length)*(rows.length-1):Math.floor(100/rows.length)}));
}
function saveSettings(form){
 const f=new FormData(form),old=data.learning?.profile||{};
 const names=String(f.get('skills')||'').split('\n').map(x=>x.trim()).filter(Boolean);
 const skills=names.map(name=>old.skills?.find(s=>s.name.toLowerCase()===name.toLowerCase())||{id:'skill-'+uuid(),name,reported:true});
 // Preserve referenced skills from existing evidence and tasks, even if removed in form.
 for(const skill of old.skills||[])if(!skills.some(x=>x.id===skill.id))skills.push(skill);
 const profile={...old,language:f.get('language'),timezone:String(f.get('timezone')).trim(),practiceWeekdays:f.getAll('days'),domains:parseDomains(String(f.get('domains')),old.domains),skills,goals:String(f.get('goals')||'').split('\n').map(x=>x.trim()).filter(Boolean),projects:old.projects||[]};
 validateProfile(profile);
 data.settings={...data.settings,name:String(f.get('name')||'').trim(),language:profile.language,time:f.get('time')||'08:00',provider:f.get('provider'),model:String(f.get('model')||'').trim(),background:String(f.get('background')||'').trim(),goals:profile.goals};
 const wasNew=!data.learning;
 data.learning=data.learning?updateProfile(data.learning,profile):createLearningState(profile);
 save();if(wasNew)navigate('today');else render();toast(tr('Saved'));
}
function openDialog(title,html){$('#dialog-title').textContent=title;$('#dialog-content').innerHTML=html;const d=$('#dialog');if(!d.open)d.showModal()}
async function copyText(v){
 try{if(!navigator.clipboard)throw Error();await navigator.clipboard.writeText(v);toast(tr('Prompt copied. Paste it into your AI assistant.'))}
 catch{openDialog(tr('Copy to your AI assistant'),`<textarea readonly id="clipboard-fallback" rows="12">${esc(v)}</textarea><p>${esc(tr('Select and copy the text.'))}</p>`);$('#clipboard-fallback').select()}
}
function importDialog(){
 openDialog(tr('Import data'),`<p class="muted">${esc(tr('Paste JSON generated by AI, or select a saved backup. Existing plans and attempts will never be silently overwritten.'))}</p><form id="import-form"><label class="field">${esc(tr('JSON file'))}<input type="file" id="import-file" accept=".json,application/json"></label><label class="field">${esc(tr('Paste structured JSON'))}<textarea name="json" id="import-json" rows="12" placeholder='{"type":"daily",…}'></textarea></label><label class="field" style="display:flex;align-items:center;gap:9px;margin:10px 0"><input type="checkbox" name="replace"> ${esc(tr('I approve replacing all local data if this is a full backup'))}</label><p id="import-error" class="error" role="alert"></p><button class="primary" type="submit">${esc(tr('Validate and import'))}</button></form>`);
}
function validateBackup(obj){
 if(obj.format!==data.format||obj.version!==VERSION||!obj.settings||!obj.illustrations)throw Error(tr('Unsupported backup format/version.'));
 if(obj.learning){validateProfile(obj.learning.profile);const verified=createLearningState({...obj.learning.profile,practiceWeekdays:['SU','MO','TU','WE','TH','FR','SA'],domains:[]});
  // Validate each structural collection with the same reducers; replay history from the backup.
  let current=verified;
  for(const p of Object.values(obj.learning.plans||{}))current=publishDailyPlan(current,{...p,tasks:p.tasks.map(t=>{const {status,...rest}=t;return rest})});
  for(const g of Object.values(obj.learning.games||{}))current=publishDailyGames(current,g);
  for(const f of Object.values(obj.learning.feedback||{}))current=recordFeedback(current,f);
  for(const g of Object.values(obj.learning.gameAttempts||{}))current=recordGameResult(current,g);
  for(const [id,url] of Object.entries(obj.learning.chatLinks||{}))current=linkPracticeChat(current,id,url);
  for(const t of Object.values(obj.learning.plans||{}).flatMap(p=>p.tasks))if(t.status==='in_progress')current=startPractice(current,t.id);
  for(const art of Object.values(obj.learning.illustrations||{}))current=saveIllustration(current,{...art,verified:true});
  current=updateProfile(current,obj.learning.profile);
  current.marketResearch=Array.isArray(obj.learning.marketResearch)?structuredClone(obj.learning.marketResearch):[];
  // Reconstructed state is authoritative; saved UI metadata remains distinct.
  return {...empty(),releaseId:obj.releaseId||release.releaseId,settings:{...empty().settings,...obj.settings},illustrations:obj.illustrations,learning:current};
 }
 return {...empty(),releaseId:obj.releaseId||release.releaseId,settings:{...empty().settings,...obj.settings},illustrations:obj.illustrations};
}
function importData(obj,replace=false){
 if(!obj||typeof obj!=='object'||Array.isArray(obj))throw Error(tr('Import must be an object.'));
 if(obj.format===data.format){if(!replace)throw Error(tr('Confirm full backup replacement.'));data=validateBackup(obj);return}
 let current=data.learning,settings={...data.settings},illustrations=structuredClone(data.illustrations);
 const type=obj.type;
 if(type==='locale'){const pack=validateLocalePack(obj);data.settings={...settings,siteLanguage:pack.locale,localePacks:{...settings.localePacks,[pack.locale]:pack}};return}
 if(type==='profile'||(!type&&obj.language&&obj.domains)){
  const p=obj.profile||obj;validateProfile(p);
  if(current&&(Object.keys(current.plans).length||Object.keys(current.feedback).length||Object.keys(current.games).length)){
    // AI profile updates may add but must not discard identities used by prior plans.
    if(current.profile.skills.some(s=>!p.skills.some(x=>x.id===s.id))||current.profile.domains.some(s=>!p.domains.some(x=>x.id===s.id)))throw Error(tr('Profile update must preserve existing domain and skill IDs.'));
  }
  current=current?updateProfile(current,p):createLearningState(p);
  settings.language=p.language;
  if(typeof obj.name==='string')settings.name=obj.name;
  if(typeof obj.background==='string')settings.background=obj.background;
 }else{
  if(!current)throw Error(tr('Import or create a profile first.'));
  if(Array.isArray(obj.newSkills)&&obj.newSkills.length){const nextSkills=[...current.profile.skills];for(const skill of obj.newSkills){const old=nextSkills.find(x=>x.id===skill.id);if(old&&old.name!==skill.name)throw Error('Conflicting skill ID: '+skill.id);if(!old)nextSkills.push(skill)}current=updateProfile(current,{...current.profile,skills:nextSkills})}
  if(type==='daily'||(!type&&obj.day&&obj.tasks)||(!type&&obj.day&&obj.questions)){
   if(obj.plan)current=publishDailyPlan(current,obj.plan);else if(obj.tasks)current=publishDailyPlan(current,obj);
   if(obj.games)current=publishDailyGames(current,obj.games);else if(obj.questions)current=publishDailyGames(current,obj);
   if(!obj.plan&&!obj.games&&!obj.tasks&&!obj.questions)throw Error('Daily import contains no plan or games.');
  }else if(type==='feedback'||(!type&&obj.entryId&&obj.taskId)){
   const entries=obj.entries||[obj];if(!Array.isArray(entries)||!entries.length)throw Error('Feedback entries required.');
   for(const e of entries)current=recordFeedback(current,e);
  }else if(type==='chat-links'){
   for(const [id,url] of Object.entries(obj.links||{}))current=linkPracticeChat(current,id,url);
  }else if(type==='illustrations'){
   for(const [id,src] of Object.entries(obj.tasks||{})){if(!taskById(id)||!validImage(src))throw Error('Invalid task illustration');current=saveIllustration(current,{kind:'task',id,src,alt:taskById(id).title})}
   for(const [id,src] of Object.entries(obj.concepts||{})){if(!current.glossary[id]||!validImage(src))throw Error('Invalid concept illustration');current=saveIllustration(current,{kind:'concept',id,src,alt:current.glossary[id].term})}
  }else throw Error(tr('Unknown import type. Use locale, profile, daily, feedback, chat-links, illustrations, or a full backup.'));
 }
 data={...data,learning:current,settings,illustrations};
}
function exportData(){const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='career-practice-'+dateToday()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast(tr(tr('Backup exported')))}
function gameCurrent(){const g=allGames()[gameIndex];if(!g)throw Error(tr('No game'));return [g,gameDraft(g)]}
document.addEventListener('click',async event=>{
 const b=event.target.closest('[data-action]');if(!b)return;
 const a=b.dataset.action,id=b.dataset.id;
 try{
 switch(a){
 case 'navigate':navigate(id);break;
 case 'import':importDialog();break;
 case 'plan':await copyText(planPrompt());break;
 case 'profile-prompt':{const f=new FormData($('#settings-form'));await copyText('Act as a career practice planner. Use my background, goals, CV or projects if I provide them. Ask concise clarification questions when needed; never assume my domain or mark skills proven. Return valid JSON only after I approve the profile: {type:"profile",profile:{language,timezone,practiceWeekdays,domains:[{id,name,weight}],skills:[{id,name,reported}],goals:[],projects:[]}}. Domains must sum to 100, stable unique ASCII skill IDs, retain previous IDs on updates. User preferences: '+JSON.stringify({language:f.get('language'),siteLanguage:activeLocale(),timezone:f.get('timezone'),days:f.getAll('days'),background:f.get('background'),goals:f.get('goals'),domains:f.get('domains'),skills:f.get('skills'),existing:data.learning?.profile||null})+'\nProfile schema: '+JSON.stringify(schemas.$defs||{}));break}
 case 'task-detail':taskDetails(id);break;
 case 'copy-practice':await copyText(practicePrompt(taskById(id)));break;
 case 'practice':{const task=taskById(id);if(!task)break;if(task.status!=='completed'){data.learning=startPractice(data.learning,id);save();render()}const url=safeURL(data.learning.chatLinks?.[id]);if(url)window.open(url,'_blank','noopener,noreferrer');else await copyText(practicePrompt(task));break}
 case 'theme':data.settings.theme=id;data.settings.primary='';data.settings.secondary='';save();render();break;
 case 'export':exportData();break;
 case 'reset':if(confirm(tr('Delete all data from this browser? Export a backup first.'))){data=empty();localStorage.removeItem(KEY);gameDrafts.clear();gameIndex=0;navigate('settings');save()}break;
 case 'remove-project':{const p={...data.learning.profile,projects:asArray(data.learning.profile.projects).filter((_,i)=>i!==Number(id))};validateProfile(p);data.learning={...data.learning,profile:p};save();render();break}
 case 'prev-game':gameIndex=Math.max(0,gameIndex-1);render();break;
 case 'next-game':gameIndex=(gameIndex+1)%allGames().length;render();break;
 case 'retry-game':{const [g]=gameCurrent();gameDrafts.delete(g.id);render();break}
 case 'game-choice':{const [,d]=gameCurrent();d.choice=id;render();break}
 case 'move-up':case 'move-down':{const [,d]=gameCurrent(),i=Number(id),j=i+(a==='move-up'?-1:1);if(j>=0&&j<d.order.length)[d.order[i],d.order[j]]=[d.order[j],d.order[i]];render();break}
 case 'reveal-flash':{const [,d]=gameCurrent();d.revealed=true;render();break}
 case 'flash-yes':case 'flash-no':case 'check-game':{const [g,d]=gameCurrent();submitGame(g,d,a==='flash-yes');break}
 }
 }catch(e){fail(e)}
});
document.addEventListener('change',async e=>{
 if(e.target.id==='import-file'){const f=e.target.files[0];if(f){if(f.size>40*1024*1024){$('#import-error').textContent=tr('File too large');return}$('#import-json').value=await f.text()}}
 if(e.target.dataset.match!==undefined){const [,d]=gameCurrent();d.matching[e.target.dataset.match]=e.target.value}
});
document.addEventListener('input',e=>{if(e.target.id==='concept-search'){const pos=e.target.selectionStart;renderConcepts(e.target.value);const input=$('#concept-search');input.focus();try{input.setSelectionRange(pos,pos)}catch{}}});
document.addEventListener('submit',e=>{
 e.preventDefault();
 try{
 if(e.target.id==='settings-form'){saveSettings(e.target)}
 else if(e.target.id==='locale-form'){const f=new FormData(e.target),locale=localeCode(f.get('locale'));if(locale!=='en'&&!Object.hasOwn(data.settings.localePacks||{},locale))throw Error(tr('Install the language pack first.'));data.settings.siteLanguage=locale;save();render()}
 else if(e.target.id==='locale-request'){const f=new FormData(e.target);void copyText(localePrompt(f.get('requestedLocale'))).catch(fail)}
 else if(e.target.id==='colors-form'){const f=new FormData(e.target);data.settings.primary=String(f.get('primary'));data.settings.secondary=String(f.get('secondary'));save();render()}
 else if(e.target.id==='project-form'){const f=new FormData(e.target),p={...data.learning.profile,projects:[...asArray(data.learning.profile.projects),{id:uuid(),name:String(f.get('name')).trim(),url:safeURL(f.get('url')),description:String(f.get('description')).trim()}]};validateProfile(p);data.learning={...data.learning,profile:p};save();render()}
 else if(e.target.id==='chat-link-form'){const f=new FormData(e.target),url=safeURL(f.get('url'));if(!url)throw Error(tr('Provide a valid real conversation URL.'));data.learning=linkPracticeChat(data.learning,e.target.dataset.taskid,url);save();$('#dialog').close();render()}
 else if(e.target.id==='import-form'){const f=new FormData(e.target),text=String(f.get('json')).trim().replace(/^\x60\x60\x60(?:json)?\s*|\s*\x60\x60\x60$/gi,'');importData(JSON.parse(text),f.get('replace')==='on');gameDrafts.clear();save();$('#dialog').close();render();toast(tr(tr('Import saved')))}
 }catch(err){if(e.target.id==='import-form')$('#import-error').textContent=err.message;else fail(err)}
});
$('#header-import').addEventListener('click',importDialog);
$('#dialog-close').addEventListener('click',()=>$('#dialog').close());
$('#dialog').addEventListener('click',e=>{if(e.target===e.currentTarget)e.currentTarget.close()});
$('#nav-toggle').addEventListener('click',()=>{const open=$('.shell').classList.toggle('menu-open');$('#nav-toggle').setAttribute('aria-expanded',String(open))});
window.addEventListener('hashchange',()=>{$('.shell').classList.remove('menu-open');$('#nav-toggle').setAttribute('aria-expanded','false');render();$('#main').focus()});
render();

// Exports are used by isolated smoke tests; the document initializes on module load.
export { importData, render, renderGames, renderToday, practicePrompt, planPrompt, gameDraft, submitGame, getDataForTest };
function getDataForTest(){return structuredClone(data)}
