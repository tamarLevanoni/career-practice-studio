/** Provider-neutral, browser-compatible reducers. They are immutable and never call a model. */
export const VERSION = "0.1.0";
export const WEEKDAYS = ["SU","MO","TU","WE","TH","FR","SA"];
export const SLOT_DEFINITIONS = [
  {slot:"A", minMinutes:5,maxMinutes:10,type:"understand"},
  {slot:"B", minMinutes:10,maxMinutes:15,type:"diagnose"},
  {slot:"C", minMinutes:20,maxMinutes:25,type:"apply"},
  {slot:"D", minMinutes:45,maxMinutes:60,type:"deep"}
];
export const GAME_KINDS = ["quiz","bug","fill","truefalse","order","match","flash","scenario"];
export const GAME_CATEGORIES = ["reinforce","practice","new"];
export const INDEPENDENCE = ["unknown","independent","hints","explanation","external_help"];
export const STATUS = ["not_started","in_progress","needs_retry","completed"];
const own = (o,k) => Object.hasOwn(o ?? {},k);
const clone = x => structuredClone(x);
const assert = (ok,msg) => { if (!ok) throw new TypeError(msg); };
const object = (v,n) => assert(v && typeof v==="object" && !Array.isArray(v),n+" must be an object");
const array = (v,n,min=0,max=Infinity) => assert(Array.isArray(v) && v.length>=min && v.length<=max,n+" must be an array of "+min+"–"+max+" items");
const string = (v,n) => assert(typeof v==="string" && v.trim().length>0,n+" must be a non-empty string");
const oneOf = (v,opts,n) => assert(opts.includes(v),n+" must be one of "+opts.join(", "));
const norm = s => String(s).normalize("NFKC").trim().replace(/[\s\u200B]+/g," ").toLocaleLowerCase("en-US");
const key = (v,n) => { string(v,n); assert(!["__proto__","constructor","prototype"].includes(v),n+" contains reserved value"); };
const unique = (values,n) => { assert(new Set(values).size===values.length,n+" must be unique"); };
const strings = (values,n,min=0,max=Infinity) => { array(values,n,min,max); values.forEach((v,i)=>string(v,n+"["+i+"]")); unique(values.map(norm),n); };
const sortObject = v => Array.isArray(v) ? v.map(sortObject) : v && typeof v==="object" ? Object.fromEntries(Object.keys(v).sort().map(k=>[k, sortObject(v[k])])) : v;
const equal = (a,b) => JSON.stringify(sortObject(a))===JSON.stringify(sortObject(b));

function validDay(day) {
  string(day,"day");
  assert(/^\d{4}-\d{2}-\d{2}$/.test(day),"day must be YYYY-MM-DD");
  const date = new Date(day+"T00:00:00.000Z");
  assert(Number.isFinite(date.getTime()) && date.toISOString().slice(0,10)===day,"invalid calendar day");
  return date;
}
export function isPracticeDay(profile,day) {
  return profile.practiceWeekdays.includes(WEEKDAYS[validDay(day).getUTCDay()]);
}
export function localDay(timezone,at=new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA",{timeZone:timezone,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(at);
  return ["year","month","day"].map(t=>parts.find(p=>p.type===t)?.value).join("-");
}

export function defaultProfile({timezone="Asia/Jerusalem",language="en",...fields}={}) {
  return {timezone,language,practiceWeekdays:timezone==="Asia/Jerusalem"?["SU","MO","TU","WE","TH"]:["MO","TU","WE","TH","FR"],domains:[],skills:[],goals:[],projects:[],...fields};
}
export function validateProfile(profile) {
  object(profile,"profile"); string(profile.language,"language"); string(profile.timezone,"timezone");
  try { new Intl.DateTimeFormat("en-US",{timeZone:profile.timezone}); } catch { throw new TypeError("timezone must be an IANA timezone"); }
  array(profile.practiceWeekdays,"practiceWeekdays",0,7);
  profile.practiceWeekdays.forEach(v=>oneOf(v,WEEKDAYS,"weekday"));
  unique(profile.practiceWeekdays,"practiceWeekdays");
  array(profile.domains,"domains"); array(profile.skills,"skills");
  let weight = 0;
  for(const d of profile.domains){ object(d,"domain"); key(d.id,"domain.id"); string(d.name,"domain.name"); assert(Number.isFinite(d.weight) && d.weight>=0 && d.weight<=100,"domain.weight must be 0–100"); weight+=d.weight; }
  unique(profile.domains.map(d=>d.id),"domain IDs"); unique(profile.domains.map(d=>norm(d.name)),"domain names");
  assert(!profile.domains.length || Math.abs(weight-100)<1e-6,"domain weights must sum to 100");
  for(const s of profile.skills){ object(s,"skill"); key(s.id,"skill.id"); assert(/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}$/.test(s.id),"skill.id must be a stable alphanumeric code"); string(s.name,"skill.name"); if (s.aliases!==undefined) strings(s.aliases,"aliases"); if(s.reported!==undefined) assert(typeof s.reported==="boolean","skill.reported must be boolean"); }
  unique(profile.skills.map(s=>s.id),"skill IDs"); unique(profile.skills.map(s=>norm(s.name)),"skill names");
  if (profile.goals!==undefined) strings(profile.goals,"goals");
  if (profile.projects!==undefined) {array(profile.projects,"projects"); profile.projects.forEach(p=>object(p,"project"));}
  return true;
}
export function createLearningState(profile=defaultProfile()){
  validateProfile(profile);
  return {version:VERSION,profile:clone(profile),plans:{},games:{},feedback:{},gameAttempts:{},glossary:{},chatLinks:{},illustrations:{},marketResearch:[]};
}
export function updateProfile(state,profile) {
  validateProfile(profile);
  const oldIds=new Set((state.profile.skills??[]).map(s=>s.id));
  assert([...oldIds].every(id=>profile.skills.some(s=>s.id===id)),"preserve existing skill IDs when updating profile; archive rather than delete");
  return {...state,profile:clone(profile)};
}
const approvedDomain = (profile,name) => !profile?.domains?.length || profile.domains.some(d=>d.id===name || norm(d.name)===norm(name));
const registeredSkill = (profile,id) => profile?.skills?.some(s=>s.id===id);
function validateConcept(concept) {
  object(concept,"concept"); key(concept.term,"concept.term"); string(concept.explanation,"concept.explanation");
  if (concept.aliases!==undefined) strings(concept.aliases,"concept.aliases");
}
function canonicalConcept(term) { return norm(term); }
function taskView(task) {
  const {status, illustration, illustrationStatus, ...definition}=task;
  return definition;
}
function assertNewPrompts(state,prompts) {
  if (!state) return;
  const seen=new Set(Object.values(state.plans).flatMap(p=>p.tasks.map(t=>norm(t.prompt))));
  Object.values(state.games).flatMap(b=>b.questions).forEach(q=>seen.add(norm(q.prompt)));
  for(const p of prompts) assert(!seen.has(norm(p)),"duplicate prompt across saved tasks and games");
}
export function validateDailyPlan(plan,profile) {
  object(plan,"daily plan"); validDay(plan.day); if(profile) assert(isPracticeDay(profile,plan.day),"cannot publish tasks on a rest day");
  array(plan.tasks,"tasks",4,4);
  plan.tasks.forEach((task,i)=>{
    object(task,"task");
    assert(task.slot===SLOT_DEFINITIONS[i].slot,"tasks must be ordered A, B, C, D");
    assert(task.id===plan.day+"-"+task.slot,"task.id must equal day-slot");
    string(task.title,"task.title"); string(task.domain,"task.domain"); string(task.prompt,"task.prompt"); assert(approvedDomain(profile,task.domain),"task domain not in approved profile");
    strings(task.criteria,"task.criteria",1); array(task.concepts,"task.concepts",2,4); task.concepts.forEach(validateConcept);
    unique(task.concepts.map(c=>canonicalConcept(c.term)),"task concepts");
    if(task.skillIds!==undefined) {strings(task.skillIds,"skillIds"); if(profile) task.skillIds.forEach(id=>assert(registeredSkill(profile,id),"unknown skill ID "+id));}
    for(const field of ["solution","answer","correctAnswer","solutionCode"]) assert(!own(task,field),"task cannot contain solution field "+field);
  });
  unique(plan.tasks.map(t=>norm(t.prompt)),"daily task prompts");
  return true;
}
function addConcept(glossary,c) {
  const term = canonicalConcept(c.term);
  const tokens = new Set([term,...(c.aliases??[]).map(canonicalConcept)]);
  const existing=Object.entries(glossary).find(([k,v])=>tokens.has(k) || (v.aliases??[]).some(alias=>tokens.has(canonicalConcept(alias))));
  if (!existing) {
    key(term,"canonical concept term"); glossary[term]={key:term,...clone(c),illustrationStatus:"pending"};
  } else {
    const [k,v]=existing; const aliases=[...new Set([...(v.aliases??[]),c.term,...(c.aliases??[])])].filter(a=>norm(a)!==k);
    glossary[k]={...v,aliases};
  }
}
export function publishDailyPlan(state,plan) {
  object(plan,"daily plan");
  validDay(plan.day);
  if (own(state.plans,plan.day)) {
    validateDailyPlan(plan);
    const existing=state.plans[plan.day];
    assert(equal(existing.tasks.map(taskView),plan.tasks.map(taskView)),"plan already exists; no overwrite allowed");
    return state;
  }
  validateDailyPlan(plan,state.profile);
  assertNewPrompts(state,plan.tasks.map(t=>t.prompt));
  const next=clone(state);
  next.plans[plan.day]={day:plan.day,tasks:plan.tasks.map(t=>({...clone(taskView(t)),status:"not_started",illustrationStatus:"pending"}))};
  // Status and artwork are persisted separately; they do not change the original exercise.
  for(const task of plan.tasks) for(const concept of task.concepts) addConcept(next.glossary,concept);
  return next;
}
function validateGame(q,profile) {
  object(q,"game"); key(q.id,"game.id"); string(q.domain,"game.domain"); assert(approvedDomain(profile,q.domain),"game domain not in approved profile");
  string(q.prompt,"game.prompt"); string(q.explanation,"game.explanation");
  oneOf(q.kind,GAME_KINDS,"game.kind"); oneOf(q.category,GAME_CATEGORIES,"game.category");
  if(q.skillId!==undefined) {key(q.skillId,"skillId"); if(profile) assert(registeredSkill(profile,q.skillId),"unknown game skill ID");}
  if(["quiz","bug","fill","truefalse","scenario"].includes(q.kind)) {
    strings(q.options,"game.options",2); if(q.kind==="truefalse") assert(q.options.length===2,"truefalse must have two options"); string(q.answer,"game.answer"); assert(q.options.includes(q.answer),"answer must exactly match an option");
  } else if (q.kind==="order") strings(q.steps,"game.steps",2);
  else if(q.kind==="match") { array(q.pairs,"game.pairs",2); q.pairs.forEach(p=>{object(p,"pair"); string(p.term,"pair.term"); string(p.definition,"pair.definition");}); unique(q.pairs.map(p=>norm(p.term)),"match terms"); unique(q.pairs.map(p=>norm(p.definition)),"match definitions"); }
  return true;
}
export function validateGameBatch(batch,profile) {
  object(batch,"game batch"); validDay(batch.day); if(profile) assert(isPracticeDay(profile,batch.day),"cannot publish games on rest day");
  array(batch.questions,"questions",10,15); batch.questions.forEach(q=>validateGame(q,profile));
  unique(batch.questions.map(q=>q.id),"game IDs"); unique(batch.questions.map(q=>norm(q.prompt)),"game prompts");
  return true;
}
export function publishDailyGames(state,batch) {
  object(batch,"game batch");
  validDay(batch.day);
  if(own(state.games,batch.day)) {
    validateGameBatch(batch);
    assert(equal(state.games[batch.day].questions,batch.questions),"games already exist; no overwrite allowed"); return state;
  }
  validateGameBatch(batch,state.profile);
  assertNewPrompts(state,batch.questions.map(q=>q.prompt));
  const ids = new Set(Object.values(state.games).flatMap(g=>g.questions.map(q=>q.id)));
  batch.questions.forEach(q=>assert(!ids.has(q.id),"game ID is already used"));
  return {...state,games:{...state.games,[batch.day]:clone(batch)}};
}
export function getTask(state,taskId) {
  const day=String(taskId).slice(0,10);
  return state.plans[day]?.tasks.find(t=>t.id===taskId)??null;
}
function setTaskStatus(state,taskId,status){
  const task=getTask(state,taskId); assert(task,"task not found");
  if (task.status==="completed" || task.status===status) return state;
  const day=taskId.slice(0,10), next=clone(state); next.plans[day].tasks.find(t=>t.id===taskId).status=status; return next;
}
export function startPractice(state,taskId){
  const task=getTask(state,taskId); assert(task,"task not found"); return task.status==="not_started"?setTaskStatus(state,taskId,"in_progress"):state;
}
export function linkPracticeChat(state,taskId,url){
  assert(getTask(state,taskId),"task not found"); string(url,"url");
  let parsed; try{parsed=new URL(url);}catch{throw new TypeError("valid HTTPS chat URL required");}
  assert(parsed.protocol==="https:" && !parsed.username && !parsed.password,"valid HTTPS chat URL required");
  if(own(state.chatLinks,taskId)){assert(state.chatLinks[taskId]===url,"preserve existing verified chat link");return state;}
  return {...state,chatLinks:{...state.chatLinks,[taskId]:url}};
}
function normalizeObservation(v) {
  // Accept stable-code strings from the existing practice workflow as a migration path.
  if (typeof v==="string") {
    const m=v.match(/^\[([a-zA-Z0-9][a-zA-Z0-9_.-]*)\]\s+(.+)$/u);
    assert(m,"an observation string must start with exactly one [skill-id]");
    return {skillId:m[1],text:m[2]};
  }
  return v;
}
function validateObservation(v,name,profile){
  const o=normalizeObservation(v); object(o,name); key(o.skillId,name+".skillId"); string(o.text,name+".text");
  assert(!/^\[[a-zA-Z0-9][a-zA-Z0-9_.-]*\]/u.test(o.text),"each observation requires exactly one stable skill code");
  if(profile) assert(registeredSkill(profile,o.skillId),"unknown skill ID "+o.skillId+"; register it before recording evidence");
}
export function validateFeedback(entry,state) {
  object(entry,"feedback entry"); key(entry.entryId,"entryId"); key(entry.taskId,"taskId"); string(entry.answer,"answer"); string(entry.feedback,"feedback");
  oneOf(entry.kind,["attempt","hint","question","explanation","correction"],"kind"); oneOf(entry.independence,INDEPENDENCE,"independence"); oneOf(entry.status,STATUS.slice(1),"status");
  array(entry.strengths,"strengths"); array(entry.gaps,"gaps");
  for (const [name,items] of [["strength",entry.strengths],["gap",entry.gaps]]) {
    items.forEach(v=>validateObservation(v,name,state?.profile));
    unique(items.map(v=>{const o=normalizeObservation(v);return o.skillId+":"+norm(o.text);}),name+" observations");
  }
  if(entry.unassessed!==undefined) strings(entry.unassessed,"unassessed");
  if(entry.hintCount!==undefined) assert(Number.isInteger(entry.hintCount) && entry.hintCount>=0 && entry.hintCount<=1,"only one hint per response");
  const task = state?getTask(state,entry.taskId):null; if(state) assert(task,"feedback task not found");
  if(entry.status==="completed"){
    oneOf(entry.completionBasis,["criteria_met","explanation_requested_understood"],"completionBasis");
    if(entry.completionBasis==="criteria_met"){
      strings(entry.criteriaMet,"criteriaMet",1);
      if(task) assert(task.criteria.every(c=>entry.criteriaMet.includes(c)),"all success criteria must be verified before completion");
    } else {
      assert(entry.explanationRequested===true && entry.understandingConfirmed===true,"explicit explanation request and confirmed understanding required");
      assert(entry.independence==="explanation","explanation completion must be labeled explanation");
    }
  }
  return true;
}
export function recordFeedback(state,entry){
  validateFeedback(entry,state);
  const normalized={...clone(entry),strengths:entry.strengths.map(v=>clone(normalizeObservation(v))),gaps:entry.gaps.map(v=>clone(normalizeObservation(v)))};
  if(own(state.feedback,entry.entryId)){assert(equal(state.feedback[entry.entryId],normalized),"feedback idempotency conflict");return state;}
  const next={...state,feedback:{...state.feedback,[entry.entryId]:normalized}};
  return setTaskStatus(next,entry.taskId,entry.status);
}
export function getGame(state,id){
  for(const day of Object.values(state.games)){const q=day.questions.find(q=>q.id===id);if(q)return q;}return null;
}
export function evaluateGame(game,answer,flashCorrect){
  if(["quiz","bug","fill","truefalse","scenario"].includes(game.kind)) return answer===game.answer;
  if(game.kind==="order") return Array.isArray(answer) && equal(answer,game.steps);
  if(game.kind==="match"){
    if(!answer || typeof answer!=="object")return false;
    const pairs=Array.isArray(answer)?answer.map(p=>[p.term,p.definition]):Object.entries(answer);
    return pairs.length===game.pairs.length && game.pairs.every(p=>pairs.some(([term,definition])=>term===p.term&&definition===p.definition));
  }
  if(game.kind==="flash"){assert(typeof flashCorrect==="boolean","flash requires learner self-assessment");return flashCorrect;}
  throw new TypeError("unknown game kind");
}
export function recordGameResult(state,attempt){
  object(attempt,"game attempt"); key(attempt.entryId,"entryId"); key(attempt.gameId,"gameId"); assert(typeof attempt.correct==="boolean","correct must be boolean");
  const game=getGame(state,attempt.gameId); assert(game,"game not found");
  if (attempt.answer!==undefined && game.kind!=="flash") assert(evaluateGame(game,attempt.answer)===attempt.correct,"attempt.correct contradicts stored answer");
  if(own(state.gameAttempts,attempt.entryId)){assert(equal(state.gameAttempts[attempt.entryId],attempt),"game attempt idempotency conflict"); return state;}
  return {...state,gameAttempts:{...state.gameAttempts,[attempt.entryId]:clone(attempt)}};
}
const clip=(text,max=220)=>text.length>max?text.slice(0,max-1)+"…":text;
export function getProfessionalProgress(state) {
  const skillMap = Object.fromEntries(state.profile.skills.map(s=>[s.id,{id:s.id,name:s.name,state:s.reported?"reported":"not_assessed",reported:!!s.reported,conclusion:s.reported?"Reported, not yet independently demonstrated.":"",independentTasks:new Set(),recognized:0,gameAttempts:0,gameGaps:0,lastObserved:null,lastStrength:null,lastGap:null}]));
  const practice=Object.values(state.feedback);
  for (const e of practice){
    // A gap is an explicit evidence observation, not absent answer or an unasked criterion.
    for(const s of e.strengths){
      const o=normalizeObservation(s), p=skillMap[o.skillId]; if(!p)continue;
      p.lastStrength=clip(o.text); p.lastObserved=p.lastStrength;
      if(e.independence==="independent"){
        p.independentTasks.add(e.taskId);
        p.state=p.independentTasks.size>=2?"independent_mastery":"independent_practice";
      } else if(e.independence==="explanation"||e.independence==="hints"||e.independence==="external_help"){
        if(!["independent_mastery","independent_practice"].includes(p.state))p.state="learned";
      } else if(["not_assessed","reported"].includes(p.state))p.state="learned";
      p.conclusion=p.lastStrength;
    }
    for(const g of e.gaps){
      const o=normalizeObservation(g),p=skillMap[o.skillId];if(!p)continue;
      p.lastGap=clip(o.text);p.lastObserved=p.lastGap;p.conclusion=p.lastGap;p.state="needs_review";
    }
  }
  for(const a of Object.values(state.gameAttempts)){
    const game=getGame(state,a.gameId),p=game?.skillId?skillMap[game.skillId]:null;if(!p)continue;
    p.gameAttempts++;
    if(a.correct){p.recognized++; if(["not_assessed","reported"].includes(p.state)){p.state="recognition_only";p.conclusion="Recognized through a game; practical implementation not demonstrated.";} }
    else p.gameGaps++;
  }
  const assessed=Object.values(skillMap).map(p=>{const {independentTasks,...rest}=p;return {...rest,independentDemonstrations:independentTasks.size};});
  const makeSummary=p=>({skillId:p.id,name:p.name,text:p.conclusion,state:p.state});
  const strengths=assessed.filter(p=>["independent_mastery","independent_practice"].includes(p.state)).slice(-6).map(makeSummary);
  const focus=assessed.filter(p=>p.state==="needs_review").slice(-6).map(makeSummary);
  const recentExerciseTitles=Object.keys(state.plans).sort().slice(-7).flatMap(d=>state.plans[d].tasks.map(t=>t.title)).slice(-20);
  return {profile:{strengths,focus,skills:assessed},strengths,focus,skills:assessed,recentExerciseTitles,recentPractice:practice.slice(-15),gameEvidence:assessed.filter(p=>p.gameAttempts).map(p=>({skillId:p.id,recognitionCorrect:p.recognized,recognitionIncorrect:p.gameGaps,attempts:p.gameAttempts}))};
}
export function buildPlanningContext(state,day) {
  validDay(day); const p=getProfessionalProgress(state);
  const lastDays=Object.keys(state.games).sort().slice(-7);
  const categoryCounts={reinforce:0,practice:0,new:0};
  for(const d of lastDays)for(const q of state.games[d].questions)categoryCounts[q.category]++;
  return {day,practiceDay:isPracticeDay(state.profile,day),alreadyPublished:!!state.plans[day],gamesAlreadyPublished:!!state.games[day],learner:clone(state.profile),professionalProgress:p.profile,recentExerciseTitles:p.recentExerciseTitles,gameEvidence:p.gameEvidence,categoryCounts,existingPrompts:Object.values(state.plans).flatMap(p=>p.tasks.map(t=>t.prompt)).concat(Object.values(state.games).flatMap(b=>b.questions.map(q=>q.prompt))).slice(-200),marketResearch:state.marketResearch?.slice(-10)??[]};
}
export function targetCategoryCounts(total) {
  assert(Number.isInteger(total)&&total>=10&&total<=15,"game count must be 10–15");
  const targets=[.4,.3,.3].map(p=>p*total), counts=targets.map(Math.floor);
  const slots=targets.map((t,i)=>({i,frac:t-counts[i]})).sort((a,b)=>b.frac-a.frac||a.i-b.i);
  const remainder=total-counts.reduce((a,b)=>a+b,0);for(let i=0;i<remainder;i++)counts[slots[i].i]++;
  return Object.fromEntries(GAME_CATEGORIES.map((c,i)=>[c,counts[i]]));
}
export function getPendingIllustrations(state,day) {
  if(day!==undefined)validDay(day);
  const tasks=Object.values(state.plans).filter(p=>!day||p.day===day).flatMap(p=>p.tasks).filter(t=>!state.illustrations?.["task:"+t.id]).map(t=>({kind:"task",id:t.id,title:t.title,summary:t.summary??"",prompt:t.prompt}));
  const concepts=Object.values(state.glossary).filter(c=>!state.illustrations?.["concept:"+c.key]).map(c=>({kind:"concept",id:c.key,term:c.term,explanation:c.explanation}));
  return [...tasks,...concepts];
}
export function saveIllustration(state,{kind,id,src,alt,verified}){
  oneOf(kind,["task","concept"],"illustration kind"); key(id,"illustration id"); string(src,"illustration src"); string(alt,"illustration alt");
  assert(kind==="task"?!!getTask(state,id):own(state.glossary,id),"illustration target must be saved first");
  const data=/^data:image\/(?:png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/u.exec(src);
  assert((data && data[1].length<=1_398_104) || (verified===true && /^https:\/\//u.test(src)),"supply image data (max 1 MiB) or an explicitly verified HTTPS storage URL");
  const k=kind+":"+id, old=state.illustrations?.[k]; if(old){assert(old.src===src,"preserve original illustration");return state;}
  const all=Object.values(state.illustrations??{});
  assert(!all.some(x=>x.src===src),"illustration must not duplicate existing artwork");
  const next=clone(state); next.illustrations[k]={kind,id,src,alt};
  if(kind==="concept")next.glossary[id].illustrationStatus="ready";
  else next.plans[id.slice(0,10)].tasks.find(t=>t.id===id).illustrationStatus="ready";
  return next;
}
