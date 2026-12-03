// @ts-nocheck
/* Imperative Goodhart-aware OST editor engine, mounted onto the React shell. */
export function initEditor(): () => void {
const ac = new AbortController();
const on = (t, ev, fn, opts = {}) => t.addEventListener(ev, fn, { ...opts, signal: ac.signal });

/* ---------- Config ---------- */
const TYPES = {
  goal:        {label:'Outcome (Goal)', icon:'fa-bullseye', sub:'', card:'bg-teal-900 border-teal-900 text-white', chip:'bg-white/15 text-teal-50', note:'text-teal-100/75', subc:'text-teal-200/80', dot:'#134e4a'},
  opportunity: {label:'Opportunity', icon:'fa-lightbulb', sub:'User need', card:'bg-white border-indigo-200', chip:'bg-indigo-50 text-indigo-700', note:'text-slate-500', subc:'text-indigo-400', dot:'#6366f1'},
  solution:    {label:'Solution', icon:'fa-puzzle-piece', sub:'What we ship', card:'bg-white border-slate-300', chip:'bg-slate-100 text-slate-700', note:'text-slate-500', subc:'text-slate-400', dot:'#334155'},
  intended:    {label:'Intended behavior', icon:'fa-circle-check', sub:'', card:'bg-emerald-50 border-emerald-300', chip:'bg-emerald-100 text-emerald-800', note:'text-emerald-900/60', subc:'', dot:'#059669'},
  dilution:    {label:'Dilution point', icon:'fa-triangle-exclamation', sub:'', card:'bg-amber-50 border-amber-400 border-dashed', chip:'bg-amber-100 text-amber-800', note:'text-amber-900/60', subc:'', dot:'#d97706'},
  tipping:     {label:'Tipping point', icon:'fa-bolt', sub:'Context trigger', card:'bg-violet-50 border-violet-300', chip:'bg-violet-100 text-violet-800', note:'text-violet-900/60', subc:'text-violet-400', dot:'#7c3aed'},
  metric:      {label:'Primary metric', icon:'fa-gauge-high', sub:'Gas pedal', card:'bg-white border-sky-300', chip:'bg-sky-50 text-sky-800', note:'text-slate-500', subc:'text-sky-500', dot:'#0284c7'},
  guardrail:   {label:'Guardrail', icon:'fa-shield-halved', sub:'Brake', card:'bg-white border-rose-300', chip:'bg-rose-50 text-rose-700', note:'text-slate-500', subc:'text-rose-500', dot:'#e11d48'},
  assumption:  {label:'Assumption', icon:'fa-circle-question', sub:'Leap of faith', card:'bg-yellow-50 border-yellow-400', chip:'bg-yellow-100 text-yellow-800', note:'text-yellow-900/60', subc:'text-yellow-600', dot:'#ca8a04'},
  experiment:  {label:'Experiment', icon:'fa-flask-vial', sub:'Two-way door', card:'bg-teal-50 border-teal-300', chip:'bg-teal-100 text-teal-800', note:'text-teal-900/60', subc:'text-teal-600', dot:'#0d9488'},
};
const EDGE = {
  tree:     {label:'Hierarchy',   color:'#94a3b8', dash:'',    w:1.75},
  intended: {label:'Intended',    color:'#059669', dash:'',    w:2},
  dilution: {label:'Dilution',    color:'#d97706', dash:'7 5', w:2},
  guard:    {label:'Exposed by',  color:'#e11d48', dash:'',    w:2},
  trigger:  {label:'Triggers',    color:'#7c3aed', dash:'2 5', w:2},
  assume:   {label:'Rests on',    color:'#ca8a04', dash:'',    w:2},
  test:     {label:'Tested by',   color:'#0d9488', dash:'',    w:2},
};
const KIND_DESC = {
  auto:'Picks the type from the two boxes you connect.',
  assume:'Solution → assumption. A leap of faith that must be true for the solution to work.',
  test:'Assumption → experiment. The fastest, cheapest way to prove or kill the assumption.',
  tree:'Structure only: Outcome → Opportunity → Solution. No behavior is implied.',
  intended:'Behavior that moves the metric AND the goal: solution → intended behavior → metric.',
  dilution:'Behavior that moves the metric but not the goal: solution → dilution → metric.',
  guard:'Dilution → guardrail. The guardrail is the measure that reveals the dilution.',
  trigger:'Tipping point → dilution. A condition (stakes, targets) that switches the dilution on. Not something the solution produces.',
};
const HELP = {
  goal:{sub:'The business or human outcome the metric stands for',titlePh:'e.g., Consultant AI client-readiness',descPh:'Describe the real-world state of the business or employee experience if this succeeds…',
    help:'State the strategic change in business or employee behavior you want to create. Focus on the ultimate intent, not the tool or system to be built. Avoid naming software (e.g., Workday) here.',
    ex:'Billable consultants across insurance and banking accounts possess validated, practical skills to deliver AI-augmented services to clients.'},
  opportunity:{sub:'Need, pain, or desire',titlePh:'e.g., Lack of clarity on billable AI skills',descPh:'“As a [role], I struggle with [pain point] when trying to [task] because [reason]…”',
    help:'Frame strictly from the user’s perspective (consultant, L&D lead, manager) in their authentic voice. Do not state a feature or solution here: write “I don’t know what skills are in demand”, not “No skills dashboard”.',
    ex:'As a client-facing consultant rolling off a legacy project, I don’t know which specific generative AI competencies are needed to get staffed onto upcoming billable engagements.'},
  solution:{sub:'What you’ll ship',titlePh:'e.g., Real-time account skill recommender',descPh:'Summarize the proposed capability, product, or workflow change…',
    help:'Propose a specific way to address the parent opportunity. Keep it discrete so it can be compared against competing solutions. Tag whether this is Workday-native, a GITS custom tool, or a lightweight agent.',
    ex:'An asynchronous conversational agent that scans upcoming staffing demand and recommends a tailored, 3-step micro-upskilling track before a consultant’s roll-off date.'},
  intended:{sub:'Behavior that moves metric and goal',titlePh:'e.g., Targeted elective skill acquisition',descPh:'What observable action will the user take that genuinely fulfills the goal?',
    help:'Describe the genuine, high-value action the employee takes when the solution works as intended. This is true adoption and authentic learning, not compliance box-checking.',
    ex:'Consultants actively complete project-relevant AI case simulations during bench transitions and verify them with practice leads.'},
  dilution:{sub:'Behavior that moves metric only',titlePh:'e.g., Resume keyword stuffing / phantom completion',descPh:'How could users “game” or shortcut this to satisfy the metric without solving the goal?',
    help:'Anticipate how users might satisfy the primary metric without achieving the goal. What does superficial compliance or gaming look like in this workflow?',
    ex:'Consultants check off self-attested AI proficiencies in Workday without any real-world assessment, simply to avoid automated reminder emails.'},
  tipping:{sub:'Condition that turns on dilution',titlePh:'e.g., Mandatory staffing gate or appraisal penalty',descPh:'What pressure, incentive, or constraint causes users to switch from intended behavior to dilution?',
    help:'Identify the organizational trigger (deadline, mandatory audit, executive quota, rating tie-in) that incentivizes users to game the system rather than perform the authentic behavior.',
    ex:'Staffing leads filter consultant profiles using strict keyword searches, or annual performance reviews require a minimum quota of registered skills.'},
  metric:{sub:'Gas pedal: what you push',titlePh:'e.g., Verified AI skill coverage rate',descPh:'Formula: [numerator] / [denominator] measured over [time window]',
    help:'The quantifiable proxy used to measure progress toward the outcome. Remember: this is the metric that gets gamed if left unchecked.',
    ex:'% of consultants rolling off projects who complete an AI capability verification within 30 days.'},
  guardrail:{sub:'Brake: what exposes dilution',titlePh:'e.g., Billable account placement rate',descPh:'What threshold metric drops if people are gaming the primary metric?',
    help:'The counter-metric that sounds the alarm when dilution occurs. If the primary metric is soaring while this one plummets, the team is experiencing Goodhart’s law.',
    ex:'No decline in consultant billable utilization, and client staffing acceptance rate stays above 85% for recommended consultants.'},
  assumption:{sub:'Leap-of-faith condition that must be true',titlePh:'e.g., Feasibility: Workday API allows real-time prompts',descPh:'We assume that [stakeholder/system] will [action/capability]. If wrong, the solution fails.',
    help:'Categorize the risk: Desirability (do consultants care?), Usability (can they use it?), Feasibility (can we build and support it?) or Viability (is it compliant and cost-effective?).',
    ex:'Feasibility: Workday API allows real-time prompts.'},
  experiment:{sub:'Fastest proof before building',titlePh:'e.g., 5-day manual concierge test on bench consultants',descPh:'We will test [assumption] by doing [activity] with [N users]. Success criteria: [metric].',
    help:'A quick simulation, concierge prototype, or no-code pilot that tests an assumption in days rather than committing weeks of production sprints. Run it first with your closed test group.',
    ex:'5-day manual concierge test on bench consultants.'},
};
const GOODHART = {
  Regressional:'Metric and goal only partly overlap — optimising captures the gap, not the goal.',
  Extremal:'The link holds at normal levels but breaks when the metric is pushed hard.',
  Causal:'The metric tracks the goal but doesn’t cause it — moving it changes nothing.',
  Adversarial:'Once the metric carries stakes, people (users or teams) game it.',
};
const LAYER_TYPES = ['dilution','tipping','guardrail'];

/* ---------- Example ---------- */
function extras(){
  const N=(id,type,x,y,title,note,meta={})=>({id,type,x,y,title,note,meta});
  return {
    nodes:[
      N('asA','assumption',620,-70,'Beached consultants will start a recommended move within a week of seeing it','If wrong, the pathway goes unused no matter how good the content is.',{risk:'Desirability'}),
      N('exA','experiment',920,-230,'1-week concierge test: hand-picked Top 3 Moves sent to a small batch of Culture Shapers','Success: most start a move. Guardrail: artifact pass rate holds.'),
      N('asB','assumption',620,880,'Staffing data can surface capability-matched open roles before roll-off','If wrong, nudges can’t be generated reliably.',{risk:'Feasibility'}),
      N('exB','experiment',920,1010,'2-week manual match test: staffing pod sends matched roles to Culture Shapers','Success: higher aligned roll-off share. Guardrail: 90-day durability holds.'),
    ],
    edges:[
      {id:'x1',from:'solA',to:'asA',kind:'assume',label:'rests on'},
      {id:'x2',from:'asA',to:'exA',kind:'test',label:'tested by'},
      {id:'x3',from:'solB',to:'asB',kind:'assume',label:'rests on'},
      {id:'x4',from:'asB',to:'exB',kind:'test',label:'tested by'},
    ]
  };
}
function example(){
  const N=(id,type,x,y,title,note,meta={})=>({id,type,x,y,title,note,meta});
  const nodes=[
    N('goal','goal',40,470,'Beached consultants build AI capability clients will pay for','The real outcome. Every metric to the right is only a proxy for this.'),
    N('opp','opportunity',330,470,'“I’m on the beach and don’t know which AI skills will actually get me staffed.”','Consultant need · discovery interviews'),
    N('solA','solution',620,170,'Personalised “Top 3 Moves” learning pathways','Recommends 3 AI capability moves from profile + demand signal.',{exp:{group:'Culture Shapers',cohort:'Matched non-participants (control)',duration:'6 weeks + 60-day staffing read',success:'Completion rate +15 pts vs control',floor:'Artifact pass rate & 60-day skill match ≥ control',owner:'L&D product trio'}}),
    N('solB','solution',620,680,'Capability-matched staffing nudges','Surfaces open roles matching a consultant’s target AI capability.',{exp:{group:'Culture Shapers',cohort:'Matched non-participants (control)',duration:'1 quarter + 90-day durability read',success:'Median beach days −20% vs control',floor:'Aligned roll-off share & 90-day durability ≥ control',owner:'Staffing ops + People Tech'}}),
    N('intA','intended',920,20,'Completes a high-leverage move and applies it in a sandbox','e.g. builds a Context Engineering schema — not just watches the module.',{metric:'up',goal:'up'}),
    N('d1','dilution',920,200,'Speed-runs modules & copies quiz answers to mark “Complete”','2× video, click-through decks, peer answers.',{metric:'up',goal:'none',goodhart:'Adversarial'}),
    N('d2','dilution',920,390,'Picks the easiest of the three moves','15-min prompt primer over Context Engineering or Agent Ops.',{metric:'up',goal:'none',goodhart:'Regressional'}),
    N('tipA','tipping',620,380,'“3 completed moves” becomes a prerequisite for roll-off review or G&P','Learning turns into a compliance checklist.'),
    N('pA','metric',1240,110,'Top 3 Moves completion rate','% of beached consultants completing all 3 moves within 30 days.'),
    N('g1','guardrail',1240,270,'Artifact pass rate','% submitting a sandbox artifact that passes the rubric.'),
    N('g2','guardrail',1240,430,'Skill-matched staffing within 60 days','% deployed to a role that requires the skill they learned.'),
    N('intB','intended',920,620,'Gets staffed on a role that matches their target AI capability','Enduring / Augmented capability roles.',{metric:'up',goal:'up'}),
    N('d3','dilution',920,800,'Panic-staffed into a low-rate legacy role to stop the beach clock','Masks skill atrophy — beach days still drop.',{metric:'up',goal:'none',goodhart:'Extremal'}),
    N('tipB','tipping',620,1090,'Quarterly utilisation cut-offs override capability strategy','Immediate billability beats rate expansion.'),
    N('pB','metric',1240,640,'Bench roll-off velocity','Median days on beach before staffing.'),
    N('g3','guardrail',1240,800,'High-alignment roll-off velocity','Days-to-staff counting only capability-matched roles.'),
    N('g4','guardrail',1240,960,'90-day placement durability','Still on the account at 90 days, ideally expanding AI scope.'),
  ];
  let i=0; const E=(from,to,kind,label='')=>({id:'e'+(++i),from,to,kind,label});
  const edges=[
    E('goal','opp','tree'), E('opp','solA','tree'), E('opp','solB','tree'),
    E('solA','intA','intended','evokes'), E('solA','d1','dilution','can evoke'), E('solA','d2','dilution','can evoke'),
    E('intA','pA','intended','moves ↑'), E('d1','pA','dilution','inflates ↑'), E('d2','pA','dilution','inflates ↑'),
    E('d1','g1','guard','exposed by'), E('d2','g2','guard','exposed by'),
    E('tipA','d1','trigger','triggers'), E('tipA','d2','trigger','triggers'),
    E('solB','intB','intended','evokes'), E('solB','d3','dilution','can evoke'),
    E('intB','pB','intended','moves ↑'), E('d3','pB','dilution','inflates ↑'),
    E('d3','g3','guard','exposed by'), E('d3','g4','guard','exposed by'),
    E('tipB','d3','trigger','triggers'),
  ];
  const x=extras(); nodes.push(...x.nodes); edges.push(...x.edges);
  return {nodes,edges,v:2};
}

/* ---------- State ---------- */
const KEY='goodhart-ost-v2';
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}};
const hist={stack:[],i:0,t:0,co:false};
const save=(co)=>{
  const s=JSON.stringify(doc); try{localStorage.setItem(KEY,s)}catch(e){}
  if(hist.stack[hist.i]===s) return;
  const now=Date.now(); hist.stack=hist.stack.slice(0,hist.i+1);
  if(co&&hist.co&&now-hist.t<1200&&hist.i>0) hist.stack[hist.i]=s; else {hist.stack.push(s); hist.i++;}
  hist.t=now; hist.co=!!co; updateUndo();
};
function updateUndo(){
  const u=document.getElementById('btnUndo'), r=document.getElementById('btnRedo'); if(!u||!r) return;
  u.disabled=hist.i<=0; r.disabled=hist.i>=hist.stack.length-1;
}
function stepHistory(d){
  const j=hist.i+d; if(j<0||j>=hist.stack.length) return;
  hist.i=j; hist.co=false; doc=JSON.parse(hist.stack[j]);
  try{localStorage.setItem(KEY,hist.stack[j])}catch(e){}
  if(ui.sel&&(ui.sel.kind==='node'?!node(ui.sel.id):!edge(ui.sel.id))) ui.sel=null;
  if(ui.connectFrom&&!node(ui.connectFrom)) ui.connectFrom=null;
  render(); updateUndo();
}
let doc = load() || example();
doc.log=doc.log||[];
if(!doc.v){
  if(doc.nodes.some(n=>n.id==='solA')&&doc.nodes.some(n=>n.id==='solB')&&!doc.nodes.some(n=>n.type==='assumption'||n.type==='experiment')){
    const x=extras(); doc.nodes.push(...x.nodes); doc.edges.push(...x.edges);
    const tb=doc.nodes.find(n=>n.id==='tipB'); if(tb&&tb.x===620&&tb.y===880) tb.y=1090;
  }
  doc.v=2;
}
doc.nodes.forEach(n=>{ if(n.type==='solution'){ n.meta=n.meta||{}; n.meta.exp=n.meta.exp||{}; if(n.meta.exp.group===undefined){ n.meta.exp.group='Culture Shapers'; if(/matched|control/i.test(n.meta.exp.cohort||'')) n.meta.exp.cohort='Matched non-participants (control)'; } } });
hist.stack=[JSON.stringify(doc)];
const ui = {view:{x:0,y:0,s:1}, mode:'select', edgeKind:'auto', sel:null, connectFrom:null, layer:'goodhart', tab:'experiment', expSol:'solA', legendOpen:true, showArchived:true, archOpen:null, archErr:false, archDraft:{by:(()=>{try{return localStorage.getItem('ost-signer')||''}catch(e){return ''}})(),reason:'',cascade:false}};

const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid=()=>'n'+Math.random().toString(36).slice(2,8);
const node=id=>doc.nodes.find(n=>n.id===id);
const edge=id=>doc.edges.find(e=>e.id===id);
const isArch=n=>!!(n&&n.meta&&n.meta.archived);
const hidden=n=>(ui.layer==='classic' && LAYER_TYPES.includes(n.type)) || (!ui.showArchived && isArch(n));
const fmtD=iso=>new Date(iso).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
const fmtDT=iso=>new Date(iso).toLocaleString(undefined,{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
const vp=$('#viewport');
const nodeDom=id=>document.querySelector(`.node[data-id="${id}"]`);

/* ---------- Rendering: nodes ---------- */
function related(){
  if(!ui.sel || ui.mode==='connect') return null;
  if(ui.sel.kind==='edge'){const e=edge(ui.sel.id); return e?{nodes:new Set([e.from,e.to]),edges:new Set([e.id])}:null;}
  const id=ui.sel.id, nodes=new Set([id]), edges=new Set();
  doc.edges.forEach(e=>{if(e.from===id||e.to===id){edges.add(e.id);nodes.add(e.from);nodes.add(e.to);}});
  return {nodes,edges};
}
function nodeClass(n,rel){
  const T=TYPES[n.type];
  const isSel=ui.sel?.kind==='node'&&ui.sel.id===n.id;
  const isFrom=ui.connectFrom===n.id;
  return `node absolute w-[240px] rounded-xl border-[1.5px] shadow-[0_1px_2px_rgba(15,23,42,.06),0_6px_16px_-6px_rgba(15,23,42,.10)] transition-opacity duration-150 ${T.card} ${ui.mode==='connect'?'cursor-crosshair hover:ring-2 hover:ring-indigo-300':'cursor-grab active:cursor-grabbing'} ${isSel?'ring-2 ring-slate-900 ring-offset-2 ring-offset-slate-50':''} ${isFrom?'ring-2 ring-indigo-500 ring-offset-2 ring-offset-slate-50':''} ${rel&&!rel.nodes.has(n.id)?'opacity-40':''} ${isArch(n)?'grayscale opacity-60':''}`;
}
function pill(txt,cls){return `<span class="inline-flex items-center rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold ${cls}">${txt}</span>`}
function badges(n){
  if(n.type==='assumption'){
    const r=(n.meta||{}).risk||'Desirability';
    return `<div class="flex flex-wrap gap-1 px-3 pt-2">${pill('<i class="fa-solid fa-circle-question text-[9px] mr-1"></i>'+esc(r),'bg-yellow-100 text-yellow-800')}</div>`;
  }
  if(n.type==='experiment'){
    const sid=solFor(n.id), s=sid?node(sid):null, g=(s?.meta?.exp?.group)??'Culture Shapers';
    return `<div class="flex flex-wrap gap-1 px-3 pt-2">${pill('<i class="fa-solid fa-users text-[9px] mr-1"></i>'+esc(g||'Test group'),'bg-teal-100 text-teal-800')}${pill('Quick &amp; cheap','bg-white border border-teal-200 text-teal-700')}</div>`;
  }
  if(!['intended','dilution'].includes(n.type)) return '';
  const m=n.meta||{};
  const mv={up:['Metric ↑','bg-sky-100 text-sky-800'],flat:['Metric –','bg-slate-100 text-slate-600'],down:['Metric ↓','bg-slate-200 text-slate-700']}[m.metric||'up'];
  const gv={up:['Goal ↑','bg-emerald-100 text-emerald-800'],none:['Goal ✗','bg-rose-100 text-rose-700'],down:['Goal ↓','bg-rose-100 text-rose-700']}[m.goal||(n.type==='intended'?'up':'none')];
  const gh=n.type==='dilution'&&m.goodhart?`<span class="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold bg-white border border-amber-300 text-amber-800"><i class="fa-solid fa-scale-unbalanced text-[9px]"></i>${esc(m.goodhart)}</span>`:'';
  return `<div class="flex flex-wrap gap-1 px-3 pt-2">${pill(mv[0],mv[1])}${pill(gv[0],gv[1])}${gh}</div>`;
}
function renderNodes(){
  const wrap=$('#nodes'); const rel=related(); let html='';
  doc.nodes.forEach(n=>{
    if(hidden(n)) return;
    const T=TYPES[n.type];
    html+=`<div data-id="${n.id}" id="node-${n.id}" class="${nodeClass(n,rel)}" style="left:${n.x}px;top:${n.y}px">
      <div class="flex items-center gap-2 px-3 pt-2.5">
        <span class="inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider ${T.chip}"><i class="fa-solid ${T.icon} text-[9px]"></i>${T.label}</span>
        ${T.sub?`<span class="ml-auto text-[10px] font-medium ${T.subc}">${T.sub}</span>`:''}
      </div>
      <div data-field="title" class="px-3 pt-1.5 text-[13.5px] font-semibold leading-snug">${esc(n.title)}</div>
      <div data-field="note" class="px-3 pt-1 text-[11.5px] leading-snug ${T.note} ${n.note?'':'italic opacity-60'}">${n.note?esc(n.note):'Double-click to add a note'}</div>
      ${badges(n)}${archStrip(n)}
      <div class="h-3"></div>
    </div>`;
  });
  wrap.innerHTML=html;
}
function refreshNodeClasses(){
  const rel=related();
  document.querySelectorAll('.node').forEach(el=>{const n=node(el.dataset.id); if(n) el.className=nodeClass(n,rel);});
}

/* ---------- Rendering: edges ---------- */
function box(n){const el=nodeDom(n.id); if(!el) return null; return {x:n.x,y:n.y,w:el.offsetWidth,h:el.offsetHeight};}
function route(A,B){
  let x1,y1,x2,y2,c1x,c1y,c2x,c2y;
  if(B.x>=A.x+A.w-20){x1=A.x+A.w;y1=A.y+A.h/2;x2=B.x-2;y2=B.y+B.h/2;const c=Math.max(40,(x2-x1)/2);c1x=x1+c;c1y=y1;c2x=x2-c;c2y=y2;}
  else if(B.x+B.w<=A.x+20){x1=A.x;y1=A.y+A.h/2;x2=B.x+B.w+2;y2=B.y+B.h/2;const c=Math.max(40,(x1-x2)/2);c1x=x1-c;c1y=y1;c2x=x2+c;c2y=y2;}
  else if(B.y>A.y){x1=A.x+A.w/2;y1=A.y+A.h;x2=B.x+B.w/2;y2=B.y-2;const c=Math.max(30,(y2-y1)/2);c1x=x1;c1y=y1+c;c2x=x2;c2y=y2-c;}
  else {x1=A.x+A.w/2;y1=A.y;x2=B.x+B.w/2;y2=B.y+B.h+2;const c=Math.max(30,(y1-y2)/2);c1x=x1;c1y=y1-c;c2x=x2;c2y=y2+c;}
  return {d:`M${x1},${y1} C${c1x},${c1y} ${c2x},${c2y} ${x2},${y2}`,mx:(x1+3*c1x+3*c2x+x2)/8,my:(y1+3*c1y+3*c2y+y2)/8};
}
function renderEdges(){
  const rel=related(); let svg='', html=''; const placed=[];
  const nudge=(x,y)=>{ for(let i=0;i<6;i++){ const hit=placed.find(p=>Math.abs(p.x-x)<72&&Math.abs(p.y-y)<18); if(!hit) break; y=hit.y+(y>=hit.y?19:-19); } placed.push({x,y}); return y; };
  doc.edges.forEach(e=>{
    const a=node(e.from), b=node(e.to); if(!a||!b||hidden(a)||hidden(b)) return;
    const A=box(a), B=box(b); if(!A||!B) return;
    const r=route(A,B); const d=r.d, mx=r.mx; const my=e.label?nudge(r.mx,r.my):r.my; const k=EDGE[e.kind]||EDGE.tree;
    const sel=ui.sel?.kind==='edge'&&ui.sel.id===e.id;
    const op=rel&&!rel.edges.has(e.id)?.15:(isArch(a)||isArch(b))?.35:1;
    svg+=`<path d="${d}" fill="none" stroke="transparent" stroke-width="14" pointer-events="stroke" data-edge="${e.id}" style="cursor:pointer"/>`;
    svg+=`<path d="${d}" fill="none" stroke="${k.color}" stroke-width="${sel?k.w+1.75:k.w}" ${k.dash?`stroke-dasharray="${k.dash}"`:''} stroke-linecap="round" marker-end="url(#m-${e.kind})" opacity="${op}" pointer-events="none"/>`;
    if(e.label) html+=`<button data-edge="${e.id}" class="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border bg-white px-2 py-[2px] text-[10px] font-semibold shadow-sm transition-opacity ${sel?'ring-2 ring-slate-900':''}" style="left:${mx}px;top:${my}px;color:${k.color};border-color:${k.color}55;opacity:${op}">${esc(e.label)}</button>`;
  });
  $('#edgeG').innerHTML=svg; $('#labels').innerHTML=html;
}
$('#defs').innerHTML=Object.entries(EDGE).map(([k,v])=>`<marker id="m-${k}" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 z" fill="${v.color}"/></marker>`).join('');

/* ---------- View ---------- */
function applyView(){
  const {x,y,s}=ui.view;
  $('#world').style.transform=`translate(${x}px,${y}px) scale(${s})`;
  vp.style.backgroundPosition=`${x}px ${y}px`;
  vp.style.backgroundSize=`${22*s}px ${22*s}px`;
  $('#zoomLabel').textContent=Math.round(s*100)+'%';
}
function zoomAt(f,cx,cy){
  const s0=ui.view.s, s=Math.min(2,Math.max(.3,s0*f));
  ui.view.x=cx-(cx-ui.view.x)*(s/s0); ui.view.y=cy-(cy-ui.view.y)*(s/s0); ui.view.s=s; applyView();
}
function fit(){
  const vis=doc.nodes.filter(n=>!hidden(n)); if(!vis.length) return;
  let minX=1e9,minY=1e9,maxX=-1e9,maxY=-1e9;
  vis.forEach(n=>{const b=box(n); if(!b) return; minX=Math.min(minX,b.x);minY=Math.min(minY,b.y);maxX=Math.max(maxX,b.x+b.w);maxY=Math.max(maxY,b.y+b.h);});
  const r=vp.getBoundingClientRect(), padL=68, pad=40;
  const s=Math.max(.3,Math.min((r.width-padL-pad)/(maxX-minX),(r.height-pad*2)/(maxY-minY),1.1));
  ui.view.s=s; ui.view.x=padL+((r.width-padL-pad)-(maxX-minX)*s)/2-minX*s; ui.view.y=(r.height-(maxY-minY)*s)/2-minY*s; applyView();
}

/* ---------- Selection / modes ---------- */
function solFor(id){
  const start=node(id); if(!start) return null; if(start.type==='solution') return id;
  const seen=new Set([id]); let frontier=[id];
  for(let d=0; d<3; d++){
    const next=[];
    for(const f of frontier) for(const e of doc.edges){
      const o=e.from===f?e.to:e.to===f?e.from:null;
      if(o&&!seen.has(o)){seen.add(o); const n=node(o); if(n?.type==='solution') return o; next.push(o);}
    }
    frontier=next;
  }
  return null;
}
function select(s){
  ui.sel=s;
  if(s){ ui.tab='inspector'; if(s.kind==='node'){const sid=solFor(s.id); if(sid) ui.expSol=sid;} }
  refreshNodeClasses(); renderEdges(); renderPanel();
}
function setMode(m){
  ui.mode=m; if(m!=='connect') ui.connectFrom=null;
  document.querySelectorAll('[data-tool]').forEach(b=>{
    const on=b.dataset.tool===m;
    b.classList.toggle('bg-slate-900',on); b.classList.toggle('text-white',on); b.classList.toggle('hover:bg-slate-100',!on);
  });
  $('#connectBar').classList.toggle('hidden',m!=='connect'); $('#connectBar').classList.toggle('flex',m==='connect');
  updateConnectHint(); refreshNodeClasses(); renderEdges();
}
function updateConnectHint(){
  const dot=n=>`<span class="inline-grid place-items-center w-4 h-4 rounded-full bg-indigo-600 text-white text-[9px] mr-1.5">${n}</span>`;
  $('#connectHint').innerHTML = ui.connectFrom
    ? `${dot(2)}Click the target box<span class="ml-2 font-normal text-[11px] text-slate-400">from “${esc((node(ui.connectFrom)?.title||'').slice(0,18))}…”</span>`
    : `${dot(1)}Click the source box`;
  $('#kindDesc').textContent=KIND_DESC[ui.edgeKind]||'';
  $('#kindChips').innerHTML=[['auto','Auto','#0f172a'],...Object.entries(EDGE).map(([k,v])=>[k,v.label,v.color])].map(([k,l,c])=>
    `<button data-kind="${k}" title="${esc(KIND_DESC[k])}" class="h-7 px-2 rounded-md text-[11px] font-medium whitespace-nowrap flex items-center gap-1.5 border ${ui.edgeKind===k?'bg-slate-900 text-white border-slate-900':'border-slate-200 hover:bg-slate-50 text-slate-600'}"><span class="w-2 h-2 rounded-full" style="background:${ui.edgeKind===k&&k==='auto'?'#fff':c}"></span>${l}</button>`).join('');
}
function inferKind(a,b){
  if(a.type==='tipping') return 'trigger';
  if(b.type==='assumption') return 'assume';
  if(b.type==='experiment') return 'test';
  if(b.type==='guardrail') return 'guard';
  if(a.type==='dilution'||b.type==='dilution') return 'dilution';
  if(a.type==='intended'||b.type==='intended') return 'intended';
  return 'tree';
}
function defaultLabel(kind,a,b){
  if(kind==='intended') return a.type==='solution'?'evokes':b.type==='metric'?'moves ↑':'drives';
  if(kind==='dilution') return a.type==='solution'?'can evoke':b.type==='metric'?'inflates ↑':'games';
  if(kind==='guard') return 'exposed by';
  if(kind==='trigger') return 'triggers';
  if(kind==='assume') return 'rests on';
  if(kind==='test') return 'tested by';
  return '';
}
function handleConnect(id){
  if(!ui.connectFrom){ui.connectFrom=id;}
  else if(ui.connectFrom===id){ui.connectFrom=null;}
  else{
    const a=node(ui.connectFrom), b=node(id);
    const kind=ui.edgeKind==='auto'?inferKind(a,b):ui.edgeKind;
    doc.edges.push({id:'e'+uid(),from:a.id,to:b.id,kind,label:defaultLabel(kind,a,b)});
    ui.connectFrom=null; save(); renderEdges(); renderPanel();
  }
  updateConnectHint(); refreshNodeClasses();
}
function deleteSel(){
  if(!ui.sel) return;
  if(ui.sel.kind==='node'){const id=ui.sel.id; doc.nodes=doc.nodes.filter(n=>n.id!==id); doc.edges=doc.edges.filter(e=>e.from!==id&&e.to!==id);}
  else doc.edges=doc.edges.filter(e=>e.id!==ui.sel.id);
  ui.sel=null; save(); render();
}
function addNode(type){
  if(LAYER_TYPES.includes(type)&&ui.layer==='classic'){ui.layer='goodhart'; renderLayerToggle();}
  const r=vp.getBoundingClientRect();
  const x=Math.round((r.width/2-ui.view.x)/ui.view.s-120+(Math.random()*60-30));
  const y=Math.round((r.height/2-ui.view.y)/ui.view.s-60+(Math.random()*60-30));
  const meta=type==='dilution'?{metric:'up',goal:'none',goodhart:'Adversarial'}:type==='intended'?{metric:'up',goal:'up'}:{};
  const n={id:uid(),type,x,y,title:'New '+TYPES[type].label.toLowerCase(),note:'',meta};
  doc.nodes.push(n); save(); closeAddMenu(); setMode('select'); render(); select({kind:'node',id:n.id});
  const t=nodeDom(n.id)?.querySelector('[data-field="title"]'); if(t) startEdit(t,n.id,'title');
}

/* ---------- Inline editing ---------- */
function startEdit(el,id,field){
  const n=node(id); if(!n) return;
  if(field==='note'&&!n.note){el.textContent='';el.classList.remove('italic','opacity-60');}
  el.contentEditable='true'; el.focus(); document.getSelection().selectAllChildren(el);
  const onKey=e=>{ if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();el.blur();} if(e.key==='Escape'){el.textContent=n[field];el.blur();} };
  const onInput=()=>renderEdges();
  el.addEventListener('keydown',onKey); el.addEventListener('input',onInput);
  el.addEventListener('blur',()=>{
    el.contentEditable='false'; el.removeEventListener('keydown',onKey); el.removeEventListener('input',onInput);
    const v=el.textContent.trim(); if(field==='title'){ if(v) n.title=v; } else n.note=v;
    save(); renderNodes(); renderEdges(); renderPanel();
  },{once:true});
}

/* ---------- Canvas events ---------- */
let drag=null;
on(vp,'pointerdown',ev=>{
  if(ev.button!==0) return;
  if(ev.target.closest('#toolbar,#addMenu,#connectBar,#legend,#zoomCtl,#hintBar')) return;
  if(ev.target.isContentEditable) return;
  const ne=ev.target.closest('.node'), eh=ev.target.closest('[data-edge]');
  if(ne){
    const n=node(ne.dataset.id);
    if(ui.mode==='connect'){handleConnect(n.id); return;}
    drag={type:'node',id:n.id,sx:ev.clientX,sy:ev.clientY,ox:n.x,oy:n.y,moved:false};
  } else if(eh){ select({kind:'edge',id:eh.dataset.edge}); }
  else { drag={type:'pan',sx:ev.clientX,sy:ev.clientY,ox:ui.view.x,oy:ui.view.y,moved:false}; vp.style.cursor='grabbing'; }
});
on(window,'pointermove',ev=>{
  if(!drag) return;
  const dx=ev.clientX-drag.sx, dy=ev.clientY-drag.sy;
  if(!drag.moved&&Math.abs(dx)+Math.abs(dy)>3) drag.moved=true;
  if(!drag.moved) return;
  if(drag.type==='node'){
    const n=node(drag.id); n.x=Math.round(drag.ox+dx/ui.view.s); n.y=Math.round(drag.oy+dy/ui.view.s);
    const el=nodeDom(n.id); el.style.left=n.x+'px'; el.style.top=n.y+'px'; renderEdges();
  } else { ui.view.x=drag.ox+dx; ui.view.y=drag.oy+dy; applyView(); }
});
on(window,'pointerup',()=>{
  if(!drag) return;
  if(drag.type==='node'){ if(drag.moved) save(); else select({kind:'node',id:drag.id}); }
  else { vp.style.cursor=''; if(!drag.moved){ closeAddMenu(); if(ui.sel) select(null); } }
  drag=null;
});
on(vp,'dblclick',ev=>{
  const f=ev.target.closest('[data-field]'), ne=ev.target.closest('.node');
  if(f&&ne&&ui.mode==='select') startEdit(f,ne.dataset.id,f.dataset.field);
});
on(vp,'wheel',e=>{
  if(e.target.closest('#addMenu,#legend')) return;
  e.preventDefault(); const r=vp.getBoundingClientRect();
  if(e.ctrlKey||e.metaKey) zoomAt(Math.exp(-e.deltaY*0.0018),e.clientX-r.left,e.clientY-r.top);
  else { ui.view.x-=e.deltaX; ui.view.y-=e.deltaY; applyView(); }
},{passive:false});
on(document,'keydown',e=>{
  if(e.target.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  if((e.ctrlKey||e.metaKey)&&(e.key==='z'||e.key==='Z')){stepHistory(e.shiftKey?1:-1); e.preventDefault(); return;}
  if((e.ctrlKey||e.metaKey)&&(e.key==='y'||e.key==='Y')){stepHistory(1); e.preventDefault(); return;}
  if(e.key==='Delete'||e.key==='Backspace'){deleteSel(); e.preventDefault();}
  else if(e.key==='v'||e.key==='V') setMode('select');
  else if(e.key==='c'||e.key==='C') setMode('connect');
  else if(e.key==='f'||e.key==='F') fit();
  else if(e.key==='Escape'){ closeAddMenu(); closeModal(); if(ui.mode==='connect') setMode('select'); else select(null); }
});

/* ---------- Toolbar / menus ---------- */
document.querySelectorAll('[data-tool]').forEach(b=>on(b,'click',()=>{
  const t=b.dataset.tool;
  if(t==='select'||t==='connect') setMode(t);
  else if(t==='add') toggleAddMenu();
  else if(t==='delete') deleteSel();
  else if(t==='archive'){ if(ui.sel?.kind==='node'){ ui.archOpen=ui.sel.id; ui.archErr=false; ui.archDraft.reason=''; ui.archDraft.cascade=false; ui.tab='inspector'; renderPanel(); } else { ui.tab='inspector'; renderPanel(); } }
  else if(t==='undo') stepHistory(-1);
  else if(t==='redo') stepHistory(1);
  else if(t==='fit') fit();
}));
const ADD_ORDER=[['goal','The outcome the metric stands for'],['opportunity','Need, pain or desire'],['solution','What you’ll ship'],['assumption','Leap of faith that must be true'],['experiment','Fastest proof before building'],['intended','Behavior that moves metric and goal'],['dilution','Behavior that moves metric only'],['tipping','Condition that turns on dilution'],['metric','Gas pedal: what you push'],['guardrail','Brake: what exposes dilution']];
$('#addMenu').innerHTML=`<div class="px-2 pt-1 pb-1.5 font-mono text-[9.5px] uppercase tracking-wider text-slate-400">Add a box</div>`+ADD_ORDER.map(([t,d])=>`<button data-add="${t}" class="w-full flex items-start gap-2.5 px-2 py-1.5 rounded-lg hover:bg-slate-50 text-left"><span class="mt-0.5 w-6 h-6 shrink-0 rounded-md grid place-items-center text-[10px] text-white" style="background:${TYPES[t].dot}"><i class="fa-solid ${TYPES[t].icon}"></i></span><span><span class="block text-[12.5px] font-medium">${TYPES[t].label}</span><span class="block text-[11px] text-slate-500 leading-tight">${d}</span></span></button>`).join('');
on($('#addMenu'),'click',e=>{const b=e.target.closest('[data-add]'); if(b) addNode(b.dataset.add);});
function toggleAddMenu(){$('#addMenu').classList.toggle('hidden');}
function closeAddMenu(){$('#addMenu').classList.add('hidden');}
on($('#kindChips'),'click',e=>{const b=e.target.closest('[data-kind]'); if(b){ui.edgeKind=b.dataset.kind; updateConnectHint();}});
on($('#connectDone'),'click',()=>setMode('select'));
document.querySelectorAll('[data-zoom]').forEach(b=>on(b,'click',()=>{const r=vp.getBoundingClientRect(); zoomAt(b.dataset.zoom==='in'?1.2:1/1.2,r.width/2,r.height/2);}));

/* Layer toggle */
function renderLayerToggle(){
  document.querySelectorAll('[data-layer]').forEach(b=>{const on=b.dataset.layer===ui.layer; b.classList.toggle('bg-white',on); b.classList.toggle('shadow-sm',on); b.classList.toggle('text-slate-900',on); b.classList.toggle('text-slate-500',!on);});
}
document.querySelectorAll('[data-layer]').forEach(b=>on(b,'click',()=>{
  ui.layer=b.dataset.layer; if(ui.sel?.kind==='node'&&hidden(node(ui.sel.id)||{})) ui.sel=null;
  renderLayerToggle(); render(); fit();
}));

/* Legend */
function renderLegend(){
  const nodesHtml=Object.entries(TYPES).map(([k,t])=>`<div class="flex items-center gap-1.5 text-[11px] text-slate-600"><span class="w-2.5 h-2.5 rounded-[3px] ${k==='dilution'?'border border-dashed border-amber-500 bg-amber-100':''}" style="${k==='dilution'?'':`background:${t.dot}`}"></span>${t.label}</div>`).join('');
  const edgesHtml=Object.entries(EDGE).map(([k,v])=>`<div class="flex items-center gap-1.5 text-[11px] text-slate-600"><svg width="26" height="8"><line x1="1" y1="4" x2="25" y2="4" stroke="${v.color}" stroke-width="2" ${v.dash?`stroke-dasharray="${v.dash}"`:''} stroke-linecap="round"/></svg>${v.label}</div>`).join('');
  $('#legendBody').innerHTML=`<div class="grid grid-cols-2 gap-x-3 gap-y-1">${nodesHtml}</div><div class="h-px bg-slate-100"></div><div class="grid grid-cols-2 gap-x-3 gap-y-1">${edgesHtml}</div>
  <div class="rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1.5 text-[10.5px] leading-snug text-amber-900"><b>Dilution</b> = metric ↑ while goal ✗. A guardrail that stays flat while the primary rises is the tell.</div>`;
  $('#legendBody').classList.toggle('hidden',!ui.legendOpen);
  $('#legendChev').classList.toggle('rotate-180',!ui.legendOpen);
}
on($('#legendToggle'),'click',()=>{ui.legendOpen=!ui.legendOpen; renderLegend();});

/* ---------- Panel ---------- */
const sectionTitle=t=>`<div class="font-mono text-[9.5px] font-semibold uppercase tracking-[.12em] text-slate-400 mb-2">${t}</div>`;
const inputCls='w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[12.5px] focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400';

function renderPanel(){
  document.querySelectorAll('.tab').forEach(b=>{const on=b.dataset.tab===ui.tab; b.classList.toggle('border-slate-900',on); b.classList.toggle('text-slate-900',on); b.classList.toggle('border-transparent',!on); b.classList.toggle('text-slate-500',!on);});
  const lg=$('#tabLog'); if(lg) lg.innerHTML=`<i class="fa-solid fa-clock-rotate-left mr-1.5"></i>Log${(doc.log||[]).length?` <span class="ml-0.5 rounded-full bg-slate-100 px-1.5 text-[10px] font-semibold text-slate-600">${doc.log.length}</span>`:''}`;
  $('#panelBody').innerHTML = ui.tab==='experiment'?experimentHTML():ui.tab==='log'?logHTML():inspectorHTML();
}
document.querySelectorAll('.tab').forEach(b=>on(b,'click',()=>{ui.tab=b.dataset.tab; renderPanel();}));

function inspectorHTML(){
  if(!ui.sel) return emptyInspector();
  if(ui.sel.kind==='edge'){
    const e=edge(ui.sel.id); if(!e) return emptyInspector();
    const a=node(e.from), b=node(e.to), k=EDGE[e.kind];
    return `<div id="inspector-edge" class="p-5 space-y-5">
      <div class="flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full" style="background:${k.color}"></span><span class="text-[13px] font-semibold">Connector</span></div>
      <div class="rounded-xl border border-slate-200 p-3 space-y-2 text-[12px]">
        <button data-action="selNode" data-id="${a.id}" class="block w-full text-left hover:text-indigo-700"><span class="text-slate-400">From</span> · ${esc(a.title)}</button>
        <div class="flex items-center gap-2 text-slate-400"><i class="fa-solid fa-arrow-down text-[10px]"></i><button data-action="swap" class="text-[11px] font-medium text-indigo-600 hover:underline">Swap direction</button></div>
        <button data-action="selNode" data-id="${b.id}" class="block w-full text-left hover:text-indigo-700"><span class="text-slate-400">To</span> · ${esc(b.title)}</button>
      </div>
      <label class="block">${sectionTitle('Type')}<select data-ebind="kind" class="${inputCls}">${Object.entries(EDGE).map(([kk,v])=>`<option value="${kk}" ${kk===e.kind?'selected':''}>${v.label}</option>`).join('')}</select></label>
      <p class="-mt-3 text-[11px] leading-snug text-slate-500">${KIND_DESC[e.kind]}</p>
      <label class="block">${sectionTitle('Label')}<input data-ebind="label" value="${esc(e.label)}" placeholder="e.g. inflates ↑" class="${inputCls}"></label>
      <button data-action="delete" class="w-full h-9 rounded-lg border border-rose-200 text-rose-600 text-[12.5px] font-medium hover:bg-rose-50"><i class="fa-regular fa-trash-can mr-1.5"></i>Delete connector</button>
    </div>`;
  }
  const n=node(ui.sel.id); if(!n) return emptyInspector();
  const T=TYPES[n.type], m=n.meta||{}, H=HELP[n.type]||{};
  const conns=doc.edges.filter(e=>e.from===n.id||e.to===n.id).map(e=>{
    const other=node(e.from===n.id?e.to:e.from); const out=e.from===n.id;
    return `<button data-action="selEdge" data-id="${e.id}" class="w-full flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-50 text-left text-[12px]"><span class="w-2 h-2 shrink-0 rounded-full" style="background:${EDGE[e.kind].color}"></span><i class="fa-solid ${out?'fa-arrow-right':'fa-arrow-left'} text-[10px] text-slate-400"></i><span class="truncate flex-1">${esc(other?.title)}</span><span class="text-[10.5px] text-slate-400 shrink-0">${esc(e.label||EDGE[e.kind].label)}</span></button>`;
  }).join('') || `<p class="text-[12px] text-slate-400 px-2">No connections yet.</p>`;
  const behavior=['intended','dilution'].includes(n.type);
  const sid=solFor(n.id);
  return `<div id="inspector-node" class="p-5 space-y-5">
    <div class="flex items-center gap-2.5"><span class="w-8 h-8 rounded-lg grid place-items-center text-white text-[12px]" style="background:${T.dot}"><i class="fa-solid ${T.icon}"></i></span><div><div class="text-[13px] font-semibold">${T.label}</div><div class="text-[11px] text-slate-500">${T.sub||(behavior?'Behavior':'Real outcome')}</div></div></div>
    ${guideHTML(n)}
    <label class="block">${sectionTitle('Box type')}<select data-bind="type" class="${inputCls}">${Object.entries(TYPES).map(([k,t])=>`<option value="${k}" ${k===n.type?'selected':''}>${t.label}</option>`).join('')}</select></label>
    <label class="block">${sectionTitle('Title')}<textarea data-bind="title" rows="3" placeholder="${esc(H.titlePh||'')}" class="${inputCls} resize-none">${esc(n.title)}</textarea></label>
    <label class="block">${sectionTitle('Note')}<textarea data-bind="note" rows="2" class="${inputCls} resize-none" placeholder="${esc(H.descPh||'')}">${esc(n.note)}</textarea></label>
    ${behavior?`<div>${sectionTitle('Effect (the Goodhart 2×2)')}<div class="grid grid-cols-2 gap-2">
      <label class="block"><span class="text-[11px] text-slate-500">On metric</span><select data-bind="meta.metric" class="${inputCls} mt-1">${[['up','↑ Raises'],['flat','– No change'],['down','↓ Lowers']].map(([v,l])=>`<option value="${v}" ${(m.metric||'up')===v?'selected':''}>${l}</option>`).join('')}</select></label>
      <label class="block"><span class="text-[11px] text-slate-500">On goal</span><select data-bind="meta.goal" class="${inputCls} mt-1">${[['up','↑ Advances'],['none','✗ No effect'],['down','↓ Harms']].map(([v,l])=>`<option value="${v}" ${(m.goal||(n.type==='intended'?'up':'none'))===v?'selected':''}>${l}</option>`).join('')}</select></label>
    </div></div>`:''}
    ${n.type==='dilution'?`<div>${sectionTitle('Goodhart type')}<div class="space-y-1.5">${Object.entries(GOODHART).map(([k,d])=>`<button data-action="goodhart" data-v="${k}" class="w-full text-left rounded-lg border px-3 py-2 ${m.goodhart===k?'border-amber-400 bg-amber-50':'border-slate-200 hover:bg-slate-50'}"><div class="flex items-center gap-2 text-[12px] font-semibold"><i class="fa-${m.goodhart===k?'solid fa-circle-dot text-amber-600':'regular fa-circle text-slate-300'} text-[11px]"></i>${k}</div><div class="text-[11px] text-slate-500 leading-snug mt-0.5 pl-5">${d}</div></button>`).join('')}</div></div>`:''}
    ${n.type==='assumption'?`<div>${sectionTitle('Risk category')}<select data-bind="meta.risk" class="${inputCls}">${['Desirability','Usability','Feasibility','Viability'].map(v=>`<option ${(m.risk||'Desirability')===v?'selected':''}>${v}</option>`).join('')}</select><p class="mt-1.5 text-[11px] text-slate-500 leading-snug">Desirability: do they care? Usability: can they use it? Feasibility: can we build it? Viability: is it compliant and worth it?</p></div>`:''}
    ${archiveBlock(n)}
    <div>${sectionTitle('Connections')}<div class="space-y-0.5 -mx-2">${conns}</div>
      <button data-action="connectFrom" class="mt-2 w-full h-9 rounded-lg border border-dashed border-indigo-300 text-indigo-700 text-[12px] font-medium hover:bg-indigo-50"><i class="fa-solid fa-bezier-curve mr-1.5"></i>Draw a connector from this box</button>
    </div>
    <div class="flex gap-2">
      ${sid?`<button data-action="openExp" class="flex-1 h-9 rounded-lg bg-slate-900 text-white text-[12px] font-medium"><i class="fa-solid fa-flask mr-1.5"></i>Experiment card</button>`:''}
      <button data-action="delete" class="${sid?'w-10':'flex-1'} h-9 rounded-lg border border-rose-200 text-rose-600 text-[12px] font-medium hover:bg-rose-50"><i class="fa-regular fa-trash-can"></i>${sid?'':' Delete box'}</button>
    </div>
  </div>`;
}
/* ---------- Archive, signature & decision log ---------- */
function guideHTML(n){
  const H=HELP[n.type]; if(!H) return '';
  return `<details id="guidance" data-help ${ui.helpOpen!==false?'open':''} class="group rounded-xl border border-slate-200 bg-slate-50/70">
    <summary class="flex cursor-pointer list-none items-center gap-2 px-3.5 py-2.5 text-[12px] font-semibold text-slate-700"><i class="fa-solid fa-circle-info text-slate-400"></i>How to fill this in<i class="fa-solid fa-chevron-down ml-auto text-[10px] text-slate-400 transition group-open:rotate-180"></i></summary>
    <div class="px-3.5 pb-3.5 space-y-3">
      <p class="text-[11.5px] font-medium text-slate-500">${esc(H.sub)}</p>
      <p class="text-[12px] leading-relaxed text-slate-700">${esc(H.help)}</p>
      <div class="rounded-lg border border-slate-200 bg-white p-2.5"><div class="font-mono text-[9px] font-semibold uppercase tracking-[.12em] text-slate-400">Enterprise example</div><p class="mt-1 text-[11.5px] italic leading-snug text-slate-600">“${esc(H.ex)}”</p><button data-action="useExample" class="mt-2 text-[11px] font-medium text-indigo-600 hover:underline">Use as title</button></div>
    </div></details>`;
}
function archStrip(n){
  const a=n.meta?.archived; if(!a) return '';
  return `<div class="mx-3 mt-2 rounded-md bg-slate-200 px-2 py-1 text-[10px] font-medium text-slate-700 flex items-center gap-1.5"><i class="fa-solid fa-box-archive text-[9px]"></i><span class="truncate">Archived ${fmtD(a.at)} · ${esc(a.by)}</span></div>`;
}
function archiveBlock(n){
  const a=n.meta?.archived, d=ui.archDraft, open=ui.archOpen===n.id, label=TYPES[n.type].label.toLowerCase();
  if(!open){
    if(a) return `<div id="archive-banner" class="rounded-xl border border-slate-300 bg-slate-50 p-3.5 space-y-3">
      <div class="flex items-center gap-2 text-[12.5px] font-semibold text-slate-700"><i class="fa-solid fa-box-archive text-slate-500"></i>Archived</div>
      <dl class="text-[11.5px] grid grid-cols-[66px_1fr] gap-y-1.5 text-slate-600"><dt class="text-slate-400">Date</dt><dd>${fmtDT(a.at)}</dd><dt class="text-slate-400">Signed by</dt><dd class="font-semibold italic text-slate-800">${esc(a.by)}</dd><dt class="text-slate-400">Rationale</dt><dd class="leading-snug">${esc(a.reason)}</dd></dl>
      <button data-action="archOpen" class="w-full h-9 rounded-lg border border-slate-300 bg-white text-[12px] font-medium hover:bg-slate-100"><i class="fa-solid fa-box-open mr-1.5"></i>Restore…</button></div>`;
    return `<button data-action="archOpen" class="w-full h-9 rounded-lg border border-slate-300 text-slate-700 text-[12px] font-medium hover:bg-slate-50"><i class="fa-solid fa-box-archive mr-1.5"></i>Archive this ${label}…</button>`;
  }
  const restore=!!a;
  const casc=n.type==='solution'?`<label class="flex items-start gap-2 text-[11.5px] text-slate-600 leading-snug"><input type="checkbox" data-arch="cascade" ${d.cascade?'checked':''} class="mt-0.5 accent-slate-900"><span>${restore?'Also restore behaviors archived with it':'Also archive its intended &amp; dilution behaviors'}</span></label>`:'';
  return `<div id="archive-form" class="rounded-xl border border-slate-300 bg-white p-3.5 space-y-3 shadow-sm">
    <div class="flex items-center gap-2 text-[12.5px] font-semibold"><i class="fa-solid ${restore?'fa-box-open':'fa-box-archive'} text-slate-500"></i>${restore?'Restore':'Archive'} this ${label}</div>
    <p class="text-[11px] text-slate-500 leading-snug">${restore?'It returns to the tree and experiment cards.':'Nothing is deleted. It stays on the canvas faded and drops out of experiment cards.'} The decision is logged.</p>
    <div class="flex items-center gap-2 rounded-lg bg-slate-50 px-2.5 py-2 text-[11.5px] text-slate-600"><i class="fa-regular fa-calendar text-slate-400"></i>Date stamp <span class="ml-auto font-medium text-slate-800">${fmtDT(new Date().toISOString())}</span></div>
    <label class="block"><span class="text-[11px] text-slate-500">Signed by <span class="text-rose-500">*</span></span><input data-arch="by" value="${esc(d.by)}" placeholder="Your name" class="${inputCls} mt-1 italic"></label>
    <label class="block"><span class="text-[11px] text-slate-500">Rationale <span class="text-rose-500">*</span></span><textarea data-arch="reason" rows="3" placeholder="${restore?'Why is it coming back?':'Why is this being archived? e.g. disproved in test, metric gamed, superseded by…'}" class="${inputCls} mt-1 resize-none">${esc(d.reason)}</textarea></label>
    ${casc}
    ${ui.archErr?`<p class="text-[11.5px] font-medium text-rose-600"><i class="fa-solid fa-circle-exclamation mr-1"></i>Signature and rationale are both required.</p>`:''}
    <div class="flex gap-2"><button data-action="archCancel" class="h-9 px-3 rounded-lg border border-slate-200 text-[12px] font-medium hover:bg-slate-50">Cancel</button><button data-action="archConfirm" class="flex-1 h-9 rounded-lg bg-slate-900 text-white text-[12px] font-medium hover:bg-slate-800">Sign &amp; ${restore?'restore':'archive'}</button></div>
  </div>`;
}
function stampNode(n,restore,by,reason,at){
  n.meta=n.meta||{};
  if(restore) delete n.meta.archived; else n.meta.archived={at,by,reason};
  doc.log=doc.log||[];
  doc.log.push({id:uid(),at,by,action:restore?'restore':'archive',nodeId:n.id,nodeTitle:n.title,nodeType:n.type,reason});
}
function confirmArchive(){
  const n=node(ui.sel?.id); if(!n) return; const d=ui.archDraft;
  if(!d.by.trim()||!d.reason.trim()){ui.archErr=true; renderPanel(); return;}
  const at=new Date().toISOString(), by=d.by.trim(), reason=d.reason.trim(), restore=isArch(n);
  const prevAt=n.meta?.archived?.at;
  if(n.type==='solution'&&d.cascade){
    const kids=doc.edges.filter(e=>e.from===n.id).map(e=>node(e.to)).filter(Boolean);
    if(restore) kids.filter(c=>c.meta?.archived?.at===prevAt).forEach(c=>stampNode(c,true,by,reason+` (restored with “${n.title}”)`,at));
    else kids.filter(c=>['intended','dilution'].includes(c.type)&&!isArch(c)).forEach(c=>stampNode(c,false,by,reason+` (cascaded from “${n.title}”)`,at));
  }
  stampNode(n,restore,by,reason,at);
  try{localStorage.setItem('ost-signer',by)}catch(e){}
  ui.archOpen=null; ui.archErr=false; ui.archDraft.reason=''; ui.archDraft.cascade=false;
  if(hidden(n)) ui.sel=null;
  save(); render();
}
function logHTML(){
  const L=[...(doc.log||[])].reverse();
  if(!L.length) return `<div id="log-empty" class="p-5"><div class="rounded-xl border border-dashed border-slate-300 p-5 text-center"><i class="fa-solid fa-box-archive text-slate-400 text-lg"></i><p class="mt-1.5 text-[12.5px] font-medium">No decisions logged yet</p><p class="text-[11.5px] text-slate-500 leading-snug">Archiving or restoring any box records the date, signer and rationale here.</p></div></div>`;
  return `<div id="decision-log" class="p-5 space-y-2.5">${sectionTitle(`Decision log · ${L.length}`)}${L.map(l=>{
    const T=TYPES[l.nodeType]||TYPES.solution, arch=l.action==='archive', live=!!node(l.nodeId);
    return `<${live?'button data-action="selNode" data-id="'+l.nodeId+'"':'div'} class="w-full text-left block rounded-xl border border-slate-200 p-3 ${live?'hover:border-slate-300':''}">
      <div class="flex items-center gap-2"><span class="inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold ${arch?'bg-slate-100 text-slate-700':'bg-emerald-50 text-emerald-700'}"><i class="fa-solid ${arch?'fa-box-archive':'fa-box-open'} text-[9px]"></i>${arch?'Archived':'Restored'}</span><span class="rounded-md px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider ${T.chip}">${T.label}</span></div>
      <div class="mt-1.5 text-[12.5px] font-semibold leading-snug">${esc(l.nodeTitle)}</div>
      <p class="mt-1 border-l-2 border-slate-200 pl-2 text-[11.5px] leading-snug text-slate-600">${esc(l.reason)}</p>
      <div class="mt-2 flex items-center gap-1.5 text-[10.5px] text-slate-400"><i class="fa-regular fa-calendar"></i>${fmtDT(l.at)}<span class="mx-0.5">·</span><span class="font-medium italic text-slate-600">${esc(l.by)}</span></div>
    </${live?'button':'div'}>`;}).join('')}</div>`;
}
function updateArchBtn(){
  const c=doc.nodes.filter(isArch).length, b=$('#btnArchView'); if(!b) return;
  b.innerHTML=`<i class="fa-solid ${ui.showArchived?'fa-eye':'fa-eye-slash'} text-slate-500"></i><span class="hidden sm:inline">Archived · ${c}</span>`;
  b.classList.toggle('bg-slate-100',!ui.showArchived);
}
on($('#btnArchView'),'click',()=>{
  ui.showArchived=!ui.showArchived;
  if(ui.sel?.kind==='node'&&hidden(node(ui.sel.id)||{})) ui.sel=null;
  render();
});
function emptyInspector(){
  return `<div id="inspector-empty" class="p-5 space-y-5">
    <div class="rounded-xl border border-dashed border-slate-300 p-4 text-center"><i class="fa-regular fa-hand-pointer text-slate-400 text-lg"></i><p class="mt-1.5 text-[12.5px] font-medium">Select a box or connector</p><p class="text-[11.5px] text-slate-500">Its fields and connections appear here.</p></div>
    <div>${sectionTitle('How to read the tree')}<ol class="space-y-2 text-[12px] text-slate-600">
      <li class="flex gap-2"><span class="w-5 h-5 shrink-0 rounded-full bg-slate-100 grid place-items-center text-[10px] font-semibold">1</span>A <b>solution</b> is shipped to evoke an <b class="text-emerald-700">intended behavior</b>.</li>
      <li class="flex gap-2"><span class="w-5 h-5 shrink-0 rounded-full bg-slate-100 grid place-items-center text-[10px] font-semibold">2</span>It can also evoke <b class="text-amber-700">dilution behaviors</b> that raise the same <b class="text-sky-700">primary metric</b> without advancing the goal.</li>
      <li class="flex gap-2"><span class="w-5 h-5 shrink-0 rounded-full bg-slate-100 grid place-items-center text-[10px] font-semibold">3</span><b class="text-violet-700">Tipping points</b> are the conditions (stakes, targets) that switch dilution on.</li>
      <li class="flex gap-2"><span class="w-5 h-5 shrink-0 rounded-full bg-slate-100 grid place-items-center text-[10px] font-semibold">4</span>Each dilution is <b class="text-rose-700">exposed by a guardrail</b> that rises only with real behavior.</li>
    </ol></div>
    <div>${sectionTitle('Shortcuts')}<div class="grid grid-cols-2 gap-1.5 text-[11.5px] text-slate-600">
      ${[['V','Select & move'],['C','Connect'],['F','Fit view'],['Del','Delete'],['Dbl-click','Edit text'],['Ctrl+scroll','Zoom']].map(([k,l])=>`<div class="flex items-center gap-2"><kbd class="font-mono text-[10px] rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5">${k}</kbd>${l}</div>`).join('')}
    </div></div>
  </div>`;
}

function experimentHTML(){
  const sols=doc.nodes.filter(n=>n.type==='solution'&&!isArch(n));
  if(!sols.length) return `<div class="p-5"><div class="rounded-xl border border-dashed border-slate-300 p-5 text-center text-[12.5px] text-slate-500">No active solution. Add a <b>Solution</b> box or restore an archived one.</div></div>`;
  let sol=node(ui.expSol); if(!sol||sol.type!=='solution'||isArch(sol)){sol=sols[0]; ui.expSol=sol.id;}
  const outs=id=>doc.edges.filter(e=>e.from===id).map(e=>node(e.to)).filter(n=>n&&!isArch(n));
  const ins=id=>doc.edges.filter(e=>e.to===id).map(e=>node(e.from)).filter(n=>n&&!isArch(n));
  const uniq=a=>[...new Map(a.map(n=>[n.id,n])).values()];
  const kids=outs(sol.id);
  const intended=kids.filter(n=>n.type==='intended');
  const dils=kids.filter(n=>n.type==='dilution');
  const metrics=uniq([...kids,...intended.flatMap(b=>outs(b.id)),...dils.flatMap(b=>outs(b.id))].filter(n=>n.type==='metric'));
  const guards=uniq([...kids,...dils.flatMap(d=>outs(d.id)),...metrics.flatMap(m=>outs(m.id))].filter(n=>n.type==='guardrail'));
  const tips=uniq(dils.flatMap(d=>ins(d.id)).filter(n=>n.type==='tipping'));
  const assumptions=kids.filter(n=>n.type==='assumption');
  const opp=ins(sol.id).find(n=>n.type==='opportunity');
  const checks=[
    ['Linked to an opportunity',!!opp],
    ['Intended behavior named',intended.length>0],
    ['Primary metric linked',metrics.length>0],
    ['At least one dilution point named',dils.length>0],
    ['Every dilution has a guardrail',dils.length>0&&dils.every(d=>outs(d.id).some(n=>n.type==='guardrail'))],
    ['Every dilution has a Goodhart type',dils.length>0&&dils.every(d=>d.meta?.goodhart)],
    ['Tipping points identified',tips.length>0],
    ['Leap-of-faith assumption named',assumptions.length>0],
    ['Every assumption has a quick test',assumptions.length>0&&assumptions.every(a=>outs(a.id).some(n=>n.type==='experiment'))],
  ];
  const score=checks.filter(c=>c[1]).length, pct=Math.round(score/checks.length*100);
  const exp=sol.meta?.exp||{}; const group=exp.group??'Culture Shapers';
  const lc=s=>s?s.charAt(0).toLowerCase()+s.slice(1):'';
  const mk=(t,c)=>`<span class="font-semibold ${c}">${esc(t)}</span>`;
  const hyp=`If we ship ${mk(sol.title,'text-slate-900')} to the closed group ${mk(group||'[test group]','text-indigo-700')}, people will ${intended[0]?mk(lc(intended[0].title),'text-emerald-700'):'<span class="text-slate-400">[intended behavior]</span>'}, raising ${metrics.length?mk(metrics.map(m=>m.title).join(', '),'text-sky-700'):'<span class="text-slate-400">[primary metric]</span>'} <i>and</i> ${guards.length?mk(guards.map(g=>g.title).join(' and '),'text-rose-700')+' will hold or rise':'<span class="text-slate-400">[guardrails]</span> will hold'}.`;

  const sigRows=[...metrics.map(m=>[m,'Primary','↑','↑','text-sky-700']),...guards.map(g=>[g,'Guardrail','↑ / holds','– or ↓','text-rose-700'])].map(([n,role,ok,bad,c])=>
    `<tr class="border-t border-slate-100"><td class="py-2 pr-2"><div class="text-[12px] font-medium leading-snug">${esc(n.title)}</div><div class="text-[10.5px] ${c}">${role}</div></td><td class="py-2 px-2 text-center text-[12px] font-semibold text-emerald-700">${ok}</td><td class="py-2 pl-2 text-center text-[12px] font-semibold ${role==='Primary'?'text-amber-700':'text-rose-600'}">${bad}</td></tr>`).join('');

  const dilCards=dils.map(d=>{
    const gs=outs(d.id).filter(n=>n.type==='guardrail'); const ts=ins(d.id).filter(n=>n.type==='tipping');
    return `<button data-action="selNode" data-id="${d.id}" class="w-full text-left rounded-xl border border-dashed border-amber-300 bg-amber-50/60 p-3 hover:border-amber-400">
      <div class="flex items-start gap-2"><i class="fa-solid fa-triangle-exclamation text-amber-500 text-[11px] mt-1"></i><div class="flex-1 min-w-0"><div class="text-[12px] font-semibold leading-snug">${esc(d.title)}</div>
      <div class="mt-1.5 flex flex-wrap gap-1">${d.meta?.goodhart?`<span class="rounded-md bg-white border border-amber-300 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">${esc(d.meta.goodhart)}</span>`:`<span class="rounded-md bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-600">No Goodhart type</span>`}
      ${ts.map(t=>`<span class="rounded-md bg-violet-100 px-1.5 py-0.5 text-[10px] font-medium text-violet-800"><i class="fa-solid fa-bolt text-[8px] mr-0.5"></i>triggered</span>`).join('').slice(0,400)}</div>
      <div class="mt-1.5 text-[11px] text-slate-600">${gs.length?`<i class="fa-solid fa-shield-halved text-rose-500 mr-1"></i>Exposed by ${gs.map(g=>`<b>${esc(g.title)}</b>`).join(', ')}`:`<span class="text-rose-600 font-medium"><i class="fa-solid fa-circle-exclamation mr-1"></i>No guardrail — this dilution would go unseen</span>`}</div></div></div></button>`;
  }).join('') || `<p class="text-[12px] text-slate-400">No dilution points linked to this solution yet.</p>`;

  const asCards=assumptions.map(a=>{
    const ts=outs(a.id).filter(n=>n.type==='experiment');
    return `<button data-action="selNode" data-id="${a.id}" class="w-full text-left rounded-xl border border-yellow-300 bg-yellow-50/60 p-3 hover:border-yellow-400"><div class="flex items-start gap-2"><i class="fa-solid fa-circle-question text-yellow-600 text-[11px] mt-1"></i><div class="flex-1 min-w-0"><div class="text-[12px] font-semibold leading-snug">${esc(a.title)}</div><span class="mt-1.5 inline-block rounded-md bg-white border border-yellow-300 px-1.5 py-0.5 text-[10px] font-semibold text-yellow-800">${esc(a.meta?.risk||'Desirability')}</span>${ts.length?ts.map(t=>`<div class="mt-1.5 text-[11px] leading-snug text-slate-600"><i class="fa-solid fa-flask-vial text-teal-600 mr-1"></i>${esc(t.title)}</div>`).join(''):`<div class="mt-1.5 text-[11px] font-medium text-rose-600"><i class="fa-solid fa-circle-exclamation mr-1"></i>No test yet</div>`}</div></div></button>`;
  }).join('')||`<p class="text-[12px] text-slate-400">No assumptions linked to this solution yet.</p>`;
  const field=(k,l,ph)=>`<label class="block"><span class="text-[11px] text-slate-500">${l}</span><input data-exp="${k}" value="${esc(exp[k]||'')}" placeholder="${ph}" class="${inputCls} mt-1"></label>`;

  return `<div id="experiment-card" class="p-5 space-y-6">
    <div>
      <div class="flex items-center justify-between mb-2">${sectionTitle('Solution under test')}<span class="text-[10px] text-slate-400 -mt-2"><i class="fa-solid fa-rotate mr-1"></i>Live from tree</span></div>
      <select data-action="expSol" class="${inputCls} font-medium">${sols.map(s=>`<option value="${s.id}" ${s.id===sol.id?'selected':''}>${esc(s.title)}</option>`).join('')}</select>
      ${opp?`<p class="mt-2 text-[11.5px] text-slate-500 leading-snug"><i class="fa-solid fa-lightbulb text-indigo-400 mr-1"></i>For: ${esc(opp.title)}</p>`:''}
    </div>

    <div id="exp-group" class="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3.5">
      <div class="flex items-center justify-between"><span class="font-mono text-[9.5px] font-semibold uppercase tracking-[.12em] text-indigo-700"><i class="fa-solid fa-users mr-1.5"></i>Primary closed test group</span><span class="rounded-md bg-white border border-indigo-200 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">Placeholder</span></div>
      <input data-exp="group" value="${esc(group)}" placeholder="Name of the closed group" class="${inputCls} mt-2 font-semibold">
      <p class="mt-1.5 text-[11px] leading-snug text-indigo-900/70">Every experiment runs first with this closed group. Replace the name once a dedicated group exists.</p>
    </div>

    <div id="exp-completeness" class="rounded-xl border border-slate-200 p-3.5">
      <div class="flex items-center justify-between"><span class="text-[12px] font-semibold">Experiment readiness</span><span class="font-mono text-[11px] ${score===checks.length?'text-emerald-700':'text-amber-700'}">${score}/${checks.length}</span></div>
      <div class="mt-2 h-1.5 rounded-full bg-slate-100 overflow-hidden"><div class="h-full rounded-full ${score===checks.length?'bg-emerald-500':'bg-amber-500'}" style="width:${pct}%"></div></div>
      <ul class="mt-3 space-y-1.5">${checks.map(([l,ok])=>`<li class="flex items-center gap-2 text-[11.5px] ${ok?'text-slate-600':'text-slate-900 font-medium'}"><i class="fa-solid ${ok?'fa-circle-check text-emerald-500':'fa-circle-exclamation text-amber-500'} text-[11px]"></i>${l}</li>`).join('')}</ul>
    </div>

    <div id="exp-hypothesis">${sectionTitle('Hypothesis')}<p class="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-[12.5px] leading-relaxed text-slate-700">${hyp}</p></div>

    <div id="exp-assumptions">${sectionTitle(`Assumptions &amp; quick tests (${assumptions.length})`)}<div class="space-y-2">${asCards}</div></div>

    <div id="exp-signature">${sectionTitle('Signature — what each outcome looks like')}
      <table class="w-full"><thead><tr class="text-[10px] uppercase tracking-wider text-slate-400"><th class="text-left font-semibold pb-1">Metric</th><th class="font-semibold pb-1 px-2 text-emerald-600">Intended</th><th class="font-semibold pb-1 pl-2 text-amber-600">Diluted</th></tr></thead><tbody>${sigRows||`<tr><td colspan="3" class="text-[12px] text-slate-400 py-2">Link metrics to see the signature.</td></tr>`}</tbody></table>
    </div>

    <div id="exp-dilutions">${sectionTitle(`Dilution risks (${dils.length})`)}<div class="space-y-2">${dilCards}</div></div>

    <div id="exp-hold">${sectionTitle('Hold constant during the test')}
      ${tips.length?`<ul class="space-y-1.5">${tips.map(t=>`<li class="flex gap-2 rounded-lg bg-violet-50 border border-violet-200 px-3 py-2 text-[11.5px] text-violet-900 leading-snug"><i class="fa-solid fa-ban text-violet-500 text-[10px] mt-1"></i><span>Don’t introduce: <b>${esc(t.title)}</b></span></li>`).join('')}</ul>`:`<p class="text-[12px] text-slate-400">No tipping points linked.</p>`}
    </div>

    <div id="exp-decision">${sectionTitle('Decision rule')}
      <div class="grid grid-cols-[auto_1fr_1fr] gap-1.5 text-[11px]">
        <div></div><div class="text-center text-[10px] font-semibold text-slate-500 pb-0.5">Guardrails ↑ / hold</div><div class="text-center text-[10px] font-semibold text-slate-500 pb-0.5">Guardrails – / ↓</div>
        <div class="flex items-center text-[10px] font-semibold text-slate-500 pr-1 [writing-mode:vertical-rl] rotate-180 justify-center">Primary ↑</div>
        <div class="rounded-lg bg-emerald-50 border border-emerald-200 p-2.5"><div class="font-semibold text-emerald-800"><i class="fa-solid fa-rocket mr-1"></i>Ship</div><div class="text-emerald-900/70 leading-snug mt-0.5">Real behavior change.</div></div>
        <div class="rounded-lg bg-amber-50 border border-amber-300 p-2.5"><div class="font-semibold text-amber-800"><i class="fa-solid fa-triangle-exclamation mr-1"></i>Dilution</div><div class="text-amber-900/70 leading-snug mt-0.5">Goodhart in action. Pause, find which dilution fired.</div></div>
        <div class="flex items-center text-[10px] font-semibold text-slate-500 pr-1 [writing-mode:vertical-rl] rotate-180 justify-center">Primary –</div>
        <div class="rounded-lg bg-sky-50 border border-sky-200 p-2.5"><div class="font-semibold text-sky-800"><i class="fa-solid fa-eye-slash mr-1"></i>Blind spot</div><div class="text-sky-900/70 leading-snug mt-0.5">Value the metric misses. Revisit the metric.</div></div>
        <div class="rounded-lg bg-slate-50 border border-slate-200 p-2.5"><div class="font-semibold text-slate-700"><i class="fa-solid fa-arrows-rotate mr-1"></i>Kill / iterate</div><div class="text-slate-500 leading-snug mt-0.5">Solution didn’t evoke the behavior.</div></div>
      </div>
    </div>

    <div id="exp-setup">${sectionTitle('Setup')}
      <div class="space-y-2.5">
        ${field('cohort','Control / comparison group','e.g. matched non-participants')}
        ${field('duration','Duration','e.g. 6 weeks')}
        ${field('success','Success threshold (primary)','e.g. +15 pts vs control')}
        ${field('floor','Guardrail floor','e.g. ≥ control')}
        ${field('owner','Owner','Team or trio')}
      </div>
    </div>
  </div>`;
}

const pb=$('#panelBody');
on(pb,'toggle',e=>{ if(e.target.hasAttribute&&e.target.hasAttribute('data-help')) ui.helpOpen=e.target.open; },{capture:true});
on(pb,'input',e=>{
  const t=e.target;
  if(t.dataset.arch){ ui.archDraft[t.dataset.arch]=t.type==='checkbox'?t.checked:t.value; return; }
  if(t.dataset.bind&&ui.sel?.kind==='node'){
    const n=node(ui.sel.id); const p=t.dataset.bind;
    if(p.startsWith('meta.')){n.meta=n.meta||{}; n.meta[p.slice(5)]=t.value;}
    else if(p==='type'){ n.type=t.value; n.meta=n.meta||{}; if(t.value==='dilution'){n.meta.goal=n.meta.goal||'none';n.meta.metric=n.meta.metric||'up';n.meta.goodhart=n.meta.goodhart||'Adversarial';} if(t.value==='intended'){n.meta.goal='up';n.meta.metric=n.meta.metric||'up';} }
    else n[p]=t.value;
    save(t.tagName!=='SELECT');
    if(t.tagName==='SELECT'){renderNodes(); renderEdges(); renderPanel();} else {renderNodes(); renderEdges();}
  }
  if(t.dataset.ebind&&ui.sel?.kind==='edge'){const ed=edge(ui.sel.id); ed[t.dataset.ebind]=t.value; save(t.tagName!=='SELECT'); renderEdges(); if(t.tagName==='SELECT') renderPanel();}
  if(t.dataset.exp){const s=node(ui.expSol); s.meta=s.meta||{}; s.meta.exp=s.meta.exp||{}; s.meta.exp[t.dataset.exp]=t.value; save();}
  if(t.dataset.action==='expSol'){ui.expSol=t.value; renderPanel();}
});
on(pb,'click',e=>{
  const b=e.target.closest('[data-action]'); if(!b||b.tagName==='SELECT') return;
  const a=b.dataset.action;
  if(a==='useExample'){const n=node(ui.sel.id), H=n&&HELP[n.type]; if(H){n.title=H.ex; save(); renderNodes(); renderEdges(); renderPanel();}}
  else if(a==='archOpen'){ui.archOpen=ui.sel.id; ui.archErr=false; ui.archDraft.reason=''; ui.archDraft.cascade=false; renderPanel();}
  else if(a==='archCancel'){ui.archOpen=null; ui.archErr=false; renderPanel();}
  else if(a==='archConfirm') confirmArchive();
  else if(a==='goodhart'){const n=node(ui.sel.id); n.meta=n.meta||{}; n.meta.goodhart=b.dataset.v; save(); renderNodes(); renderEdges(); renderPanel();}
  else if(a==='delete') deleteSel();
  else if(a==='selEdge') select({kind:'edge',id:b.dataset.id});
  else if(a==='selNode'){ if(hidden(node(b.dataset.id))){ui.layer='goodhart'; renderLayerToggle(); render();} const keep=ui.tab; select({kind:'node',id:b.dataset.id}); if(e.target.closest('#experiment-card')){ui.tab=keep; renderPanel();} }
  else if(a==='connectFrom'){const id=ui.sel.id; setMode('connect'); ui.connectFrom=id; updateConnectHint(); refreshNodeClasses();}
  else if(a==='openExp'){ui.tab='experiment'; renderPanel();}
  else if(a==='swap'){const ed=edge(ui.sel.id); [ed.from,ed.to]=[ed.to,ed.from]; save(); renderEdges(); renderPanel();}
});

/* ---------- Mermaid ---------- */
function toMermaid(){
  const ids={}; doc.nodes.filter(n=>!isArch(n)).forEach((n,i)=>ids[n.id]='N'+(i+1));
  const clean=s=>String(s||'').replace(/"/g,"'").replace(/[\[\]{}|<>]/g,' ');
  const shape={goal:['["🎯 ','"]'],opportunity:['(["💡 ','"])'],solution:['["🧩 ','"]'],intended:['["✅ ','"]'],dilution:['["⚠️ ','"]'],tipping:['>"⚡ ','"]'],metric:['[("📏 ','")]'],guardrail:['{{"🛡️ ','"}}'],assumption:['("❓ ','")'],experiment:[`[["🧪 `,`"]]`]};
  const L=['flowchart LR'];
  doc.nodes.filter(n=>!isArch(n)).forEach(n=>{const [a,b]=shape[n.type]; let extra=''; if(n.type==='dilution'&&n.meta?.goodhart) extra=`<br/><i>Goodhart: ${n.meta.goodhart}</i>`; L.push(`  ${ids[n.id]}${a}${clean(n.title)}${extra}${b}:::${n.type}`);});
  const styles=[];
  doc.edges.forEach((e,i)=>{
    if(!ids[e.from]||!ids[e.to]) return;
    const lab=e.label?`|${clean(e.label)}|`:'';
    const arrow={tree:'-->',intended:'-->',dilution:'-.->',guard:'==>',trigger:'-.->',assume:'-->',test:'-->'}[e.kind]||'-->';
    L.push(`  ${ids[e.from]} ${arrow}${lab} ${ids[e.to]}`);
    styles.push(`  linkStyle ${styles.length} stroke:${EDGE[e.kind].color},stroke-width:2px`);
  });
  L.push('',...styles,'',
    '  classDef goal fill:#134e4a,color:#fff,stroke:#134e4a',
    '  classDef opportunity fill:#eef2ff,stroke:#6366f1,color:#312e81',
    '  classDef solution fill:#fff,stroke:#334155,color:#0f172a',
    '  classDef intended fill:#ecfdf5,stroke:#059669,color:#064e3b',
    '  classDef dilution fill:#fffbeb,stroke:#d97706,stroke-dasharray:5 4,color:#78350f',
    '  classDef tipping fill:#f5f3ff,stroke:#7c3aed,color:#4c1d95',
    '  classDef metric fill:#f0f9ff,stroke:#0284c7,color:#0c4a6e',
    '  classDef guardrail fill:#fff1f2,stroke:#e11d48,color:#881337',
    '  classDef assumption fill:#fefce8,stroke:#ca8a04,color:#713f12',
    '  classDef experiment fill:#f0fdfa,stroke:#0d9488,color:#134e4a');
  return L.join('\n');
}
function openModal(){$('#mermaidOut').value=toMermaid(); $('#modal').classList.remove('hidden'); $('#modal').classList.add('flex');}
function closeModal(){$('#modal').classList.add('hidden'); $('#modal').classList.remove('flex');}
on($('#btnMermaid'),'click',openModal);
on($('#modalClose'),'click',closeModal);
on($('#modal'),'click',e=>{if(e.target.id==='modal') closeModal();});
on($('#copyMermaid'),'click',()=>{
  const ta=$('#mermaidOut'); ta.select();
  (navigator.clipboard?navigator.clipboard.writeText(ta.value):Promise.reject()).catch(()=>document.execCommand('copy'));
  const s=$('#copyMermaid span'); s.textContent='Copied'; setTimeout(()=>s.textContent='Copy code',1400);
});
on($('#btnReset'),'click',()=>{doc=example(); doc.log=[]; ui.archOpen=null; ui.sel=null; ui.expSol='solA'; ui.tab='experiment'; save(); render(); fit();});

/* ---------- Boot ---------- */
function render(){renderNodes(); renderEdges(); renderPanel(); updateArchBtn();}
renderLayerToggle(); renderLegend(); setMode('select'); render(); updateUndo();
requestAnimationFrame(()=>{renderEdges(); fit();});
if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>{renderEdges(); fit();});
on(window,'resize',()=>fit());

return () => ac.abort();
}