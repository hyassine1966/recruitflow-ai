/* ================= LOOKUPS ================= */
const byId=(arr,id)=>arr.find(x=>x.id===id);
const cand=id=>byId(S.candidates,id),vac=id=>byId(S.vacancies,id),app=id=>byId(S.applications,id),user=id=>byId(S.users,id),iv=id=>byId(S.interviews,id),fb=id=>byId(S.feedback,id);
const uname=id=>user(id)?.name||'—';
const appsOfCand=cid=>S.applications.filter(a=>a.cand===cid);
const vApps=vid=>S.applications.filter(a=>a.vac===vid&&a.status==='active'&&a.stage!=='HIRED');
const activeApps=()=>S.applications.filter(a=>a.status==='active'&&a.stage!=='HIRED');
const ivOfApp=aid=>S.interviews.filter(i=>i.app===aid).sort((a,b)=>a.at-b.at);
const fbMissing=()=>S.interviews.filter(i=>i.status==='completed'&&!i.feedback&&app(i.app)?.status==='active').sort((a,b)=>a.at-b.at);
const wdSince=a=>wdBetween(a.lastContact,Date.now());
const staleApps=()=>activeApps().filter(a=>a.stage!=='OFFER'&&wdSince(a)>5).sort((a,b)=>a.lastContact-b.lastContact);
const offersPending=()=>activeApps().filter(a=>a.stage==='OFFER');
const daysIn=a=>Math.max(0,Math.floor((Date.now()-a.stageSince)/DAY));
const daysOpen=v=>Math.max(0,Math.floor((Date.now()-v.openedAt)/DAY));
const primaryApp=cid=>{const l=appsOfCand(cid);return l.find(a=>a.status==='active'&&a.vac==='v1')||l.find(a=>a.status==='active')||l[0]};
const nextIv=aid=>ivOfApp(aid).find(i=>i.status==='scheduled');

/* ================= EVIDENCE ENGINE =================
   Compares explicit CV / profile data against explicit vacancy requirements.
   No overall score. Every statement carries its source. */
const SYN={hr:['hr ','human resources','people','talent','recruit','payroll','hris','employee','hr'],recruitment:['recruit','talent acquisition','sourc'],'data analysis':['data','analyst','analytics'],hris:['hris','workday','successfactors'],payroll:['payroll'],'l&d':['learning','training','l&d'],'employer branding':['employer brand'],marketing:['marketing','brand','content'],analytics:['analytics','data',' bi'],workday:['workday'],'hr administration':['hr admin','hr officer','hr assistant','administrat','hr operations']};
const KW=[
 [/hr technology|ats platform/i,['workday','successfactors','greenhouse','bullhorn','recruitee','smartrecruiters','teamtailor','personio','hris','hr technology','ats'],[],'none'],
 [/stakeholder/i,['stakeholder'],['hiring manager','business partner','client','leadership'],'none'],
 [/\bai\b|artificial intelligence/i,['generative ai','genai','artificial intelligence','machine learning','chatgpt','copilot','nlp','chatbot','ai'],['automat'],'unknown'],
 [/consult/i,['consult','advisory','advises'],[],'none'],
 [/similar hris|hris experience/i,['workday','successfactors','hris','personio','sap hr'],[],'none'],
 [/transformation/i,['transformation','migration','rollout','implementation','change management','redesign'],[],'none'],
 [/workday or successfactors/i,['workday','successfactors'],[],'none'],
 [/sourcing via linkedin/i,['linkedin recruiter'],['sourc'],'none'],
 [/power bi or tableau/i,['power bi','tableau'],[],'none'],
 [/belgian social/i,['belgian social','social legislation','labour law','social secretariat'],[],'none'],
 [/employee relations/i,['employee relations','labour law','social dialogue','unions'],[],'none']];
const LANGS=['Dutch','English','French','German'];
const hit=(text,kw)=>kw.length<=3?new RegExp('\\b'+kw.trim().replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','i').test(text):text.toLowerCase().includes(kw);
function corpus(c){const out=[];
 c.skills.forEach(s=>out.push({src:'Skills',text:s,show:s}));
 c.history.forEach(h=>{out.push({src:'Work history',text:h.role+' at '+h.org,show:`${h.role} at ${h.org}`});
   (h.desc||'').split(/(?<=\.)\s+/).filter(Boolean).forEach(s=>out.push({src:`Work history — ${h.org}`,text:s,show:s.replace(/\.$/,'')}))});
 (c.certs||[]).forEach(s=>out.push({src:'Certifications',text:s,show:s}));
 if(c.summary)out.push({src:'CV summary',text:c.summary,show:c.summary.replace(/\.$/,'')});
 return out}
function findIn(c,kws){const res=[];for(const e of corpus(c)){const k=kws.find(k=>hit(e.text,k));if(k&&!res.some(r=>r.show===e.show))res.push({...e,kw:k})}return res}
const yrs=h=>((h.to||Y)-h.from);
function domainYears(c,domains){const toks=domains.flatMap(d=>SYN[d]||[d]);const roles=c.history.filter(h=>toks.some(t=>hit(h.role+' '+h.desc,t.trim()||t)));return{n:roles.reduce((s,h)=>s+yrs(h),0),roles}}
function rawEvidence(c,req){
 const t=req.toLowerCase();
 const ym=t.match(/(\d+)\+?\s*years?\s+(.*?)\s*experience/);
 if(ym){const min=+ym[1];const doms=ym[2].split(/\s+or\s+/).map(s=>s.trim());const label=(req.match(/years?\s+(.*?)\s*experience/i)||[])[1]||ym[2];
  if(!c.history.length)return{status:'unknown',lines:['No work history available in the profile.']};
  const {n,roles}=domainYears(c,doms);const list=roles.map(h=>`${h.role} at ${h.org} (${h.from}–${h.to||'present'})`).join('; ');
  if(n>=min)return{status:'found',lines:[`≈${n} years in roles related to ${label}: ${list}.`],src:'Work history'};
  if(n>0)return{status:'partial',lines:[`≈${n} year${n>1?'s':''} in related roles (${list}); requirement asks for ${min}+.`],src:'Work history'};
  return{status:'none',lines:[`No roles explicitly related to ${label} found in the work history.`],src:'Work history'}}
 const rl=LANGS.filter(l=>t.includes(l.toLowerCase()));
 if(rl.length&&t.replace(/dutch|english|french|german|and|or|,|\s/g,'')===''){
  const have=rl.filter(l=>c.langs.includes(l)),miss=rl.filter(l=>!c.langs.includes(l));
  if(!c.langs.length)return{status:'unknown',lines:['No languages listed.']};
  if(!miss.length)return{status:'found',lines:[`${rl.length>1?'Both languages':'Language'} listed: ${have.join(', ')}.`],src:'Languages'};
  if(have.length)return{status:'partial',lines:[`Listed: ${have.join(', ')}. Not found: ${miss.join(', ')}.`],src:'Languages'};
  return{status:'none',lines:[`${miss.join(' and ')} not listed in the profile.`],src:'Languages'}}
 let rule=KW.find(r=>r[0].test(req));
 if(!rule){const phrase=t.replace(/\b(experience|with|strong|similar|or|and|in|of)\b/g,' ').replace(/\s+/g,' ').trim();
   const toks=phrase.split(' ').filter(w=>w.length>3);rule=[null,[phrase],toks.length>1?toks:[],'none']}
 const strong=findIn(c,rule[1]);
 if(strong.length)return{status:'found',lines:strong.slice(0,2).map(e=>`${e.src}: “${e.show}”`)};
 const weak=rule[2].length?findIn(c,rule[2]):[];
 if(weak.length)return{status:'partial',lines:weak.slice(0,2).map(e=>`Indirect — ${e.src}: “${e.show}”`)};
 return{status:rule[3],lines:[rule[3]==='unknown'?`No explicit ${req.replace(/ experience/i,'')} experience found. Needs validation.`:`No explicit ${req.toLowerCase().replace(/^strong /,'')} identified in the profile.`]}}
const FBMAP={recruitment:/recruit|hr or/i,stakeholder:/stakeholder/i,technology:/hr technology|ats|hris|workday/i,consulting:/consult/i,ai:/\bai\b/i};
const COMPS=[['recruitment','Recruitment expertise'],['stakeholder','Stakeholder management'],['technology','Technology experience'],['consulting','Consulting skills'],['communication','Communication'],['ai','AI experience']];
function evidence(c,a){
 const v=a?vac(a.vac):null;if(!v)return[];
 const fbs=a?ivOfApp(a.id).filter(i=>i.feedback).map(i=>({i,f:fb(i.feedback)})):[];
 const rows=[...v.must.map(r=>[r,'Must-have']),...v.nice.map(r=>[r,'Nice-to-have'])].map(([req,type])=>{
  const e=rawEvidence(c,req);const row={req,type,status:e.status,lines:[...e.lines],src:e.src};
  for(const {i,f} of fbs)for(const [k,re] of Object.entries(FBMAP)){const lv=f.comps[k];if(!lv||lv==='Not assessed'||!re.test(req))continue;
    row.lines.push(`Interview — ${i.type}, ${fmtD(i.at)} (${uname(f.by)}): ${lv.toLowerCase()}.`);
    if(lv!=='Limited evidence'&&row.status!=='found')row.status='found';
    else if(lv==='Limited evidence'&&(row.status==='none'||row.status==='unknown'))row.status='partial'}
  return row});
 return rows}
const ST={found:['Evidence found','ok'],partial:['Partial evidence','warn'],none:['No evidence found',''],unknown:['Unknown','unk']};
const mustRows=(c,a)=>evidence(c,a).filter(r=>r.type==='Must-have');
const allMust=(c,a)=>{const m=mustRows(c,a);return m.length&&m.every(r=>r.status==='found')};
function missingInfo(c,a){const out=[];if(!c.salary)out.push('Salary expectation');if(!c.avail)out.push('Availability');
 evidence(c,a).filter(r=>r.status==='none'||r.status==='unknown').forEach(r=>out.push(r.req.replace(/^Strong /,'').replace(/^\d\+?\s*years?\s*/,'').replace(/^./,m=>m.toUpperCase())));return out}
const reqShort=r=>r.replace(/^Strong /,'').replace(/^./,m=>m.toUpperCase());

/* ================= NEXT BEST ACTION ================= */
function nextAction(c,a){
 if(!a||a.status!=='active')return{text:a?.status==='rejected'?'Application closed (rejected). No action needed.':'No active application.',btns:[]};
 const miss=missingInfo(c,a).map(lc);const val=miss.length?` and validate ${listJoin(miss)}`:'';
 const up=nextIv(a.id),done=ivOfApp(a.id).filter(i=>i.status==='completed'&&!i.feedback);
 if(done.length)return{text:`Interview feedback from ${listJoin([...new Set(done.flatMap(i=>i.ivs.map(uname)))])} is missing for the ${done[0].type}. Request feedback before deciding the next stage.`,btns:[['reqfb','Request feedback','p'],['note','Add note'],['move','Move stage']]};
 if(a.stage==='OFFER')return{text:`Offer status: ${a.offer?.status||'Pending'}. Follow up on approval and confirm start date${c.avail?'':' and availability'}.`,btns:[['msg','Send message','p'],['note','Add note'],['move','Move stage']]};
 if(up)return{text:`Prepare for the ${up.type} ${['Today','Tomorrow'].includes(dayLabel(up.at))?dayLabel(up.at).toLowerCase():'on '+dayLabel(up.at)} at ${fmtT(up.at)}${val}.`,btns:[['prep','Prepare interview','p'],['note','Add note'],['move','Move stage']]};
 const lastFb=ivOfApp(a.id).filter(i=>i.feedback).pop();
 if(lastFb&&a.stage!=='NEW'&&a.stage!=='SCREENING')return{text:`Feedback for the ${lastFb.type} is in. Review the interview summary and decide the next stage${val}.`,btns:[['move','Move stage','p'],['sched','Schedule interview'],['note','Add note']]};
 if(a.stage==='NEW')return{text:`Review the application and schedule a screening conversation${val}.`,btns:[['screen','Schedule screening','p'],['note','Add note'],['move','Move stage']]};
 if(a.stage==='SCREENING')return{text:`Schedule a screening conversation${val}.`,btns:[['screen','Schedule screening','p'],['note','Add note'],['move','Move stage']]};
 return{text:`Schedule the next interview${val}.`,btns:[['sched','Schedule interview','p'],['note','Add note'],['move','Move stage']]}}
const lc=s=>/^[A-Z]{2}/.test(s)?s:s[0].toLowerCase()+s.slice(1);
function listJoin(a){return a.length<2?(a[0]||''):a.slice(0,-1).join(', ')+' and '+a[a.length-1]}

/* ================= FORMAT ================= */
const DOW=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const fmtD=ts=>{const d=new Date(ts);return`${DOW[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`};
const fmtDs=ts=>{const d=new Date(ts);return`${MON[d.getMonth()]} ${d.getDate()}`};
const fmtT=ts=>{const d=new Date(ts);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
function dayLabel(ts){const d=new Date(ts),n=new Date();const a=new Date(d).setHours(0,0,0,0),b=new Date(n).setHours(0,0,0,0);const k=Math.round((a-b)/DAY);return k===0?'Today':k===1?'Tomorrow':k===-1?'Yesterday':fmtD(ts)}
function rel(ts){const s=(Date.now()-ts)/1000;if(s<60)return'just now';if(s<3600)return Math.floor(s/60)+' min ago';if(sameDay(ts,Date.now()))return Math.floor(s/3600)+' h ago';const k=dayLabel(ts);return k==='Yesterday'?'Yesterday '+fmtT(ts):fmtD(ts)}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ================= CV PARSER (real text extraction + rules) ================= */
const SKILL_DICT=['Recruitment','Talent Acquisition','Sourcing','Workday','Workday Recruiting','SAP SuccessFactors','SuccessFactors','Greenhouse','SmartRecruiters','Bullhorn','Recruitee','Teamtailor','Personio','LinkedIn Recruiter','Stakeholder Management','Employer Branding','Change Management','HR Transformation','HR Analytics','People Analytics','Power BI','Tableau','SQL','Python','Excel','Process Design','Generative AI','ChatGPT','Machine Learning','Payroll','Coaching','Training Design','Onboarding','Employee Relations','HRIS','Interviewing','Project Management','Data Migration','Microsoft Copilot'];
const CITY=['Antwerp','Antwerpen','Brussels','Brussel','Bruxelles','Ghent','Gent','Mechelen','Leuven','Hasselt','Bruges','Brugge','Liège','Namur','Kortrijk','Aalst','Lier','Genk','Ostend'];
const CITY_N={Antwerpen:'Antwerp',Brussel:'Brussels',Bruxelles:'Brussels',Gent:'Ghent',Brugge:'Bruges'};
const SEC=/^(profile|summary|about( me)?|professional summary|experience|work experience|professional experience|employment( history)?|education|skills|key skills|competencies|languages|certifications?|certificates|training)\s*:?$/i;
function parseCV(raw){
 const lines=raw.replace(/\r/g,'').split('\n').map(l=>l.replace(/\s+/g,' ').trim()).filter(Boolean);
 const text=lines.join('\n');const out={found:{}};
 const sections={};let cur='_head';sections[cur]=[];
 for(const l of lines){if(SEC.test(l)&&l.length<40){cur=l.toLowerCase().replace(/:$/,'');sections[cur]=[];}else sections[cur].push(l)}
 const sec=re=>{const k=Object.keys(sections).find(k=>re.test(k));return k?sections[k]:null};
 const head=sections._head||[];
 const nm=head.find(l=>/^[A-ZÀ-Ý][\p{L}'-]+(\s+(van|de|der|den|el|le|la|Van|De|El|Le)?\s*[A-ZÀ-Ý][\p{L}'-]+){1,3}$/u.test(l)&&!/@|\d/.test(l));
 out.name=nm||null;
 const ni=nm?head.indexOf(nm):-1;const rl=ni>=0?head[ni+1]:null;
 out.role=rl&&rl.length<60&&!/@|\d|·|\|/.test(rl)?rl:null;
 out.email=(text.match(/[\w.+-]+@[\w-]+\.[\w.]+/)||[])[0]||null;
 out.phone=((text.match(/(\+32|0)[\d\s/.-]{8,14}\d/)||[])[0]||'').trim()||null;
 out.linkedin=(text.match(/linkedin\.com\/[\w\/-]+/i)||[])[0]||null;
 const hc=CITY.find(c=>head.join(' ').includes(c))||CITY.find(c=>text.includes(c));out.loc=hc?(CITY_N[hc]||hc):null;
 const ex=sec(/experience|employment/)||[];const hist=[];
 const RNG=/((?:19|20)\d{2})\s*[–—-]\s*((?:19|20)\d{2}|present|now|today|current|heden)/i;
 for(let i=0;i<ex.length;i++){const m=ex[i].match(RNG);if(!m)continue;
  const lead=ex[i].replace(RNG,'').replace(/[()]/g,'').replace(/[,|·–—-]\s*$/,'').trim();
  const parts=lead.split(/\s+[—–|]\s+|\s+at\s+|,\s+/);const role=parts[0]||'Role not found';const org=parts[1]||'Organisation not found';const city=parts[2]||'';
  const desc=[];let j=i+1;while(j<ex.length&&!RNG.test(ex[j])){desc.push(ex[j]);j++}
  hist.push({role,org,city,from:+m[1],to:/\d/.test(m[2])?+m[2]:null,desc:desc.join(' ')})}
 out.history=hist;
 const ym=text.match(/(\d{1,2})\+?\s*years? of (?:professional )?experience/i);
 out.years=ym?+ym[1]:hist.length?Y-Math.min(...hist.map(h=>h.from)):null;out.yearsSrc=ym?'stated in CV':hist.length?'calculated from work history dates':null;
 out.edu=(sec(/education/)||[]).filter(l=>l.length>4);
 const sk=sec(/skills|competencies/);let skills=sk?sk.join(', ').split(/[,;•|·]/).map(s=>s.trim()).filter(s=>s&&s.length<40):[];
 SKILL_DICT.forEach(s=>{if(hit(text,s.toLowerCase())&&!skills.some(x=>x.toLowerCase()===s.toLowerCase()))skills.push(s)});
 out.skills=[...new Set(skills)];
 const lsec=(sec(/languages/)||[]).join(' ');out.langs=LANGS.filter(l=>new RegExp(l,'i').test(lsec||text));
 out.certs=(sec(/certific|training/)||[]).filter(l=>l.length>3);
 const ps=sec(/profile|summary|about/);out.summary=ps?ps.join(' '):null;
 out.salary=(text.match(/salary[^\n]*?(€\s?[\d.,]+[^\n]*)/i)||[])[1]||null;
 out.avail=(text.match(/(notice period|availability|available)[:\s]+([^\n]{2,30})/i)||[])[2]||null;
 out.chars=text.length;return out}
const SAMPLE_CV=`Lotte Verbruggen
HR Technology Consultant
Mechelen, Belgium · lotte.verbruggen@example.com · +32 470 12 34 56 · linkedin.com/in/lotte-verbruggen-demo

PROFILE
HR professional with 6 years of experience in recruitment and HR technology. Advises HR teams and hiring managers on recruitment processes and ATS configuration.

EXPERIENCE
HR Technology Consultant — Dijle Advisory, Brussels (2020 – present)
Advises clients on Workday Recruiting and SmartRecruiters implementations. Runs stakeholder workshops with HR directors and hiring managers. Built a pilot using generative AI to draft job descriptions.
Recruiter — Nethe Foods, Antwerp (2017 – 2020)
End-to-end recruitment for operations and IT roles. Sourcing via LinkedIn Recruiter. Key user of the Greenhouse ATS.

EDUCATION
Master in Work and Organisational Psychology — Ghent University

SKILLS
Recruitment, Workday, SmartRecruiters, Greenhouse, LinkedIn Recruiter, Stakeholder Management, Process Design, Generative AI

LANGUAGES
Dutch (native), English (fluent), French (basic)`.replace('(2020 – present)',`(${Y-3} – present)`).replace('(2017 – 2020)',`(${Y-6} – ${Y-3})`);
function loadScript(src){return new Promise((ok,ko)=>{if(document.querySelector(`script[src="${src}"]`))return ok();const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>ko(new Error('Could not load '+src));document.head.appendChild(s)})}
async function fileText(file){
 const n=file.name.toLowerCase();
 if(n.endsWith('.txt'))return await file.text();
 if(n.endsWith('.docx')){await loadScript('https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js');const r=await window.mammoth.extractRawText({arrayBuffer:await file.arrayBuffer()});return r.value}
 if(n.endsWith('.pdf')){const base='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';await loadScript(base+'pdf.worker.min.js');await loadScript(base+'pdf.min.js');
  const lib=window.pdfjsLib;lib.GlobalWorkerOptions.workerSrc=base+'pdf.worker.min.js';
  const doc=await lib.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;let t='';
  for(let p=1;p<=Math.min(doc.numPages,8);p++){const pg=await doc.getPage(p);const tc=await pg.getTextContent();t+=tc.items.map(i=>i.str+(i.hasEOL?'\n':' ')).join('')+'\n'}return t}
 throw new Error('Unsupported file type. Use PDF, DOCX or TXT.')}

/* ================= GENERATORS (vacancy AI) ================= */
function genJD(d){const t=d.title||'this role';return`About the role
As ${t} in our ${d.dept||'team'} team${d.loc?` in ${d.loc}`:''}${d.model?` (${d.model.toLowerCase()})`:''}, you ${d.desc?.trim()?'will '+d.desc.trim().replace(/^./,m=>m.toLowerCase()).replace(/\.$/,''):'play a key role in how we attract, develop and support our people'}.

What you will do
• Translate business needs into clear, practical solutions with your stakeholders
• Own your processes end-to-end and keep them simple, measurable and compliant
• Work closely with ${d.hm?uname(d.hm):'the hiring manager'} and the wider ${d.dept||'HR'} team

What you bring
${(d.must.length?d.must:['Relevant experience for the role']).map(r=>'• '+r).join('\n')}

Nice to have
${(d.nice.length?d.nice:['Curiosity and a learning mindset']).map(r=>'• '+r).join('\n')}

What we offer
• ${d.type||'Full-time'} position${d.salary?`, ${d.salary}`:''}
• ${d.model||'Hybrid'} work model and a modern way of working
• Room to grow, with a learning budget

We assess every candidate on the requirements above only. Hiring decisions are made by people.`}
function genScreening(d){const q=d.must.map(r=>{const y=r.match(/(\d+)\+?\s*years?\s+(.*?)\s*experience/i);if(y)return`How many years of ${y[2]} experience do you have, and in which roles?`;if(/dutch|english|french|german/i.test(r))return`Can you confirm your working level in ${r.replace(/ and /,' and ')}?`;return`Can you give a concrete example that shows your ${r.toLowerCase().replace(/^strong /,'')}?`});
 return[...q,'What is your notice period or earliest start date?','What are your salary expectations?'].map((x,i)=>`${i+1}. ${x}`).join('\n')}
function genInterview(d){const out=[];d.must.forEach(r=>out.push(`[Must-have — ${r}] Tell me about a situation where you applied ${r.toLowerCase().replace(/^\d+\+?\s*years?\s*/,'').replace(/^strong /,'')}. What was your role and the result?`));
 d.nice.forEach(r=>out.push(`[Nice-to-have — ${r}] What experience do you have with ${r.toLowerCase().replace(/ experience/,'')}? Can you share an example?`));
 out.push('[Motivation] What attracts you to this role and team?');return out.map((x,i)=>`${i+1}. ${x}`).join('\n')}
function genScorecard(d){return[...d.must.map(r=>[r,'Must-have']),...d.nice.map(r=>[r,'Nice-to-have']),['Communication','General']].map(([r,t])=>({r,t,good:`Concrete, recent examples that demonstrate ${r.toLowerCase().replace(/^strong /,'')}; candidate can explain own role and outcome.`}))}
