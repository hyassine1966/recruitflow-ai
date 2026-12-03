/* ================= ICONS & UI ATOMS ================= */
const P={home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1z"/>',brief:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6"/>',cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',check:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8 12 3 3 5-6"/>',spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21a2 2 0 0 0 4 0"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',plus:'<path d="M12 5v14M5 12h14"/>',upload:'<path d="M12 15V3M7 8l5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',file:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',right:'<path d="M5 12h14M13 6l6 6-6 6"/>',chev:'<path d="m9 6 6 6-6 6"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',link:'<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',pin:'<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',note:'<path d="M4 4h16v12l-4 4H4z"/><path d="M16 20v-4h4M8 9h8M8 13h5"/>',send:'<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',userx:'<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M17 8l5 5M22 8l-5 5"/>',move:'<path d="M4 12h14M12 6l6 6-6 6"/><path d="M4 6v12"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',alert:'<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',ok:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',video:'<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m16 10 6-3v10l-6-3"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',db:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',build:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M8 10h.01M16 10h.01M12 10h.01M8 14h.01M16 14h.01M12 14h.01"/>',edu:'<path d="M22 10 12 5 2 10l10 5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',flag:'<path d="M4 22V4M4 4h13l-2 4 2 4H4"/>',eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>'};
const ic=(n,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${P[n]||''}</svg>`;
const HUES=['#4f46e5','#0f766e','#b45309','#be185d','#1d4ed8','#7c3aed','#0e7490','#4d7c0f','#9f1239','#475569'];
const hue=s=>HUES[[...s].reduce((h,c)=>h*31+c.charCodeAt(0)>>>0,7)%HUES.length];
const ini=n=>n.split(' ').filter(w=>/^[A-ZÀ-Ý]/.test(w)).map(w=>w[0]).slice(0,2).join('');
const av=(n,c='')=>`<span class="av ${c}" style="background:${hue(n)}">${esc(ini(n))}</span>`;
const stageCls={NEW:'',SCREENING:'pri',INTERVIEW:'pri',FINAL:'pri',OFFER:'warn',HIRED:'ok'};
const stB=s=>`<span class="badge ${stageCls[s]}">${STAGE_L[s]}</span>`;
const evB=s=>`<span class="badge ${ST[s][1]}">${ST[s][0]}</span>`;
const prioB=p=>`<span class="badge ${p==='High'?'bad':p==='Medium'?'warn':''}">${p}</span>`;
const btn=(a,label,{p='',q='',cls='',icon=''}={})=>`<button class="btn ${cls}" data-a="${a}" data-p="${esc(p)}" data-q="${esc(q)}">${icon?ic(icon,'s'):''}${label}</button>`;
const basis=t=>`<div class="basis">${ic('db','s')}<span>Based on: ${t}</span></div>`;
function evDots(c,a){return`<span class="edots" title="${esc(mustRows(c,a).map(r=>r.req+': '+ST[r.status][0]).join('\n'))}">${mustRows(c,a).map(r=>`<i class="${r.status==='found'?'f':r.status==='partial'?'p':'n'}"></i>`).join('')}</span>`}
const ivThisWeek=()=>{const[a,b]=weekBounds();return S.interviews.filter(i=>i.at>=a&&i.at<b&&app(i.app)?.status!=='rejected')};

/* ================= STATE / ROUTER ================= */
let RT={v:'home'};
const UI={vacView:'cards',vacFilter:'All',cf:{q:'',vac:'',stage:'',loc:'',flag:''},vcf:'',ivTab:'upcoming',taskTab:'open',copilot:false,lastMove:null,aiTasks:null};
function go(v,o={}){if(UI.playing){try{speechSynthesis.cancel()}catch(e){}UI.playing=null}RT=Object.assign({v},o);UI.ctxIv=null;render();window.scrollTo(0,0);closeSearch()}
const NAVMAP={home:'home',vacancies:'vacancies',vac:'vacancies',newvac:'vacancies',candidates:'candidates',cand:'candidates',interviews:'interviews',tasks:'tasks',copilot:'copilot',voice:'voice',call:'voice',screening:'voice',reports:'reports',notifs:'notifs',settings:'settings',search:''};
function render(){
 document.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('on',b.dataset.p===NAVMAP[RT.v]));
 const V=VIEWS[RT.v]||VIEWS.home;$('#view').innerHTML=V();
 $('#tcnt').textContent=S.tasks.filter(t=>t.status==='open').length;{const n=S.screenings.filter(x=>x.review==='required').length;$('#vcnt').textContent=n||'';$('#vcnt').style.display=n?'':'none'}
 const un=S.notifications.filter(n=>!n.read).length;$('#ndot').textContent=un;$('#ndot').style.display=un?'grid':'none';
 afterRender();renderChat()}
function afterRender(){bindKanban();drawCharts()}
const $=(s,r=document)=>r.querySelector(s);

/* ================= VIEWS ================= */
const VIEWS={};
function morning(){
 const fm=fbMissing(),yest=fm.filter(i=>dayLabel(i.at)==='Yesterday'),st=staleApps();
 const nm=vApps('v1').filter(a=>a.stage==='NEW'&&allMust(cand(a.cand),a));
 const tod=S.interviews.filter(i=>i.status==='scheduled'&&sameDay(i.at,Date.now())&&vac(app(i.app).vac).rec===ME).sort((a,b)=>a.at-b.at);
 const nx=tod[0]||S.interviews.filter(i=>i.status==='scheduled'&&i.at>Date.now()).sort((a,b)=>a.at-b.at)[0];
 const items=[
 {h:'Interview feedback',t:fm.length?(yest.length===fm.length?`${fm.length} interview${fm.length>1?'s were':' was'} completed yesterday but feedback is still missing.`:`${fm.length} completed interview${fm.length>1?'s are':' is'} still missing feedback.`):'All completed interviews have feedback. Nothing to chase today.',
  a:fm.length?['reqfb','Request feedback']:null,b:fm.length?`${fm.length} interviews with status “completed” and no feedback record (${fm.map(i=>cand(app(i.app).cand).name).join(', ')}).`:'interview records.'},
 {h:'Candidate follow-up',t:st.length?`${st.length} candidate${st.length>1?'s have':' has'} had no communication for more than 5 working days.`:'Every active candidate was contacted in the last 5 working days.',
  a:st.length?['flt','Review candidates','stale']:null,b:'last logged communication per active application, counted in working days.'},
 {h:'AI Consultant HR',t:nm.length?`${nm.length} new candidate${nm.length>1?'s meet':' meets'} all explicit must-have requirements and ${nm.length>1?'are':'is'} ready for recruiter review.`:'No new applications waiting for review.',
  a:nm.length?['vacc','Review candidates','v1']:null,b:`evidence found for each of the ${vac('v1').must.length} must-have requirements in the CV (${nm.map(a=>cand(a.cand).name).join(', ')||'none'}). This is not a ranking.`},
 {h:'Interview preparation',t:nx?`You have an interview with ${cand(app(nx.app).cand).name} ${sameDay(nx.at,Date.now())?'at':dayLabel(nx.at).toLowerCase()+' at'} ${fmtT(nx.at)}.`:'No upcoming interviews scheduled.',
  a:nx?['prepc','Prepare interview',app(nx.app).cand]:null,b:nx?`${nx.type} for ${vac(app(nx.app).vac).title} with ${nx.ivs.map(uname).join(', ')}.`:'interview calendar.'}];
 return items}
VIEWS.home=()=>{
 const hr=new Date().getHours(),greet=hr<12?'Good morning':hr<18?'Good afternoon':'Good evening';
 const kpis=[['Open Vacancies',S.vacancies.filter(v=>v.status!=='Closed').length,'brief','vacancies',`${S.vacancies.filter(v=>v.status==='Active').length} active · ${S.vacancies.filter(v=>v.status==='On hold').length} on hold`],
  ['Active Candidates',activeApps().length,'users','candidates',`${activeApps().filter(a=>a.stage==='NEW').length} in New stage`],
  ['Interviews This Week',ivThisWeek().length,'cal','interviews',`${ivThisWeek().filter(i=>i.status==='scheduled').length} still to come`],
  ['Offers Pending',offersPending().length,'file','offers',`${offersPending().filter(a=>a.offer?.status==='Pending approval').length} awaiting approval`]];
 const m=morning();const fm=fbMissing(),st=staleApps(),nm=vApps('v1').filter(a=>a.stage==='NEW'&&allMust(cand(a.cand),a)),oa=offersPending().filter(a=>a.offer?.status==='Pending approval');
 const pr=[[fm.length,'candidates awaiting interview feedback','bad','reqfb','Request feedback',''],[st.length,'candidates have not received an update for more than 5 working days','warn','flt','Review candidates','stale'],[nm.length,'high-priority candidates need recruiter review','pri','vacc','Review candidates','v1'],[oa.length,'offers await approval','warn','flt','View offers','offers']];
 const up=S.interviews.filter(i=>i.status==='scheduled').sort((a,b)=>a.at-b.at).slice(0,6);
 const acts=[...S.activities].sort((a,b)=>b.at-a.at).slice(0,9);
 return`<div class="ph"><div><h1>Home</h1><p>${fmtD(Date.now())} · Recruitment overview for ${esc(uname(ME))}</p></div><div class="row">${btn('newvac','Create vacancy',{icon:'plus'})}${btn('cpopen','Ask Claudruit',{cls:'ai',icon:'spark'})}</div></div>
 <div class="grid g4">${kpis.map(k=>`<div class="card kpi" style="cursor:pointer" data-a="kpi" data-p="${k[3]}"><div class="l"><span class="ic">${ic(k[2],'s')}</span>${k[0]}</div><div class="v">${k[1]}</div><div class="d">${k[4]}</div></div>`).join('')}</div>
 <section class="aibox mr" style="margin-top:16px" aria-label="Morning Recruiter">
  <div class="row between"><span class="aitag">${ic('spark','s')} MORNING RECRUITER</span><span class="small muted">Prepared ${fmtT(Math.min(Date.now(),today(8)))} from ${activeApps().length} active applications, ${S.interviews.length} interviews and ${S.tasks.filter(t=>t.status==='open').length} open tasks</span></div>
  <div class="hello" style="margin-top:12px">${greet}, ${esc(uname(ME).split(' ')[0])}.</div>
  <div class="muted">Here are your recruitment priorities for today.</div>
  <div class="items">${m.map((x,i)=>`<div class="mri"><span class="n">${i+1}</span><div class="grow" style="flex:1"><h4>${x.h.toUpperCase()}</h4><p>${esc(x.t)}</p>${x.a?`<div class="row"><span class="small muted">Recommended action:</span>${btn(x.a[0],x.a[1],{p:x.a[2]||'',cls:'sm p'})}</div>`:''}<div class="basis small">${ic('db','s')}<span>${esc(x.b)}</span></div></div></div>`).join('')}</div>
  <div class="guard">Morning Recruiter prioritises administrative work. It does not make or recommend hiring decisions.</div>
 </section>
 <h2 style="margin:26px 0 12px">Your priorities</h2>
 <div class="grid g4">${pr.map(p=>`<div class="card prio"><div class="row"><span class="lvl" style="background:var(--${p[2]==='pri'?'pri':p[2]})"></span><span class="big">${p[0]}</span></div><div>${p[1]}</div><div style="margin-top:auto">${btn(p[3],p[4]+' '+ic('right','s'),{p:p[5],cls:'sm'})}</div></div>`).join('')}</div>
 <div class="grid g-main" style="margin-top:20px">
  <div class="card"><div class="ch"><h2>Upcoming interviews</h2>${btn('nav','View all',{p:'interviews',cls:'sm ghost'})}</div>
   <div class="tw" style="margin-top:12px"><table class="t"><thead><tr><th>Candidate</th><th>Position</th><th>Date / time</th><th>Interviewer</th><th>Interview type</th></tr></thead><tbody>
   ${up.map(i=>{const a=app(i.app),c=cand(a.cand);return`<tr class="click" data-a="cand" data-p="${c.id}" data-q="${a.id}"><td><div class="who">${av(c.name,'sm')}<b>${esc(c.name)}</b></div></td><td>${esc(vac(a.vac).title)}</td><td class="nowrap">${dayLabel(i.at)} · ${fmtT(i.at)}</td><td>${esc(i.ivs.map(uname).join(', '))}</td><td><span class="badge">${i.type}</span></td></tr>`}).join('')||`<tr><td colspan="5" class="empty">No upcoming interviews.</td></tr>`}</tbody></table></div></div>
  <div class="card"><div class="ch"><h2>Recent activity</h2></div><div class="pad">${actFeed(acts)}</div></div>
 </div>`};
function actFeed(acts){return acts.length?`<div class="tl">${acts.map(e=>`<div class="tli ${e.user===ME?'':'sys'}"><div>${e.cand&&cand(e.cand)?`<a data-a="cand" data-p="${e.cand}" data-q="${e.app||''}" href="#">${esc(e.event)}</a>`:esc(e.event)}</div><div class="when">${rel(e.at)} · ${esc(uname(e.user))}${e.vac?' · '+esc(vac(e.vac)?.title||''):''}</div></div>`).join('')}</div>`:'<div class="empty">No activity yet.</div>'}

/* ---------- Vacancies ---------- */
function stageBar(vid){const ap=vApps(vid);const n=ap.length||1;const sh=['#c7d2fe','#a5b4fc','#818cf8','#6366f1','#4338ca','#15803d'];
 return`<div class="prog" title="${STAGES.map(s=>STAGE_L[s]+': '+ap.filter(a=>a.stage===s).length).join(' · ')}">${STAGES.map((s,i)=>`<i style="width:${ap.filter(a=>a.stage===s).length/n*100}%;background:${sh[i]}"></i>`).join('')}</div>`}
VIEWS.vacancies=()=>{
 const list=S.vacancies.filter(v=>UI.vacFilter==='All'||v.status===UI.vacFilter);
 return`<div class="ph"><div><h1>Vacancies</h1><p>${S.vacancies.length} vacancies · ${activeApps().length} active candidates</p></div><div class="row">
 <div class="seg">${['All','Active','On hold'].map(f=>`<button class="${UI.vacFilter===f?'on':''}" data-a="vacf" data-p="${f}">${f}</button>`).join('')}</div>
 <div class="seg"><button class="${UI.vacView==='cards'?'on':''}" data-a="vacv" data-p="cards" aria-label="Cards">${ic('grid','s')}</button><button class="${UI.vacView==='table'?'on':''}" data-a="vacv" data-p="table" aria-label="Table">${ic('list','s')}</button></div>
 ${btn('newvac','Create Vacancy',{cls:'p',icon:'plus'})}</div></div>
 ${UI.vacView==='cards'?`<div class="grid g3">${list.map(v=>{const ap=vApps(v.id);const att=ap.filter(a=>wdSince(a)>5).length+fbMissing().filter(i=>app(i.app).vac===v.id).length;
 return`<div class="card pad" style="cursor:pointer;display:flex;flex-direction:column;gap:12px" data-a="vac" data-p="${v.id}">
  <div class="row between"><h3>${esc(v.title)}</h3><span class="badge ${v.status==='Active'?'ok':'warn'}">${v.status}</span></div>
  <div class="small muted" style="margin-top:-8px">${esc(v.dept)} · ${esc(v.loc)} · ${v.type} · ${v.model}</div>
  <div class="row small">${av(uname(v.hm),'sm')}<span>Hiring manager: <b>${esc(uname(v.hm))}</b></span></div>
  ${stageBar(v.id)}
  <div class="row between small"><span><b class="num">${ap.length}</b> candidates</span><span><b class="num">${daysOpen(v)}</b> days open</span>${att?`<span class="flag">${ic('alert','s')}${att} need attention</span>`:'<span class="muted">On track</span>'}</div></div>`}).join('')}</div>`
 :`<div class="card tw"><table class="t"><thead><tr><th>Vacancy</th><th>Department</th><th>Hiring manager</th><th>Location</th><th>Employment type</th><th style="text-align:right">Candidates</th><th>Status</th><th style="text-align:right">Days open</th></tr></thead><tbody>
 ${list.map(v=>`<tr class="click" data-a="vac" data-p="${v.id}"><td><b>${esc(v.title)}</b></td><td>${esc(v.dept)}</td><td>${esc(uname(v.hm))}</td><td>${esc(v.loc)}</td><td>${v.type}</td><td class="num" style="text-align:right">${vApps(v.id).length}</td><td><span class="badge ${v.status==='Active'?'ok':'warn'}">${v.status}</span></td><td class="num" style="text-align:right">${daysOpen(v)}</td></tr>`).join('')}</tbody></table></div>`}`};

/* ---------- Create vacancy ---------- */
function blankDraft(){return{title:'',dept:'',hm:'u2',loc:'',type:'Full-time',model:'Hybrid',salary:'',desc:'',must:[],nice:[],ai:{}}}
VIEWS.newvac=()=>{const d=UI.draft||(UI.draft=blankDraft());
 const inp=(f,l,ph='',cls='')=>`<div class="field ${cls}"><label for="f_${f}">${l}</label><input class="in" id="f_${f}" data-in="draft" data-f="${f}" value="${esc(d[f])}" placeholder="${esc(ph)}"></div>`;
 const sel=(f,l,opts)=>`<div class="field"><label for="f_${f}">${l}</label><select class="in" id="f_${f}" data-in="draft" data-f="${f}">${opts.map(o=>Array.isArray(o)?o:[o,o]).map(([v,t])=>`<option value="${esc(v)}" ${d[f]===v?'selected':''}>${esc(t)}</option>`).join('')}</select></div>`;
 const reqs=(k,l,ex)=>`<div class="card pad"><div class="row between"><h3>${l}</h3><span class="small muted">${d[k].length} added</span></div>
  <div class="reqed" style="margin-top:12px">${d[k].map((r,i)=>`<div class="rq"><span>${esc(r)}</span><button class="iconbtn" style="width:30px;height:30px" data-a="reqdel" data-p="${k}" data-q="${i}" aria-label="Remove">${ic('x','s')}</button></div>`).join('')||`<div class="small muted">e.g. ${ex}</div>`}</div>
  <div class="row" style="margin-top:10px;flex-wrap:nowrap"><input class="in" id="rq_${k}" placeholder="Add a structured requirement" data-enter="reqadd" data-p="${k}">${btn('reqadd','Add',{p:k,icon:'plus'})}</div></div>`;
 const ai=d.ai;
 return`<div class="crumb"><a data-a="nav" data-p="vacancies">Vacancies</a>${ic('chev','s')}<span>New vacancy</span></div>
 <div class="ph"><div><h1>Create vacancy</h1><p>Structured requirements power the evidence comparison for every candidate.</p></div><div class="row">${btn('nav','Cancel',{p:'vacancies'})}${btn('savevac','Save & publish',{cls:'p'})}</div></div>
 <div class="grid g-main"><div class="col" style="gap:16px">
 <div class="card pad"><h3 style="margin-bottom:14px">Job information</h3><div class="form">
  ${inp('title','Job title *','e.g. Talent Acquisition Specialist','full')}${inp('dept','Department','e.g. Talent Acquisition')}
  ${sel('hm','Hiring manager',S.users.filter(u=>u.id!==ME).map(u=>[u.id,u.name]))}${inp('loc','Location','e.g. Antwerp')}
  ${sel('type','Employment type',['Full-time','Part-time','Contract','Internship'])}${sel('model','Work model',['Hybrid','On-site','Remote'])}${inp('salary','Salary range','e.g. €45,000 – €55,000')}
  <div class="field full"><div class="row between"><label for="f_desc">Job description</label>${btn('gen','Generate with AI',{p:'jd',cls:'sm ai',icon:'spark'})}</div><textarea class="in" id="f_desc" data-in="draft" data-f="desc" rows="10" placeholder="Describe the role, or add requirements and let AI draft it.">${esc(d.desc)}</textarea>${ai.jd?'<div class="small muted">AI draft inserted. Review and edit before publishing.</div>':''}</div>
 </div></div>
 ${reqs('must','Must-have requirements','Minimum 3 years recruitment experience · Experience with ATS platforms · Dutch and English · Stakeholder management')}
 ${reqs('nice','Nice-to-have requirements','AI experience · Consulting experience · Workday experience · HR transformation experience')}
 </div>
 <div class="col" style="gap:16px"><div class="aibox pad"><span class="aitag">${ic('spark','s')} GENERATE WITH AI</span><p class="small muted" style="margin:10px 0 12px">Drafts are built from your title and structured requirements. You review and edit everything.</p>
  <div class="col" style="gap:8px">${btn('gen','Job description',{p:'jd',icon:'file'})}${btn('gen','Screening questions',{p:'screen',icon:'list'})}${btn('gen','Interview questions',{p:'iq',icon:'users'})}${btn('gen','Structured interview scorecard',{p:'score',icon:'check'})}</div></div>
  ${ai.screen?`<div class="card pad"><div class="row between"><h4>Screening questions</h4><span class="aitag">AI draft</span></div><div class="gen" style="margin-top:8px">${esc(ai.screen)}</div></div>`:''}
  ${ai.iq?`<div class="card pad"><div class="row between"><h4>Interview questions</h4><span class="aitag">AI draft</span></div><div class="gen" style="margin-top:8px">${esc(ai.iq)}</div></div>`:''}
  ${ai.score?`<div class="card pad"><div class="row between"><h4>Interview scorecard</h4><span class="aitag">AI draft</span></div>${scoreTable(ai.score)}</div>`:''}
 </div></div>`};
const scoreTable=sc=>`<div class="tw" style="margin-top:8px"><table class="t small"><thead><tr><th>Criterion</th><th>What evidence looks like</th></tr></thead><tbody>${sc.map(r=>`<tr><td><b>${esc(r.r)}</b><div class="small muted">${r.t}</div></td><td>${esc(r.good)}<div class="small muted">Rate: ${LEVELS.join(' · ')}</div></td></tr>`).join('')}</tbody></table></div>`;

/* ---------- Vacancy detail ---------- */
VIEWS.vac=()=>{const v=vac(RT.id);if(!v)return'<div class="empty">Vacancy not found.</div>';const tab=RT.tab||'overview';const ap=vApps(v.id);
 const tabs=['overview','pipeline','candidates','interviews','activity','insights'];
 return`<div class="crumb"><a data-a="nav" data-p="vacancies">Vacancies</a>${ic('chev','s')}<span>${esc(v.title)}</span></div>
 <div class="ph"><div><div class="row"><h1>${esc(v.title)}</h1><span class="badge ${v.status==='Active'?'ok':'warn'}">${v.status}</span></div>
 <p>${esc(v.dept)} · ${esc(v.loc)} / ${v.model} · ${v.type} · Hiring manager ${esc(uname(v.hm))} · Recruiter ${esc(uname(v.rec))}</p></div>
 <div class="row">${btn('askvac','Ask Claudruit',{p:v.id,cls:'ai',icon:'spark'})}${btn('addcand','Add candidate',{p:v.id,icon:'plus'})}${btn('upload','Upload CV',{p:v.id,cls:'p',icon:'upload'})}</div></div>
 <div class="tabs" role="tablist">${tabs.map(t=>`<button role="tab" class="${t===tab?'on':''}" data-a="vtab" data-p="${t}">${t[0].toUpperCase()+t.slice(1)}${t==='candidates'?` <span class="muted">${ap.length}</span>`:''}</button>`).join('')}</div>
 ${VT[tab](v,ap)}`};
function vacSummary(v,ap){const nw=ap.filter(a=>a.stage==='NEW').length,fm=fbMissing().filter(i=>app(i.app).vac===v.id).length,st=ap.filter(a=>wdSince(a)>5).length;
 const avg=STAGES.slice(0,5).map(s=>{const l=ap.filter(a=>a.stage===s);return[s,l.length?l.reduce((x,a)=>x+daysIn(a),0)/l.length:0]}).sort((a,b)=>b[1]-a[1])[0];
 const ok=fm<=3&&st<=3;return{text:`Recruitment activity is ${ok?'progressing normally':'slowing down and needs attention'}. ${ap.length} candidates are currently active. ${nw} candidate${nw===1?' is':'s are'} awaiting recruiter screening and ${fm} interview${fm===1?' requires':'s require'} feedback.${st?` ${st} candidate${st>1?'s have':' has'} had no update for more than 5 working days.`:''}${avg&&avg[1]>5?` Candidates spend the longest in ${STAGE_L[avg[0]]} (avg. ${avg[1].toFixed(1)} days).`:''}`,
  b:`${ap.length} active applications, stage dates, ${S.interviews.filter(i=>app(i.app).vac===v.id).length} interview records and communication log.`}}
const VT={};
VT.overview=(v,ap)=>{const s=vacSummary(v,ap);
 const cov=r=>ap.filter(a=>rawEvidence(cand(a.cand),r).status==='found').length;
 return`<div class="grid g-main"><div class="col" style="gap:16px">
 <div class="aibox pad"><span class="aitag">${ic('spark','s')} AI VACANCY SUMMARY</span><p style="margin:10px 0 0;font-size:15px">${esc(s.text)}</p>${basis(esc(s.b))}</div>
 <div class="card pad"><h3>Job information</h3><div class="kv" style="margin-top:12px">${[['Department',v.dept],['Location',v.loc],['Work model',v.model],['Employment type',v.type],['Salary range',v.salary||'—'],['Opened',fmtD(v.openedAt)]].map(([k,x])=>`<div><small>${k}</small><b>${esc(x)}</b></div>`).join('')}</div>
 <div class="hr"></div><p style="margin:0" class="muted">${esc(v.desc)}</p></div>
 <div class="card"><div class="ch"><h3>Requirements</h3><span class="small muted">Evidence coverage across ${ap.length} active candidates</span></div><div class="pad">
 ${[['Must-have',v.must],['Nice-to-have',v.nice]].map(([t,l])=>`<h4 style="margin:4px 0 8px">${t}</h4>${l.map(r=>{const n=cov(r);return`<div class="bars"><div class="br"><span>${esc(r)}</span><span class="tr"><i style="width:${ap.length?n/ap.length*100:0}%;${t==='Nice-to-have'?'background:#a5b4fc':''}"></i></span><span class="num small muted" style="text-align:right">${n}/${ap.length}</span></div></div>`}).join('')}`).join('<div style="height:10px"></div>')}
 </div></div></div>
 <div class="col" style="gap:16px">
 <div class="card pad"><h3>Team</h3>${[[v.hm,'Hiring manager'],[v.rec,'Recruiter']].map(([u,r])=>`<div class="who" style="margin-top:12px">${av(uname(u))}<div><b>${esc(uname(u))}</b><small>${r}</small></div></div>`).join('')}</div>
 <div class="card pad"><div class="row between"><h3>Recruitment progress</h3><span class="small muted">${daysOpen(v)} days open</span></div>
 <div class="bars" style="margin-top:10px">${STAGES.map(s=>{const n=S.applications.filter(a=>a.vac===v.id&&a.status!=='rejected'&&a.stage===s).length;return`<div class="br" style="grid-template-columns:110px minmax(0,1fr) 30px"><span>${STAGE_L[s]}</span><span class="tr"><i style="width:${n/Math.max(1,ap.length)*100}%"></i></span><b class="num" style="text-align:right">${n}</b></div>`}).join('')}</div>
 <div class="small muted" style="margin-top:8px">${ap.length} active candidates · ${S.applications.filter(a=>a.vac===v.id&&a.status==='rejected').length} rejected</div></div>
 ${v.ai.screen||v.ai.iq?`<div class="card pad"><h3>Interview kit</h3><p class="small muted">AI drafts saved with this vacancy.</p>${btn('vtab','Open in Insights',{p:'insights',cls:'sm'})}</div>`:''}
 </div></div>`};
VT.pipeline=(v,ap)=>`<div class="row between" style="margin-bottom:12px"><div class="legend"><span>Must-have evidence:</span><span class="row" style="gap:5px"><span class="edots"><i class="f"></i></span>found</span><span class="row" style="gap:5px"><span class="edots"><i class="p"></i></span>partial</span><span class="row" style="gap:5px"><span class="edots"><i class="n"></i></span>none / unknown</span><span>· Drag cards to change stage. You decide every move.</span></div></div>
 <div class="kb">${STAGES.map(s=>{const l=S.applications.filter(a=>a.vac===v.id&&a.status!=='rejected'&&a.stage===s).sort((a,b)=>a.stageSince-b.stageSince);
 return`<div class="kcol" data-stage="${s}"><header>${STAGE_L[s].toUpperCase()}<span>${l.length}</span></header>${l.map(a=>kcard(a)).join('')}</div>`}).join('')}</div>`;
function kcard(a){const c=cand(a.cand);const fm=ivOfApp(a.id).some(i=>i.status==='completed'&&!i.feedback);const st=wdSince(a)>5&&a.stage!=='OFFER';const up=nextIv(a.id);
 return`<div class="kc" draggable="true" data-app="${a.id}" data-a="cand" data-p="${c.id}" data-q="${a.id}" tabindex="0">
 <div class="who">${av(c.name,'sm')}<div><b>${esc(c.name)}</b><small>${esc(c.title)}</small></div></div>
 <div class="meta"><span>${c.years!=null?c.years+' yrs':'— yrs'} · ${esc(c.loc||'—')}</span>${evDots(c,a)}</div>
 <div class="chips">${c.skills.slice(0,3).map(s=>`<span class="chip">${esc(s)}</span>`).join('')}</div>
 <div class="meta"><span>${ic('clock','s')} ${daysIn(a)}d in stage</span>${fm?`<span class="flag bad">Feedback missing</span>`:st?`<span class="flag">No update ${wdSince(a)}wd</span>`:up?`<span class="muted">${dayLabel(up.at)} ${fmtT(up.at)}</span>`:''}</div></div>`}
VT.candidates=(v,ap)=>{const f=UI.vcf;let l=ap;
 if(f==='musts')l=l.filter(a=>a.stage==='NEW'&&allMust(cand(a.cand),a));if(f==='stale')l=l.filter(a=>wdSince(a)>5);if(f==='fb')l=l.filter(a=>ivOfApp(a.id).some(i=>i.status==='completed'&&!i.feedback));
 l=[...l].sort((a,b)=>STAGES.indexOf(a.stage)-STAGES.indexOf(b.stage)||a.appliedAt-b.appliedAt);
 return`<div class="card"><div class="filters"><div class="seg">${[['','All'],['musts','New · all must-haves evidenced'],['stale','No update > 5 working days'],['fb','Feedback missing']].map(([k,t])=>`<button class="${f===k?'on':''}" data-a="vcf" data-p="${k}">${t}</button>`).join('')}</div><span class="small muted">Sorted by stage, then application date. Candidates are never ranked by an AI score.</span></div>
 <div class="tw"><table class="t"><thead><tr><th>Candidate</th><th>Stage</th><th>Location</th><th style="text-align:right">Experience</th>${v.must.map((r,i)=>`<th title="${esc(r)}">M${i+1}</th>`).join('')}<th>Last contact</th><th></th></tr></thead><tbody>
 ${l.map(a=>{const c=cand(a.cand);const m=mustRows(c,a);return`<tr class="click" data-a="cand" data-p="${c.id}" data-q="${a.id}"><td><div class="who">${av(c.name,'sm')}<div><b>${esc(c.name)}</b><small>${esc(c.title)}</small></div></div></td><td>${stB(a.stage)}</td><td>${esc(c.loc)}</td><td class="num" style="text-align:right">${c.years??'—'} yrs</td>${m.map(r=>`<td title="${esc(r.req+' — '+r.lines[0])}"><span class="edots"><i class="${r.status==='found'?'f':r.status==='partial'?'p':'n'}"></i></span></td>`).join('')}<td class="nowrap">${wdSince(a)>5?`<span class="flag">${wdSince(a)} working days</span>`:rel(a.lastContact)}</td><td>${ic('chev','s')}</td></tr>`}).join('')||`<tr><td colspan="9" class="empty">No candidates match this filter.</td></tr>`}</tbody></table></div>
 <div class="pad small muted" style="border-top:1px solid var(--line)">${v.must.map((r,i)=>`M${i+1}: ${esc(r)}`).join(' · ')}</div></div>`};
VT.interviews=(v)=>ivTable(S.interviews.filter(i=>app(i.app).vac===v.id).sort((a,b)=>b.at-a.at),true);
VT.activity=(v)=>`<div class="card pad">${actFeed(S.activities.filter(e=>e.vac===v.id).sort((a,b)=>b.at-a.at))}</div>`;
VT.insights=(v,ap)=>{const src={};ap.forEach(a=>{const s=cand(a.cand).source;src[s]=(src[s]||0)+1});
 const avg=STAGES.slice(0,5).map(s=>{const l=ap.filter(a=>a.stage===s);return[s,l.length?l.reduce((x,a)=>x+daysIn(a),0)/l.length:0,l.length]});const mx=Math.max(1,...avg.map(x=>x[1]));
 return`<div class="grid g2">
 <div class="card pad"><h3>Average days in current stage</h3><p class="small muted" style="margin:4px 0 10px">Where candidates wait the longest.</p><div class="bars">${avg.map(([s,d,n])=>`<div class="br"><span>${STAGE_L[s]} <span class="muted">(${n})</span></span><span class="tr"><i style="width:${d/mx*100}%;background:${d>6?'var(--warn)':'var(--pri)'}"></i></span><b class="num" style="text-align:right">${d.toFixed(1)}</b></div>`).join('')}</div></div>
 <div class="card pad"><h3>Candidate sources</h3><p class="small muted" style="margin:4px 0 10px">Active applications by channel.</p><div class="bars">${Object.entries(src).sort((a,b)=>b[1]-a[1]).map(([s,n])=>`<div class="br"><span>${esc(s)}</span><span class="tr"><i style="width:${n/ap.length*100}%"></i></span><b class="num" style="text-align:right">${n}</b></div>`).join('')}</div></div>
 <div class="card pad" style="grid-column:1/-1"><div class="row between"><div><h3>Interview kit</h3><p class="small muted" style="margin:4px 0 0">Generated from the explicit requirements of this vacancy.</p></div><div class="row">${btn('vgen','Generate screening questions',{p:v.id,q:'screen',cls:'sm ai',icon:'spark'})}${btn('vgen','Generate interview questions',{p:v.id,q:'iq',cls:'sm ai',icon:'spark'})}${btn('vgen','Generate scorecard',{p:v.id,q:'score',cls:'sm ai',icon:'spark'})}</div></div>
 <div class="grid g2" style="margin-top:12px">${v.ai.screen?`<div><h4>Screening questions</h4><div class="gen" style="margin-top:6px">${esc(v.ai.screen)}</div></div>`:''}${v.ai.iq?`<div><h4>Interview questions</h4><div class="gen" style="margin-top:6px">${esc(v.ai.iq)}</div></div>`:''}</div>${v.ai.score?`<h4 style="margin-top:12px">Scorecard</h4>${scoreTable(v.ai.score)}`:''}
 ${!v.ai.screen&&!v.ai.iq&&!v.ai.score?'<div class="empty">No interview kit yet.</div>':''}</div>
 <div class="card pad" style="grid-column:1/-1"><div class="guard" style="margin:0">Insights are operational only: stage timing, sources and requirement coverage. No demographic profiling is performed.</div></div></div>`};

/* ---------- Interviews table ---------- */
function ivTable(list,compact){return`<div class="card tw"><table class="t"><thead><tr><th>Candidate</th>${compact?'':'<th>Vacancy</th>'}<th>Interviewer</th><th>Date</th><th>Time</th><th>Interview type</th><th>Status</th><th></th></tr></thead><tbody>
 ${list.map(i=>{const a=app(i.app),c=cand(a.cand);const s=i.status==='scheduled'?['Scheduled','pri']:i.feedback?['Feedback submitted','ok']:['Feedback missing','bad'];
 return`<tr><td><div class="who" style="cursor:pointer" data-a="cand" data-p="${c.id}" data-q="${a.id}">${av(c.name,'sm')}<b>${esc(c.name)}</b></div></td>${compact?'':`<td>${esc(vac(a.vac).title)}</td>`}<td>${esc(i.ivs.map(uname).join(', '))}</td><td class="nowrap">${dayLabel(i.at)}</td><td class="num">${fmtT(i.at)}</td><td>${i.type}${i.online?` <span class="muted small">${ic('video','s')}</span>`:''}</td><td><span class="badge ${s[1]}">${s[0]}</span></td>
 <td style="text-align:right" class="nowrap"><button class="btn sm ai" data-a="ivai" data-p="${i.id}" title="Ask Claudruit about this interview" aria-label="Ask Claudruit about this interview">${ic('spark','s')}</button> ${i.feedback?btn('viewfb','View feedback',{p:i.id,cls:'sm ghost'}):btn('fbform','Enter feedback',{p:i.id,cls:'sm'})}</td></tr>`}).join('')||`<tr><td colspan="8" class="empty">No interviews here.</td></tr>`}</tbody></table></div>`}
VIEWS.interviews=()=>{const t=UI.ivTab;const up=S.interviews.filter(i=>i.status==='scheduled').sort((a,b)=>a.at-b.at),co=S.interviews.filter(i=>i.status==='completed').sort((a,b)=>b.at-a.at),fm=fbMissing();
 const l=t==='upcoming'?up:t==='completed'?co:fm;
 return`<div class="ph"><div><h1>Interviews</h1><p>${ivThisWeek().length} interviews this week</p></div><div class="row">${fm.length?btn('reqfb','Request missing feedback',{icon:'send'}):''}${btn('sched','Schedule interview',{cls:'p',icon:'plus'})}</div></div>
 <div class="tabs">${[['upcoming','Upcoming',up.length],['completed','Completed',co.length],['missing','Feedback Missing',fm.length]].map(([k,l,n])=>`<button class="${t===k?'on':''}" data-a="ivtab" data-p="${k}">${l} <span class="${k==='missing'&&n?'badge bad':'muted'}">${n}</span></button>`).join('')}</div>${ivTable(l)}`};
