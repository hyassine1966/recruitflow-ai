/* ================= VOICE RECRUITER =================
   Extends Claudruit: reuses Candidate, Vacancy, Application, User, Activity, Communication,
   Task and Notification models. A Screening links candidate + vacancy (+ application if any).
   The AI organises job-related information; the recruiter makes every decision. */
P.phone='<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>';
P.up='<path d="m18 15-6-6-6 6"/>';P.down='<path d="m6 9 6 6 6-6"/>';P.play='<path d="M7 4v16l13-8z"/>';P.stop='<rect x="6" y="6" width="12" height="12" rx="2"/>';P.ffw='<path d="m13 19 9-7-9-7zM2 19l9-7-9-7z"/>';P.vol='<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>';P.mute='<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6M16 9l6 6"/>';
const CALL_TYPES={prescreen:'AI pre-screening',vacancy:'Vacancy-specific screening',availability:'Availability check',followup:'Follow-up call',reactivation:'Talent pool reactivation'};
const CALL_DESC={prescreen:'First screening before a human recruiter interview',vacancy:'Stated experience vs. the vacancy\'s job-related requirements',availability:'Still available and interested?',followup:'Reminder, missing information or next step',reactivation:'Reconnect with an existing candidate'};
const VOICE_LANGS={Dutch:{code:'nl-BE'},English:{code:'en-GB'},French:{code:'fr-BE'}}; // extend here to add languages
const V_STATUS=['Draft','Scheduled','Calling','Connected','In conversation','Completed','No answer','Candidate declined','Failed','Cancelled','Awaiting recruiter review'];
const REVIEW_L={not_required:['Not required',''],required:['Recruiter Review Required','warn'],under_review:['Kept under review','pri'],reviewed:['Reviewed','ok']};
const ACTION_L={continue:'Continue process',interview:'Schedule human interview',followup:'Request follow-up',keep:'Keep under review',close:'Close screening'};
S.screenings=[];
const VS={provider:'demo',voice:'Lotte — warm, calm',lang:'Dutch',duration:10,recording:false,transcription:true,retention:90,hoursFrom:'09:00',hoursTo:'18:00',voicemail:'leave',
 intro:"Hi {first}, my name is Claudruit Voice Recruiter. I'm an AI recruitment assistant calling on behalf of the recruitment team regarding the {vacancy} position. I'd like to ask you a few questions about your experience and interest in the role. This conversation can be transcribed and, if configured, recorded so the recruitment team can review your answers. Would you like to continue?",
 closing:"Thank you for your time, {first}. The recruitment team will review this conversation and get back to you about the next step. Have a nice day."};
const VOICES=['Lotte — warm, calm','Pieter — clear, friendly','Claire — bilingual nl/fr','Sam — neutral English'];

/* ---------- VoiceProvider abstraction (credentials stay backend-only) ---------- */
const VoiceProvider={create(def){return Object.assign({id:'',name:'',connected:false,
 createCall(){throw new Error(`${this.name} is not connected. Configure it on the server.`)},scheduleCall(s,at){s.status='Scheduled';s.scheduledAt=at},
 endCall(s){s.endReq=true},getCallStatus(s){return s.status},getTranscript(s){return s.transcript},getRecording(s){return s.recording}},def)}};
const PROVIDERS={
 demo:VoiceProvider.create({id:'demo',name:'Demo provider (simulated, no real calls)',connected:true,createCall(s){s.providerCallId='demo-'+s.id+'-'+Date.now().toString(36);return playCall(s)}}),
 elevenlabs:VoiceProvider.create({id:'elevenlabs',name:'ElevenLabs Conversational AI'}),
 telephony:VoiceProvider.create({id:'telephony',name:'Other voice / telephony provider'})};

/* ---------- Screening plan (dynamic interview generation) ---------- */
const fillT=(t,c,v)=>t.replace(/\{first\}/g,c.first).replace(/\{vacancy\}/g,v.title);
const domLabel=r=>(r.match(/years?\s+(.*?)\s*experience/i)||[])[1]||'this field';
function genVoicePlan(c,v,type,opts){const Q=(sec,k,text)=>({id:nid('q'),sec,k,text});const out=[];const a=appsOfCand(c.id).find(x=>x.vac===v.id);
 out.push(Q('Opening','open',type==='reactivation'?`Hi ${c.first}, I'm the AI recruitment assistant from Claudruit calling on behalf of the recruitment team. You were previously in contact with us. We currently have a ${v.title} opportunity that may be relevant. This conversation can be transcribed so the team can review it. Would you like to hear more about it?`:fillT(VS.intro,c,v)));
 const langReq=v.must.find(r=>r.replace(/dutch|english|french|german|and|or|,|\s/gi,'')==='');
 const yrsI=v.must.findIndex(r=>/\d+\+?\s*years?/i.test(r));
 const core=[];
 if(type==='prescreen'){core.push(['role','Could you start by telling me briefly about your current role?']);
  if(yrsI>=0)core.push(['yrs:'+yrsI,`Can you tell me how many years you've been working in ${domLabel(v.must[yrsI])}?`]);
  core.push(['motivation','What would motivate you to leave your current position?'],['expected','What are you looking for in your next role?'],['avail',c.avail&&c.confirmed?.avail?`Last time you mentioned an availability of ${c.avail}. Is that still correct?`:'When would you be available to start, and what is your current notice period?'],['location','Which work arrangement are you looking for — on-site, hybrid or remote?']);
  if(langReq)core.push(['lang',`This role requires ${langReq}. Which languages do you use at work?`]);
  if(opts.salary)core.push(['salary','What are your salary expectations for this role?'])}
 if(type==='vacancy'){core.push(['role','Could you briefly describe your current role?'])}
 if(type==='availability'){core.push(['looking','Are you currently looking for a new opportunity?'],['interest',`Are you still interested in the ${v.title} position?`],['changed','Has anything changed since your previous conversation with us?'],['avail','When would you be available?'],['notice','What is your current notice period?'])}
 if(type==='followup'){const up=a?nextIv(a.id):null;if(up)core.push(['reminder',`You have a ${up.type} on ${fmtD(up.at)} at ${fmtT(up.at)}. Does that still work for you?`]);
  core.push(['interest',`Are you still interested in the ${v.title} position?`]);
  if(a)gaps(c,a).slice(0,3).forEach(g=>core.push(['missing:'+g.k,/salary/i.test(g.k)?'Could you share your salary expectations?':/availability/i.test(g.k)?'When would you be available to start?':`Could you tell me about your ${lc(g.k)}?`]));
  core.push(['nextavail','Which moments next week would suit you for a next conversation?'])}
 if(type==='reactivation'){core.push(['explain','[Explain approved vacancy information]'],['role','What is your current situation — are you still working as '+(c.title||'before')+'?'],['interest','Would you be interested in being considered for this role?'],['avail','When would you be available?'])}
 core.forEach(([k,t])=>out.push(Q('Core questions',k,t)));
 if(type==='vacancy'){v.must.forEach((r,i)=>{if(r===langReq)out.push(Q('Vacancy-specific questions','lang',`This role requires ${r}. Which languages do you use at work?`));else if(/\d+\+?\s*years?/i.test(r))out.push(Q('Vacancy-specific questions','yrs:'+i,`Can you tell me how many years you've been working in ${domLabel(r)}?`));else out.push(Q('Vacancy-specific questions','req:'+i,`Can you tell me about your experience with ${lc(reqShort(r))}?`))});
  v.nice.forEach((r,i)=>out.push(Q('Vacancy-specific questions','nice:'+i,`Have you had any experience with ${lc(r.replace(/ experience$/i,''))}?`)))}
 if(type==='prescreen'||type==='vacancy'){const topics=[];if(a)gaps(c,a).filter(g=>!/salary|availability/i.test(g.k)).slice(0,3).forEach(g=>topics.push(`Validate: ${lc(g.k)}`));
  if(/recruit/i.test(v.title+v.must.join(' ')))topics.push('Types of profiles recruited and number of vacancies managed');topics.push('End-to-end ownership: sourcing through offer');
  topics.forEach(t=>out.push(Q('Potential follow-up topics','topic',t)))}
 out.push(Q('Candidate questions','cq','Before we finish, is there anything you\'d like to know about the position?'));
 out.push(Q('Closing','close',fillT(VS.closing,c,v)));return out}

/* ---------- Synthetic candidate answers (demo provider) ---------- */
const NUMW=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
const FAQ={v1:{hybrid:'Hybrid working for this role is two days per week at the Antwerp office; the other days are flexible.',process:'After this screening, the next steps are a hiring manager interview with Sarah De Smet and a final interview.'}};
const SARAH={role:{a:"I'm currently a recruiter for a logistics company.",f:'Recruiter',xf:[['Current industry','Logistics']],fu:[['What type of profiles are you responsible for?','Mostly drivers and warehouse employees, but also some management positions.','Experience recruiting','Drivers; warehouse employees; management']]},
 'yrs:0':{a:'About five years.',f:'5 years',fu:[['This particular position involves managing several vacancies simultaneously. Is that something you\'re used to?','Yes, usually around 20 vacancies.','Vacancies managed','Approximately 20'],['Have you managed the recruitment process from sourcing through offer stage?','Yes, from the intake with the hiring manager up to the offer.','End-to-end process','Sourcing through offer stage']]},
 motivation:{a:'I want to work on more strategic recruitment.',f:'Wants more strategic recruitment responsibilities',fu:[['When you say strategic recruitment, what type of responsibilities would you like to take on?','Employer branding, recruitment analytics and process improvement.','Areas of interest','Employer branding; recruitment analytics; process improvement']]},
 expected:{a:'A senior role where I can combine hiring with improving how we recruit.',f:'Senior role combining hiring with process improvement'},
 avail:{a:'My notice period is one month.',f:'1 month'},location:{a:'Hybrid would be ideal. Brussels is easy to reach for me.',f:'Prefers hybrid; Brussels reachable'},
 lang:{a:'Dutch is my native language, and I use English with some hiring managers.',f:'Dutch; English'},salary:{a:'Around €4,000 gross per month.',f:'€4,000 gross/month'}};
const pickS=(arr,seed)=>arr[[...seed].reduce((h,ch)=>h+ch.charCodeAt(0),0)%arr.length];
function synthAnswer(q,c,v,s){const k=q.k;const h0=c.history[0];const org=h0?.org||'my current employer';const sent=h0?.desc.split(/(?<=\.)\s+/)[0]?.replace(/\.$/,'')||'';
 if(k==='avail'&&/^Last time/.test(q.text||''))return{a:"Yes, that's still correct.",f:c.avail};
 if(c.id==='c20'&&v.id==='v2'&&SARAH[k])return SARAH[k];
 if(k==='role')return{a:`I'm currently working as ${c.title||'a professional in this field'} at ${org}.`,f:`${c.title||'Not stated'}${h0?' at '+org:''}`,fu:/recruit|talent/i.test(c.title||'')?[['What type of profiles are you responsible for?',`Mainly ${/it|tech/i.test(sent)?'IT and tech':'corporate and operational'} profiles.`,'Profiles recruited',/it|tech/i.test(sent)?'IT and tech':'Corporate and operational']]:[]};
 if(k.startsWith('yrs:')){const r=v.must[+k.split(':')[1]];const doms=domLabel(r).split(/\s+or\s+/);const {n}=domainYears(c,doms.map(d=>d.toLowerCase()));const y=n||c.years||0;
  return{a:y?`About ${NUMW[y]||y} years.`:'I\'m quite new to this, less than a year.',f:y?`${y} years`:'Less than 1 year',fu:h0?[['Could you give an example from your most recent role?',`At ${org}: ${lc(sent||'I handle the full process for my roles')}.`,'Recent example',sent||'Not detailed']]:[]}}
 if(k.startsWith('req:')||k.startsWith('nice:')){const r=k.startsWith('req:')?v.must[+k.split(':')[1]]:v.nice[+k.split(':')[1]];const e=rawEvidence(c,r);
  if(e.status==='found'){const m=e.lines[0].match(/“(.*)”/);return{a:`Yes. ${m?m[1].replace(/\.$/,'')+'.':'I have done that in my recent roles.'}`,f:m?m[1]:'Confirmed experience'}}
  if(/\bai\b/i.test(r))return{a:"I've used ChatGPT to draft job ads, but I haven't worked on a structured AI project yet.",f:'Informal use of ChatGPT; no structured AI project'};
  if(/consult/i.test(r))return{a:"Not as an external consultant, but I regularly advise hiring managers on how to improve their process.",f:'No external consulting; advises hiring managers internally'};
  return{a:"Not directly in my current role, but I'd be keen to develop that.",f:'No direct experience stated'}}
 if(k==='lang')return{a:`I speak ${listJoin(c.langs)}.`,f:c.langs.join('; ')||'Not stated'};
 if(k==='motivation'){const m=pickS(['I\'m looking for more responsibility and broader impact.','I\'d like to work in a more structured, growing organisation.','I want to grow towards a role with more ownership.'],c.name);return{a:m,f:m.replace(/^I'?m |^I'd like to |^I want to /,'').replace(/\.$/,''),fu:[["That's helpful. What kind of responsibility would you like to take on?",'Owning projects end to end, and eventually leading a small team.','Ambition','Own projects end to end; eventually lead a small team']]}}
 if(k==='expected')return{a:'A role with more ownership, ideally in a team that is growing.',f:'More ownership in a growing team'};
 if(k==='avail'||k==='notice'||k==='missing:Availability')return c.avail&&c.confirmed?.avail&&k==='avail'?{a:"Yes, that's still correct.",f:c.avail}:{a:`My notice period is ${c.avail&&c.avail!=='Immediately'?c.avail:'one month'}.`,f:c.avail&&c.avail!=='Immediately'?c.avail:'1 month'};
 if(k==='location')return{a:`I'm based in ${c.loc||'the region'}. ${v.loc} works for me; hybrid would be ideal.`,f:`Based in ${c.loc||'—'}; prefers hybrid`};
 if(k==='salary'||k==='missing:Salary expectation'){const sv=c.salary||'€3,800 gross per month';return{a:`Around ${sv}.`,f:sv}}
 if(k.startsWith('missing:'))return synthAnswer({k:/\bai\b/i.test(k)?'nice:0':'req:0'},c,v,s)&&(/\bai\b/i.test(k)?{a:"I've used ChatGPT to draft job ads, but no structured AI project yet.",f:'Informal use of ChatGPT; no structured AI project'}:/consult/i.test(k)?{a:"Not as an external consultant, but I advise hiring managers on process improvements.",f:'Advises hiring managers internally'}:{a:"I'd be happy to go into that with the recruiter.",f:'Not detailed — follow up'});
 if(k==='looking')return{a:"Yes, I'm open to new opportunities.",f:'Yes'};
 if(k==='interest')return{a:s.type==='reactivation'?'Yes, it sounds interesting.':"Yes, I'm still interested.",f:'Interested'};
 if(k==='changed')return{a:'No, nothing major has changed.',f:'No changes reported'};
 if(k==='reminder')return{a:'Yes, that works. Thanks for the reminder.',f:'Confirmed'};
 if(k==='nextavail')return{a:'Tuesday or Thursday morning would work best.',f:'Tuesday or Thursday morning'};
 return{a:'Yes — I\'m happy to go into more detail on that with the recruiter.',f:'Yes; happy to discuss further with the recruiter'}}
const FACT_L={role:'Current role',motivation:'Career motivation',expected:'Expected role',avail:'Availability / notice period',notice:'Notice period',location:'Location & work arrangement',salary:'Salary expectation',lang:'Languages (stated)',looking:'Currently looking',interest:'Interest in vacancy',changed:'Changes since last contact',reminder:'Interview confirmation',nextavail:'Availability for next interview'};
function factLabel(q,v){if(FACT_L[q.k])return FACT_L[q.k];if(q.k.startsWith('yrs:'))return`Experience in ${domLabel(v.must[+q.k.split(':')[1]])} (stated)`;if(q.k.startsWith('req:'))return reqShort(v.must[+q.k.split(':')[1]]);if(q.k.startsWith('nice:'))return reqShort(v.nice[+q.k.split(':')[1]]);if(q.k.startsWith('missing:'))return q.k.slice(8);return q.text}

/* ---------- Conversation builder (demo provider transcript) ---------- */
function buildConv(s){const c=cand(s.cand),v=vac(s.vac);const T=[];const say=(who,text,meta={})=>T.push({who,text,...meta});const res={turns:T,result:s.outcome,qa:[],facts:[],cqs:[],covered:new Set()};
 if(s.outcome==='noanswer'){if(VS.voicemail==='leave')say('ai',`Hi ${c.first}, this is Claudruit Voice Recruiter, an AI assistant calling on behalf of the recruitment team about the ${v.title} position. We'll try again later, or the recruiter will contact you. Thank you.`,{voicemail:true});return res}
 if(s.outcome==='busy'||s.outcome==='failed')return res;
 const plan=s.plan;say('ai',plan.find(q=>q.k==='open')?.text||fillT(VS.intro,c,v));
 if(s.outcome==='declined'){say('cand',"No, sorry. I'd rather not right now.");say('ai',"No problem. I'll let the recruitment team know. Thank you for your time.");return res}
 say('cand',s.type==='reactivation'?'Yes, sure. Tell me more.':'Yes, that\'s fine.',{consent:true});
 const qs=plan.filter(q=>!['open','close','topic','cq'].includes(q.k));let n=0;
 for(const q of qs){
  if(q.k==='explain'){const f=FAQ[v.id]||{};say('ai',`It's a ${v.type.toLowerCase()} ${v.title} role in ${v.loc}, ${v.model.toLowerCase()}, in the ${v.dept} team. ${v.desc}`);say('cand','That sounds interesting.');res.covered.add(q.id);continue}
  if(s.outcome==='human'&&n===2){say('cand',"Actually, I'd rather talk to a recruiter.");say('ai',"Of course. I'll let the recruitment team know that you'd prefer to continue with a recruiter.");res.human=true;res.result='human';break}
  if(s.outcome==='hangup'&&n===3){say('cand',"Sorry, something came up — I have to go now.");res.result='hangup';return res}
  say('ai',q.text,{qid:q.id});const an=synthAnswer(q,c,v,s);say('cand',an.a);res.covered.add(q.id);
  const qa={q:q.text,a:an.a,fu:[]};res.facts.push({label:factLabel(q,v),value:an.f,k:q.k});(an.xf||[]).forEach(([l2,v2])=>res.facts.push({label:l2,value:v2,k:'xf'}));
  (an.fu||[]).forEach(([fq,fa,fl,fv])=>{say('ai',fq,{fu:true});say('cand',fa);qa.fu.push([fq,fa]);if(fl)res.facts.push({label:fl,value:fv,k:'fu'})});res.qa.push(qa);n++}
 if(res.result!=='human'){const cqq=plan.find(q=>q.k==='cq');if(cqq){say('ai',cqq.text);const topic=v.model==='Hybrid'?'hybrid':'process';const cqText=topic==='hybrid'?'What is the hybrid working policy?':'What does the rest of the hiring process look like?';
  say('cand',cqText);const ansF=(FAQ[v.id]||{})[topic];
  if(ansF){say('ai',ansF+' That is the approved information I have.');res.cqs.push({q:cqText,answered:true,answer:ansF})}
  else{say('ai',`I don't have the confirmed ${topic==='hybrid'?'hybrid working policy':'hiring process details'} available. I'll add that as a question for the recruiter.`);res.cqs.push({q:cqText,answered:false})}
  say('cand',"Okay, thanks. That's all.")}}
 say('ai',res.result==='human'?`Thank you, ${c.first}. A recruiter will contact you. Have a nice day.`:plan.find(q=>q.k==='close')?.text||fillT(VS.closing,c,v));say('cand','Thank you, goodbye.');return res}

/* ---------- Finalise: transcript → structured data → summary → profile & timeline ---------- */
const SENSITIVE=/pregnan|religio|health|illness|sick|disab|sexual|political|ethnic|family plans/i;
function finalizeScreening(s,base){const c=cand(s.cand),v=vac(s.vac);const conv=s._conv;let t=0;
 s.transcript=conv.turns.map(x=>{const at=t;t+=Math.round(4+x.text.length/15);return{...x,t:at}});
 s.duration=conv.turns.length?(s.durationFixed||t):null;s.startedAt=base;s.endedAt=base+s.duration*1000;
 const r=conv.result;s.consent=r==='noanswer'||r==='busy'||r==='failed'?'n/a':r==='declined'?'declined':'given';
 s.status={completed:'Completed',human:'Completed',hangup:'Completed',declined:'Candidate declined',noanswer:'No answer',busy:'Failed',failed:'Failed'}[r];
 if(r==='busy')s.failReason='Call failed / busy';if(r==='failed')s.failReason='Technical failure at the voice provider';if(r==='noanswer'&&conv.turns.length)s.failReason='No answer — voicemail left';
 s.incomplete=r==='hangup';s.recording=s.opts.recording&&s.consent==='given'?`demo://recordings/${s.id}.mp3`:null;
 s.qa=conv.qa;s.candQuestions=conv.cqs;
 s.data={facts:conv.facts.filter(f=>!SENSITIVE.test(f.value)),interp:[]};
 const yf=conv.facts.find(f=>f.k&&f.k.startsWith('yrs:'));if(yf){const req=v.must[+yf.k.split(':')[1]];const min=+(req.match(/(\d+)/)||[])[1];const n=parseInt(yf.value);
  if(min&&n)s.data.interp.push(`Stated ${n} years against “${req}”: the stated figure ${n>=min?'meets':'is below'} the minimum. Candidate statement, not verified.`)}
 const lf=conv.facts.find(f=>f.k==='lang');if(lf){const req=v.must.find(x=>x.replace(/dutch|english|french|german|and|or|,|\s/gi,'')==='');if(req){const miss=LANGS.filter(L=>req.includes(L)&&!lf.value.includes(L));s.data.interp.push(miss.length?`Stated languages do not include ${miss.join(' and ')}, required by “${req}”. Validate with the candidate.`:`Stated languages cover “${req}”. Proficiency not assessed.`)}}
 const missing=[];const asked=new Set(conv.facts.map(f=>f.k));
 if(s.consent==='given'&&r!=='human'){
  v.must.forEach((req,i)=>{const isL=req.replace(/dutch|english|french|german|and|or|,|\s/gi,'')==='';if(!asked.has('yrs:'+i)&&!asked.has('req:'+i)&&!(isL&&asked.has('lang'))&&(s.type==='prescreen'||s.type==='vacancy'))missing.push(`${reqShort(req)} — not discussed`)});
  if((s.type==='prescreen')&&!s.opts.salary)missing.push('Salary expectation — not discussed (salary questions disabled)');
  if(r==='hangup')s.plan.filter(q=>!['open','close','topic','cq','explain'].includes(q.k)&&!conv.covered.has(q.id)).forEach(q=>missing.push(`${factLabel(q,v)} — not discussed (call ended early)`))}
 s.missing=missing;
 s.followUp={required:conv.human||conv.cqs.some(q=>!q.answered)||missing.length>0,reasons:[...(conv.human?['Candidate requested a human recruiter']:[]),...conv.cqs.filter(q=>!q.answered).map(q=>`Candidate question: ${q.q}`),...missing.slice(0,3).map(m=>'Clarify: '+m.replace(/ — .*/,''))]};
 s.review=['Completed'].includes(s.status)?'required':'not_required';s.summaryAt=s.endedAt+60000;s.updatedAt=Date.now();
 /* timeline (existing activity log) */
 const ap=s.app,L=(off,ev,type='voice')=>S.activities.push({id:nid('e'),at:base+off*1000,user:ME,event:ev,cand:c.id,app:ap,vac:v.id,type});
 L(-60,`AI Voice Screening initiated — ${CALL_TYPES[s.type]}, ${v.title}`);
 if(r==='noanswer'||r==='busy'||r==='failed'){L(30,`AI Voice Screening: ${s.failReason||s.status}`)}
 else{L(4,'Candidate answered');L(20,s.consent==='declined'?'Candidate declined the AI screening':'Candidate consented to screening');
  if(s.consent==='given'){L(s.duration,s.incomplete?'Screening ended early — candidate hung up':'Screening completed');L(s.duration+40,'Transcript generated');L(s.duration+60,'AI summary generated')}}
 /* communication + profile update (candidate-stated facts) */
 if(s.consent!=='n/a'||r==='noanswer'){S.communications.push({id:nid('m'),cand:c.id,app:ap,at:base,channel:'Phone',dir:'out',subject:`AI voice call — ${CALL_TYPES[s.type]} (demo)`,body:`${s.status}${s.incomplete?' (incomplete)':''} · ${fmtDur(s.duration)} · ${v.title}`,by:ME});if(ap&&s.consent==='given')app(ap).lastContact=base}
 if(s.consent==='given'){c.confirmed=c.confirmed||{};const src=`Candidate-stated · AI voice screening ${fmtDs(base)}`;
  const av=conv.facts.find(f=>f.k==='avail'||f.k==='notice'||f.k==='missing:Availability');if(av&&av.value!==c.avail){const old=c.avail;c.avail=av.value;c.confirmed.avail=src;L(s.duration+70,`Profile updated: availability ${old?`“${old}” → `:''}“${av.value}” (candidate-stated)`)}
  const sf=conv.facts.find(f=>f.k==='salary'||f.k==='missing:Salary expectation');if(sf&&sf.value!==c.salary){c.salary=sf.value;c.confirmed.salary=src;L(s.duration+75,`Profile updated: salary expectation “${sf.value}” (candidate-stated)`)}
  if(c.id&&s.followUp.required){conv.cqs.filter(q=>!q.answered).forEach(q=>S.tasks.push({id:nid('t'),title:`Answer ${c.first}'s question: ${q.q}`,cand:c.id,vac:v.id,due:wdFwd(1,12),prio:'Medium',status:'open',src:'ai',created:base}));
   if(conv.human)S.tasks.push({id:nid('t'),title:`Call back ${c.name} — candidate requested a human recruiter`,cand:c.id,vac:v.id,due:today(17),prio:'High',status:'open',src:'ai',created:base})}}
 if(s.review==='required')S.notifications.push({id:nid('x'),at:Math.min(Date.now(),base+s.duration*1000+60000),kind:'new',text:`AI voice screening completed for ${c.name} — recruiter review required`,link:{v:'screening',id:s.id},read:false});
 delete s.live}
const fmtDur=sec=>sec==null?'—':`${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;


/* ---------- Demo audio: browser speech synthesis (synthetic voices) ---------- */
UI.audio=true;
const TTS={ok:typeof window!=='undefined'&&'speechSynthesis' in window&&typeof SpeechSynthesisUtterance!=='undefined',voices:[],gen:0,
 load(){try{this.voices=speechSynthesis.getVoices()||[]}catch(e){this.voices=[]}},
 cancel(){this.gen++;try{speechSynthesis.cancel()}catch(e){}}};
if(TTS.ok){TTS.load();try{speechSynthesis.addEventListener('voiceschanged',()=>TTS.load())}catch(e){}}
function ttsVoice(who){const en=TTS.voices.filter(x=>/^en/i.test(x.lang));if(!en.length)return null;
 const ai=en.find(x=>/en-GB/i.test(x.lang))||en[0];if(who==='ai')return ai;
 const rest=en.filter(x=>x!==ai);return rest.find(x=>/en-US/i.test(x.lang))||rest[0]||ai}
function speak(text,who){if(!TTS.ok||!UI.audio)return Promise.resolve();const g=TTS.gen;const v=ttsVoice(who);
 const parts=(text.match(/[^.!?]+[.!?]*/g)||[text]).map(x=>x.trim()).filter(Boolean);
 const run=new Promise(res=>{let i=0;const next=()=>{if(g!==TTS.gen||i>=parts.length)return res();const u=new SpeechSynthesisUtterance(parts[i++]);
  if(v){u.voice=v;u.lang=v.lang}else u.lang='en-GB';u.rate=who==='ai'?1.0:1.08;u.pitch=who==='ai'?1.05:0.85;u.onend=next;u.onerror=next;try{speechSynthesis.speak(u)}catch(e){res()}};next()});
 return Promise.race([run,new Promise(r=>setTimeout(r,4000+text.length*110))])}
async function speakOrWait(s,turn,ms){if(s.fast||!UI.audio||!TTS.ok)return new Promise(r=>setTimeout(r,s.fast?15:ms));const t0=Date.now();await speak(turn.text,turn.who);const left=Math.max(250,700-(Date.now()-t0));return new Promise(r=>setTimeout(r,s.fast?0:left))}
const audioBtn=()=>TTS.ok?`<button class="btn ${UI.audio?'ai':''}" data-a="vaudio" aria-pressed="${UI.audio}">${ic(UI.audio?'vol':'mute','s')}${UI.audio?'Sound on':'Sound off'}</button>`:`<span class="small muted">No speech support in this browser</span>`;
async function playTranscript(s){if(UI.playing===s.id){TTS.cancel();UI.playing=null;render();return}
 if(!TTS.ok)return toast('This browser has no speech support');TTS.cancel();UI.playing=s.id;render();const g=TTS.gen;
 const prev=UI.audio;UI.audio=true;
 for(let i=0;i<s.transcript.length;i++){if(g!==TTS.gen||UI.playing!==s.id)break;document.querySelectorAll('.tl2.now').forEach(x=>x.classList.remove('now'));const el=document.querySelector(`.tl2[data-i="${i}"]`);if(el){el.classList.add('now');el.scrollIntoView({block:'nearest',behavior:'smooth'})}
  await speak(s.transcript[i].text,s.transcript[i].who);await new Promise(r=>setTimeout(r,250))}
 UI.audio=prev;if(UI.playing===s.id){UI.playing=null;render()}}

/* ---------- Screening lifecycle ---------- */
function newScreening(o){const c=cand(o.cand),v=vac(o.vac);const ap=appsOfCand(c.id).find(a=>a.vac===v.id&&a.status==='active');
 const s={id:nid('vs'),cand:c.id,vac:v.id,app:ap?.id||null,rec:ME,type:o.type,lang:o.lang,phone:c.phone,provider:VS.provider,providerCallId:null,status:'Draft',consent:'pending',scheduledAt:null,startedAt:null,endedAt:null,duration:null,
  plan:o.plan||genVoicePlan(c,v,o.type,o.opts),opts:o.opts,outcome:o.outcome||'completed',qa:[],transcript:[],recording:null,data:null,candQuestions:[],missing:[],review:'not_required',reviewAction:null,followUp:null,createdAt:Date.now(),updatedAt:Date.now(),demo:VS.provider==='demo'};
 S.screenings.push(s);return s}
const sleepFor=s=>ms=>new Promise(r=>setTimeout(r,s.fast?15:ms));
function startCall(s){const prov=PROVIDERS[s.provider]||PROVIDERS.demo;s.attempts=(s.attempts||0)+1;
 try{return prov.createCall(s)}catch(e){s.status='Failed';s.failReason='Technical failure: '+e.message;s.updatedAt=Date.now();log(`AI Voice Screening failed — ${e.message}`,{cand:s.cand,app:s.app,vac:s.vac,type:'voice'});callTick(s)}}
async function playCall(s){const sl=sleepFor(s);const c=cand(s.cand);const conv=buildConv(s);s._conv=conv;s.live={phase:0,shown:0,speaking:null};
 s.status='Calling';s.startedAtReal=Date.now();callTick(s);await sl(1100);
 s.live.phase=1;callTick(s);await sl(1600);
 if(['noanswer','busy','failed'].includes(conv.result)){if(conv.turns.length){s.status='Connected';s.live.phase=2;s.live.voicemail=true;s.live.shown=1;s.live.speaking='ai';callTick(s);await speakOrWait(s,conv.turns[0],2400)}finish(s);return}
 s.status='Connected';s.live.phase=2;callTick(s);await sl(800);s.status='In conversation';s.live.phase=3;
 for(let i=0;i<conv.turns.length;i++){if(s.endReq){conv.turns.length=i;conv.result=conv.result==='completed'?'hangup':conv.result;break}
  s.live.shown=i+1;s.live.speaking=conv.turns[i].who;callTick(s);await speakOrWait(s,conv.turns[i],900+Math.min(1600,conv.turns[i].text.length*14))}
 s.live.speaking=null;s.live.phase=4;callTick(s);await sl(900);s.live.phase=5;callTick(s);await sl(1100);s.live.phase=6;callTick(s);await sl(1100);finish(s)}
function finish(s){finalizeScreening(s,s.startedAtReal||Date.now());s.live={phase:7,done:true};callTick(s);toast(s.review==='required'?`Screening completed — recruiter review required`:`Call ended: ${s.status}`)}
function callTick(s){if((RT.v==='call'&&RT.id===s.id)||RT.v==='voice'||(RT.v==='cand'&&RT.id===s.cand)){render();const tr=document.getElementById('vtr');if(tr)tr.scrollTop=tr.scrollHeight}else{$('#vcnt')&&($('#vcnt').textContent=S.screenings.filter(x=>x.review==='required').length||'')}}
function reviewScreening(s,action,note){s.review=action==='keep'?'under_review':'reviewed';s.reviewAction=action;s.reviewedAt=Date.now();s.reviewedBy=ME;if(note)s.reviewNote=note;s.updatedAt=Date.now();
 log(`Recruiter reviewed screening — ${ACTION_L[action]}`,{cand:s.cand,app:s.app,vac:s.vac,type:'voice'});if(note)S.notes.push({id:nid('n'),cand:s.cand,app:s.app,at:Date.now(),by:ME,text:`Voice screening review (${ACTION_L[action]}): ${note}`})}

/* ---------- Seed screenings (demo data) ---------- */
{const C20=cand('c20');
 const mk=(o,base,dur)=>{const s=newScreening(o);s._conv=buildConv(s);if(dur)s.durationFixed=dur;finalizeScreening(s,base);return s};
 const s1=mk({cand:'c20',vac:'v2',type:'reactivation',lang:'Dutch',opts:{salary:false,recording:false}},at(-5,10,15),222);s1.review='reviewed';s1.reviewAction='continue';s1.reviewedAt=at(-5,11,2);s1.reviewedBy=ME;
 S.activities.push({id:nid('e'),at:at(-5,11,2),user:ME,event:'Recruiter reviewed screening — Continue process',cand:'c20',app:'a21',vac:'v2',type:'voice'});
 const s2=mk({cand:'c17',vac:'v1',type:'availability',lang:'Dutch',opts:{salary:false,recording:true}},past(wdBack(1,14,5)));
 const s3=mk({cand:'c14',vac:'v1',type:'followup',lang:'Dutch',outcome:'noanswer',opts:{salary:false,recording:false}},past(wdBack(1,16,20)));
 const s4=newScreening({cand:'c8',vac:'v1',type:'prescreen',lang:'Dutch',opts:{salary:true,recording:false}});s4.status='Scheduled';s4.scheduledAt=today(15,30);
 S.activities.push({id:nid('e'),at:past(today(8,50)),user:ME,event:'AI Voice Screening scheduled — AI pre-screening, today 15:30',cand:'c8',app:'a8',vac:'v1',type:'voice'});
 S.notifications.forEach(n=>{if(/AI voice screening completed for Sarah/.test(n.text))n.read=true})}

/* ---------- Views ---------- */
const vStatusB=s=>{const st=s.status==='Completed'&&s.review==='required'?'Awaiting recruiter review':s.status;const cls={Completed:'ok','Awaiting recruiter review':'warn',Scheduled:'pri',Draft:'',Calling:'pri',Connected:'pri','In conversation':'pri','No answer':'','Candidate declined':'',Failed:'bad',Cancelled:''}[st]??'';return`<span class="badge ${cls}">${st}${s.incomplete?' · incomplete':''}</span>`};
const revB=s=>`<span class="badge ${REVIEW_L[s.review][1]}">${REVIEW_L[s.review][0]}</span>${s.reviewAction&&s.review==='reviewed'?`<div class="small muted">${ACTION_L[s.reviewAction]}</div>`:''}`;
const demoTag='<span class="badge unk">Demo / Synthetic</span>';
const sDate=s=>s.startedAt||s.scheduledAt||s.createdAt;
function vAction(s){if(s.status==='Draft')return btn('vdraft','Continue setup',{p:s.id,cls:'sm'});if(s.status==='Scheduled')return btn('vrun','Start now',{p:s.id,cls:'sm p',icon:'play'});
 if(['Calling','Connected','In conversation'].includes(s.status))return btn('vcall','Live',{p:s.id,cls:'sm'});if(['Failed','No answer'].includes(s.status))return btn('vretry','Retry call',{p:s.id,cls:'sm'});
 return btn('vopen',s.review==='required'?'Review':'View',{p:s.id,cls:s.review==='required'?'sm p':'sm'})}
VIEWS.voice=()=>{const f=UI.vf||(UI.vf={vac:'',rec:'',type:'',lang:'',status:'',date:''});const T=x=>sameDay(sDate(x),Date.now());
 let l=[...S.screenings].sort((a,b)=>sDate(b)-sDate(a));if(f.vac)l=l.filter(x=>x.vac===f.vac);if(f.rec)l=l.filter(x=>x.rec===f.rec);if(f.type)l=l.filter(x=>x.type===f.type);if(f.lang)l=l.filter(x=>x.lang===f.lang);
 if(f.status)l=l.filter(x=>f.status==='Awaiting recruiter review'?x.review==='required':x.status===f.status);if(f.date==='today')l=l.filter(T);if(f.date==='7')l=l.filter(x=>Date.now()-sDate(x)<7*DAY);
 const sel=(k,lab,opts)=>`<select class="in" data-in="vf" data-f="${k}" aria-label="${lab}"><option value="">${lab}</option>${opts.map(([v,t])=>`<option value="${v}" ${f[k]===v?'selected':''}>${esc(t)}</option>`).join('')}</select>`;
 const kp=[['Scheduled calls',S.screenings.filter(x=>x.status==='Scheduled'&&T(x)).length,'cal'],['Completed calls',S.screenings.filter(x=>x.status==='Completed'&&T(x)).length,'ok'],['No answers',S.screenings.filter(x=>x.status==='No answer'&&T(x)).length,'phone'],['Awaiting review',S.screenings.filter(x=>x.review==='required').length,'eye']];
 return`<div class="ph"><div><h1>Voice Recruiter</h1><p>AI recruitment calls with transparent disclosure. Every outcome goes to recruiter review.</p></div><div class="row">${btn('vsettings','Control center',{icon:'gear'})}${btn('vstart','Run demo screening',{cls:'p',icon:'phone'})}</div></div>
 <div class="vbanner">${ic('info','s')}<span><b>Demo mode.</b> The demo provider simulates calls — no real phone call is made. All transcripts and answers are synthetic and labelled as such.</span></div>
 <h2 style="margin:18px 0 10px">Today</h2><div class="grid g4">${kp.map(k=>`<div class="card kpi"><div class="l"><span class="ic">${ic(k[2],'s')}</span>${k[0]}</div><div class="v">${k[1]}</div></div>`).join('')}</div>
 <div class="card" style="margin-top:18px"><div class="ch"><h2>Screenings</h2><span class="small muted">${l.length} of ${S.screenings.length}</span></div>
 <div class="filters">${sel('vac','All vacancies',S.vacancies.map(v=>[v.id,v.title]))}${sel('rec','All recruiters',S.users.filter(u=>/Recruiter/.test(u.role)).map(u=>[u.id,u.name]))}${sel('type','All call types',Object.entries(CALL_TYPES))}${sel('lang','All languages',Object.keys(VOICE_LANGS).map(x=>[x,x]))}${sel('status','All statuses',V_STATUS.map(x=>[x,x]))}${sel('date','Any date',[['today','Today'],['7','Last 7 days']])}</div>
 <div class="tw"><table class="t"><thead><tr><th>Candidate</th><th>Vacancy</th><th>Call type</th><th>Date</th><th>Duration</th><th>Status</th><th>Review status</th><th>Action</th></tr></thead><tbody>
 ${l.map(s=>{const c=cand(s.cand);return`<tr><td><div class="who" style="cursor:pointer" data-a="vopen" data-p="${s.id}">${av(c.name,'sm')}<div><b>${esc(c.name)}</b><small>${s.lang}</small></div></div></td><td>${esc(vac(s.vac).title)}</td><td>${CALL_TYPES[s.type]}</td><td class="nowrap">${dayLabel(sDate(s))} ${fmtT(sDate(s))}</td><td class="num">${fmtDur(s.duration)}</td><td>${vStatusB(s)}</td><td>${revB(s)}</td><td>${vAction(s)}</td></tr>`}).join('')||'<tr><td colspan="8" class="empty">No screenings match these filters.</td></tr>'}</tbody></table></div></div>`};
const PHASES=s=>['Preparing call…',`Calling ${cand(s.cand).name}…`,'Connected','Interview in progress…','Call completed','Processing transcript…','Generating summary…','Recruiter Review Required'];
VIEWS.call=()=>{const s=byId(S.screenings,RT.id);if(!s)return'<div class="empty">Screening not found.</div>';const c=cand(s.cand),v=vac(s.vac);const L=s.live||{phase:s.status==='Completed'?7:0,done:true};const turns=(s._conv?.turns||s.transcript).slice(0,L.done?undefined:L.shown);
 let el=0;turns.forEach(x=>el+=Math.round(4+x.text.length/15));
 return`<div class="crumb"><a data-a="nav" data-p="voice">Voice Recruiter</a>${ic('chev','s')}<span>Call · ${esc(c.name)}</span></div>
 <div class="ph"><div><div class="row"><h1>AI Voice Screening</h1>${demoTag}</div><p>${esc(c.name)} · ${esc(v.title)} · ${CALL_TYPES[s.type]} · ${s.lang} · ${esc(s.phone)}</p></div>
 <div class="row">${!L.done?audioBtn()+btn('vfast','Skip to end',{p:s.id,icon:'ffw'})+btn('vend','End call',{p:s.id,cls:'danger',icon:'stop'}):btn('vopen','Open recruiter review',{p:s.id,cls:'p'})}</div></div>
 <div class="grid" style="grid-template-columns:minmax(0,340px) minmax(0,1fr)">
 <div class="col" style="gap:16px"><div class="card pad callcard"><div class="row" style="justify-content:center">${av(c.name,'lg')}</div><h2 style="text-align:center;margin-top:10px">${esc(c.name)}</h2><div class="small muted" style="text-align:center">${esc(s.phone)}</div>
  <div class="wave ${L.speaking?'on':''}">${'<i></i>'.repeat(9)}</div><div style="text-align:center;font-weight:600">${L.done?(s.review==='required'?'Recruiter Review Required':s.status):L.speaking==='ai'?(L.voicemail?'Leaving voicemail…':'AI Recruiter speaking…'):L.speaking==='cand'?'Candidate speaking…':PHASES(s)[L.phase]}</div><div class="num" style="text-align:center;font-size:24px;font-weight:700;margin-top:6px">${fmtDur(el)}</div></div>
  <div class="card pad"><h3>Call status</h3><div class="phases">${PHASES(s).map((p,i)=>`<div class="${i<L.phase||L.done?'done':i===L.phase?'now':''}">${i<L.phase||L.done?ic('ok','s'):i===L.phase?'<span class="spin"></span>':'<span class="pd"></span>'}<span>${esc(p)}</span></div>`).join('')}</div></div></div>
 <div class="card" style="display:flex;flex-direction:column;min-height:560px"><div class="ch"><h3>Live transcript</h3><span class="small muted">${s.lang} call · shown and spoken in English · synthetic browser voices</span></div><div class="vtr" id="vtr">${turns.map(x=>`<div class="tl2 ${x.who}"><span class="who2">${x.who==='ai'?'Claudruit Voice Recruiter':esc(c.first)}</span><div>${esc(x.text)}</div></div>`).join('')||'<div class="empty">Waiting for the call to connect…</div>'}</div></div></div>`};
function sumSections(s){const F=k=>s.data?.facts.filter(f=>k.test(f.label));const fv=re=>s.data?.facts.find(f=>re.test(f.label))?.value;const out=[];
 out.push(['Current situation',fv(/^Current role/)?[`Currently working as ${fv(/^Current role/)}${fv(/^Current industry/)?' in '+fv(/^Current industry/).toLowerCase():''}.`,...(fv(/^Changes/)?[fv(/^Changes/)]:[]),...(fv(/^Currently looking/)?['Currently looking: '+fv(/^Currently looking/)]:[])]:['Not discussed.']]);
 const ex=F(/Experience|Profiles|Vacancies managed|End-to-end|Recent example|^Experience recruiting/)||[];const reqs=(s.data?.facts||[]).filter(f=>/^(req|nice):/.test(f.k));
 out.push(['Experience discussed',[...ex.map(f=>`${f.label}: ${f.value}`),...reqs.map(f=>`${f.label}: ${f.value}`)].length?[...ex.map(f=>`${f.label}: ${f.value}`),...reqs.map(f=>`${f.label}: ${f.value}`)]:['Not discussed.']]);
 const mo=F(/motivation|Areas of interest|Ambition|Expected role|Interest in vacancy/)||[];out.push(['Motivation',mo.length?mo.map(f=>`${f.label}: ${f.value}`):['Not discussed.']]);
 out.push(['Availability',[fv(/Availability|Notice/)?`Notice period / availability: ${fv(/Availability \/|Notice/)||fv(/Availability/)}`:'Not discussed.',...(fv(/next interview/)?['Next conversation: '+fv(/next interview/)]:[]),...(fv(/Interview confirmation/)?['Upcoming interview: '+fv(/Interview confirmation/)]:[])]]);
 out.push(['Salary',fv(/^Salary/)?[`Candidate stated: ${fv(/^Salary/)}`]:['Not discussed.']]);
 out.push(['Candidate questions',s.candQuestions.length?s.candQuestions.map(q=>`${q.q} — ${q.answered?'answered with approved vacancy information':'no approved answer available; forwarded to recruiter'}`):['None.']]);
 out.push(['Missing information',s.missing.length?s.missing:['Nothing missing from the screening plan.']]);
 out.push(['Recruiter follow-up',s.followUp?.reasons.length?s.followUp.reasons:['No follow-up required.']]);return out}
VIEWS.screening=()=>{const s=byId(S.screenings,RT.id);if(!s)return'<div class="empty">Screening not found.</div>';const c=cand(s.cand),v=vac(s.vac);const failed=['Failed','No answer','Candidate declined','Cancelled'].includes(s.status);const openRev=s.review==='required'||s.review==='under_review';
 return`<div class="crumb"><a data-a="nav" data-p="voice">Voice Recruiter</a>${ic('chev','s')}<a data-a="cand" data-p="${c.id}">${esc(c.name)}</a>${ic('chev','s')}<span>AI Voice Screening</span></div>
 <div class="ph"><div><div class="row"><h1>AI Voice Screening</h1>${s.demo?demoTag:''}${vStatusB(s)}</div><p>${esc(c.name)} · ${esc(v.title)} · ${CALL_TYPES[s.type]} · ${s.lang} · ${s.startedAt?fmtD(s.startedAt)+' '+fmtT(s.startedAt):'—'} · ${fmtDur(s.duration)} · Recruiter ${esc(uname(s.rec))}</p></div>
 <div class="row">${btn('cand','Open Candidate 360',{p:c.id,q:s.app||'',icon:'users'})}</div></div>
 ${openRev?`<div class="aibox pad" style="margin-bottom:16px"><div class="row between"><div><span class="badge warn" style="font-size:12.5px;height:26px">${ic('eye','s')} Recruiter Review Required</span><p style="margin:8px 0 0">${s.review==='under_review'?'You kept this screening under review. ':''}Read the summary and transcript, then choose the next step. Voice Recruiter does not score, rank or reject candidates.</p></div></div>
 <div class="row" style="margin-top:12px">${btn('vrev','Continue process',{p:s.id,q:'continue',cls:'p'})}${btn('vrev','Schedule human interview',{p:s.id,q:'interview'})}${btn('vrev','Request follow-up',{p:s.id,q:'followup'})}${s.review!=='under_review'?btn('vrev','Keep under review',{p:s.id,q:'keep'}):''}${btn('vrev','Close screening',{p:s.id,q:'close',cls:'ghost'})}</div></div>`
 :s.review==='reviewed'?`<div class="card pad" style="margin-bottom:16px"><span class="badge ok">${ic('ok','s')} Reviewed</span> <span class="muted">by ${esc(uname(s.reviewedBy))} · ${rel(s.reviewedAt)} · Action: <b>${ACTION_L[s.reviewAction]}</b></span>${s.reviewNote?`<div class="small muted" style="margin-top:6px">${esc(s.reviewNote)}</div>`:''}</div>`:''}
 ${failed?`<div class="card pad" style="margin-bottom:16px;border-color:var(--warn)"><b class="flag">${ic('alert','s')} ${esc(s.status)}${s.failReason?' — '+esc(s.failReason):''}</b><p class="small muted" style="margin:6px 0 10px">The screening record is kept. ${s.status==='Candidate declined'?'Consent was declined; no information was collected.':'You can retry the call.'}</p>${s.status!=='Candidate declined'?btn('vretry','Retry call',{p:s.id,cls:'sm p',icon:'phone'}):''}${s.transcript.length?'':''}</div>`:''}
 ${s.data?`<div class="grid g-main"><div class="col" style="gap:16px">
 <div class="card"><div class="ch"><div><h3>Voice Screening Summary</h3><div class="small muted">AI-generated, factual. Based only on what the candidate said.</div></div><div class="row">${btn('vregen','Regenerate summary',{p:s.id,q:'summary',cls:'sm ghost'})}</div></div>
  <div class="pad"><div class="kv" style="grid-template-columns:repeat(4,minmax(0,1fr))">${[['Candidate',c.name],['Vacancy',v.title],['Duration',fmtDur(s.duration)],['Status',s.status+(s.incomplete?' (incomplete)':'')]].map(([k,x])=>`<div><small>${k}</small><b>${esc(x)}</b></div>`).join('')}</div>
  ${sumSections(s).map(([h,l])=>`<div class="vsec"><h4>${h.toUpperCase()}</h4>${l.map(x=>`<div>${esc(x)}</div>`).join('')}</div>`).join('')}</div></div>
 <div class="card"><div class="ch"><h3>Questions &amp; Answers</h3><span class="small muted">${s.qa.length} questions</span></div><div class="list" style="margin-top:8px">${s.qa.map(q=>`<div class="li" style="display:block"><div class="small muted">Q · ${esc(q.q)}</div><div><b>A ·</b> ${esc(q.a)}</div>${q.fu.map(([fq,fa])=>`<div style="margin:6px 0 0 14px"><div class="small muted">Follow-up · ${esc(fq)}</div><div>${esc(fa)}</div></div>`).join('')}</div>`).join('')||'<div class="empty">No questions were answered.</div>'}</div></div>
 <div class="card"><div class="ch"><h3>Transcript</h3><div class="row"><span class="small muted">${s.lang} call · shown in English · synthetic</span>${btn('vplay',UI.playing===s.id?'Stop audio':'Play audio',{p:s.id,cls:'sm ai',icon:UI.playing===s.id?'stop':'play'})}${btn('vregen','Regenerate transcript',{p:s.id,q:'transcript',cls:'sm ghost'})}</div></div><div class="vtr" style="max-height:460px">${s.transcript.map((x,i)=>`<div class="tl2 ${x.who}" data-i="${i}"><span class="who2">${fmtDur(x.t)} · ${x.who==='ai'?'Claudruit Voice Recruiter':esc(c.first)}</span><div>${esc(x.text)}</div></div>`).join('')}</div></div>
 </div><div class="col" style="gap:16px">
 <div class="card pad"><h3>Recording</h3>${s.recording?`<div class="rec"><button class="iconbtn" data-a="vplay" data-p="${s.id}" aria-label="Play recording">${ic(UI.playing===s.id?'stop':'play','s')}</button><span class="bar"><i style="width:${UI.playing===s.id?'40%':'0'}"></i></span><span class="num small">${fmtDur(s.duration)}</span></div><div class="small muted">${esc(s.recording)} · demo: synthetic browser voices read the transcript</div>`:`<p class="small muted" style="margin:6px 0 0">Recording was not enabled for this call. You can still listen to the transcript with synthetic voices.</p>${s.transcript.length?btn('vplay',UI.playing===s.id?'Stop audio':'Play transcript audio',{p:s.id,cls:'sm ai',icon:UI.playing===s.id?'stop':'play'}):''}`}</div>
 <div class="card pad"><div class="row between"><h3>Extracted candidate information</h3><span class="badge pri">Candidate stated</span></div><dl class="ex" style="margin-top:10px">${s.data.facts.map(f=>`<dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd>`).join('')||'<dd>None</dd>'}</dl>
  ${s.data.interp.length?`<div class="hr"></div><div class="row between"><h4>AI interpretation</h4><span class="aitag">verify</span></div><ul class="small" style="padding-left:18px;margin:6px 0 0">${s.data.interp.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
  <div class="small muted" style="margin-top:10px">Facts are stored separately from AI interpretation. Unknown items are marked “Not discussed”, never assumed.</div></div>
 <div class="card pad"><h3>Missing information</h3>${s.missing.length?`<ul style="padding-left:18px;margin:8px 0 0">${s.missing.map(m=>`<li>${esc(m)}</li>`).join('')}</ul>`:'<p class="small muted">Nothing missing from the screening plan.</p>'}</div>
 <div class="card pad"><h3>Candidate questions</h3>${s.candQuestions.length?s.candQuestions.map(q=>`<div style="margin-top:8px"><b>“${esc(q.q)}”</b><div class="small ${q.answered?'':'flag'}">${q.answered?'Answered from approved vacancy information: '+esc(q.answer):'No approved answer available — recruiter follow-up item created.'}</div></div>`).join(''):'<p class="small muted">None.</p>'}</div>
 <div class="card pad"><div class="row between"><h3>Follow-up required</h3><span class="badge ${s.followUp?.required?'warn':'ok'}">${s.followUp?.required?'Yes':'No'}</span></div>${s.followUp?.reasons.length?`<ul class="small" style="padding-left:18px;margin:8px 0 0">${s.followUp.reasons.map(r=>`<li>${esc(r)}</li>`).join('')}</ul>`:''}</div>
 <div class="card pad small muted">${ic('shield','s')} No AI candidate score, fit rating or hire probability is produced. Sensitive information is not used and is left out of the summary.</div>
 </div></div>`:s.status==='Scheduled'?`<div class="card pad">Scheduled for ${dayLabel(s.scheduledAt)} at ${fmtT(s.scheduledAt)}. ${btn('vrun','Start now (demo)',{p:s.id,cls:'sm p',icon:'play'})}</div>`:''}`};
function voiceCard(c){const l=S.screenings.filter(s=>s.cand===c.id).sort((a,b)=>sDate(b)-sDate(a));
 return`<div class="card pad"><div class="row between"><h3>Voice screenings</h3>${btn('vstart','Start',{p:c.id,cls:'sm',icon:'phone'})}</div>${l.length?`<div class="list" style="margin-top:6px">${l.slice(0,4).map(s=>`<div class="li click" style="padding:9px 0" data-a="vopen" data-p="${s.id}"><div style="flex:1"><b class="small">${fmtD(sDate(s))}</b><div class="small muted">${esc(s.type==='reactivation'?'Talent pool check':vac(s.vac).title)} · ${fmtDur(s.duration)}</div></div>${vStatusB(s)}<span class="small" style="color:var(--pri)">View →</span></div>`).join('')}</div>`:'<p class="small muted" style="margin:6px 0 0">No voice screenings yet.</p>'}</div>`}
CT.voice=c=>{const l=S.screenings.filter(s=>s.cand===c.id).sort((a,b)=>sDate(b)-sDate(a));
 return`<div class="row between" style="margin-bottom:12px"><span class="muted">${l.length} voice screenings · part of the candidate history</span>${btn('vstart','Start AI Voice Screening',{p:c.id,cls:'p sm',icon:'phone'})}</div>
 <div class="card tw"><table class="t"><thead><tr><th>Date</th><th>Vacancy</th><th>Call type</th><th>Duration</th><th>Status</th><th>Review</th><th></th></tr></thead><tbody>${l.map(s=>`<tr class="click" data-a="vopen" data-p="${s.id}"><td class="nowrap">${fmtD(sDate(s))}</td><td>${esc(vac(s.vac).title)}</td><td>${CALL_TYPES[s.type]}</td><td class="num">${fmtDur(s.duration)}</td><td>${vStatusB(s)}</td><td>${revB(s)}</td><td style="color:var(--pri)">View →</td></tr>`).join('')||'<tr><td colspan="7" class="empty">No voice screenings yet.</td></tr>'}</tbody></table></div>`};

/* ---------- Setup wizard ---------- */
function mVoice(){const w=UI.vw;const c=w.cand?cand(w.cand):null;
 if(w.step===1){const apps=c?appsOfCand(c.id).filter(a=>a.status==='active'):[];
  return modal('Start AI Voice Screening',`<div class="vbanner" style="margin-bottom:14px">${ic('info','s')}<span>Provider: <b>${esc(PROVIDERS[VS.provider].name)}</b>. ${VS.provider==='demo'?'Calls are simulated and synthetic.':''}</span></div><div class="form">
  <div class="field"><label for="vw_c">Candidate</label><select class="in" id="vw_c" data-in="vw" data-f="cand">${S.candidates.filter(x=>appsOfCand(x.id).some(a=>a.status==='active')).sort((a,b)=>a.name.localeCompare(b.name)).map(x=>`<option value="${x.id}" ${x.id===w.cand?'selected':''}>${esc(x.name)}</option>`).join('')}</select></div>
  <div class="field"><label>Phone</label><input class="in" value="${esc(c?.phone||'—')}" readonly></div>
  <div class="field full"><label for="vw_v">Vacancy</label><select class="in" id="vw_v" data-in="vw" data-f="vac">${S.vacancies.map(v=>`<option value="${v.id}" ${v.id===w.vac?'selected':''}>${esc(v.title)}${apps.some(a=>a.vac===v.id)?' — current application':''}</option>`).join('')}</select></div>
  <div class="field full"><label>Call type</label><div class="ctypes">${Object.entries(CALL_TYPES).map(([k,t])=>`<label><input type="radio" name="vw_t" value="${k}" data-in="vw" data-f="type" ${w.type===k?'checked':''}><span><b>${t}</b><small>${CALL_DESC[k]}</small></span></label>`).join('')}</div></div>
  <div class="field"><label for="vw_l">Language</label><select class="in" id="vw_l" data-in="vw" data-f="lang">${Object.keys(VOICE_LANGS).map(x=>`<option ${x===w.lang?'selected':''}>${x}</option>`).join('')}</select></div>
  <div class="field"><label for="vw_o">Demo scenario</label><select class="in" id="vw_o" data-in="vw" data-f="outcome">${[['completed','Candidate completes the screening'],['human','Candidate asks for a human recruiter'],['hangup','Candidate hangs up mid-call'],['declined','Candidate declines consent'],['noanswer','No answer'],['busy','Busy'],['failed','Provider failure']].map(([k,t])=>`<option value="${k}" ${w.outcome===k?'selected':''}>${t}</option>`).join('')}</select></div>
  <label class="row small"><input type="checkbox" data-in="vw" data-f="salary" ${w.salary?'checked':''}> Ask salary expectations</label><label class="row small"><input type="checkbox" data-in="vw" data-f="recording" ${w.recording?'checked':''}> Record the call (with disclosure)</label></div>`,
  `${btn('mclose','Cancel')}${btn('vgenplan','Generate screening questions',{cls:'p',icon:'spark'})}`,true)}
 const v=vac(w.vac);const secs=['Opening','Core questions','Vacancy-specific questions','Potential follow-up topics','Candidate questions','Closing'];
 const d=new Date(Date.now()+2*3600e3);const dv=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}T${String(d.getHours()).padStart(2,'0')}:00`;
 const [hf,ht]=[VS.hoursFrom,VS.hoursTo];const nowT=fmtT(Date.now());const outside=nowT<hf||nowT>ht;
 modal('Review screening plan',`<div class="row between" style="margin-bottom:10px"><div class="small muted">${esc(c.name)} · ${esc(v.title)} · ${CALL_TYPES[w.type]} · ${w.lang}</div>${btn('vgenplan','Generate questions with AI',{cls:'sm ai',icon:'spark'})}</div>
 <div class="small muted" style="margin-bottom:12px">Generated from the candidate profile, CV, vacancy requirements and call type. Questions already answered in the profile are phrased as a confirmation. Edit, reorder, add or delete before starting.</div>
 ${secs.filter(sec=>w.plan.some(q=>q.sec===sec)||['Core questions','Vacancy-specific questions'].includes(sec)&&w.type!=='availability').map(sec=>`<div class="psec"><h4>${sec}</h4>${w.plan.map((q,i)=>[q,i]).filter(([q])=>q.sec===sec).map(([q,i])=>`<div class="pq">${q.k==='open'||q.k==='close'||q.k==='explain'?`<textarea class="in" rows="${q.k==='explain'?1:3}" data-in="vq" data-f="${q.id}" ${q.k==='explain'?'readonly':''}>${esc(q.k==='explain'?'Explain approved vacancy information (title, location, work model, team, description)':q.text)}</textarea>`:`<input class="in" value="${esc(q.text)}" data-in="vq" data-f="${q.id}" aria-label="Question">`}
  <div class="pqb"><button class="iconbtn" data-a="vqmv" data-p="${q.id}" data-q="-1" aria-label="Move up">${ic('up','s')}</button><button class="iconbtn" data-a="vqmv" data-p="${q.id}" data-q="1" aria-label="Move down">${ic('down','s')}</button>${q.k==='open'||q.k==='close'?'':`<button class="iconbtn" data-a="vqdel" data-p="${q.id}" aria-label="Delete">${ic('x','s')}</button>`}</div></div>`).join('')}
  ${['Core questions','Vacancy-specific questions','Potential follow-up topics'].includes(sec)?`<button class="btn sm ghost" data-a="vqadd" data-p="${sec}">${ic('plus','s')}Add ${sec==='Potential follow-up topics'?'topic':'question'}</button>`:''}</div>`).join('')}`,
 `${btn('vback','Back')}<span style="flex:1"></span>${btn('vsavedraft','Save draft')}<input type="datetime-local" class="in" id="vw_at" value="${dv}" style="width:200px;height:36px" aria-label="Schedule time">${btn('vsched','Schedule call',{icon:'cal'})}${btn('vgo','Start call',{cls:'p',icon:'phone'})}${outside?`<div class="small flag" style="width:100%;text-align:right">Outside calling hours (${hf}–${ht}). Demo calls are still allowed.</div>`:''}`,true)}
function openWizard(cid,sid){if(sid){const s=byId(S.screenings,sid);UI.vw={step:2,sid,cand:s.cand,vac:s.vac,type:s.type,lang:s.lang,salary:s.opts.salary,recording:s.opts.recording,outcome:s.outcome,plan:s.plan};return mVoice()}
 const c=cid?cand(cid):cand('c20');const a=primaryApp(c.id);UI.vw={step:1,cand:c.id,vac:a?.vac||'v1',type:a&&a.stage==='NEW'?'prescreen':'prescreen',lang:c.langs.includes(VS.lang)?VS.lang:(c.langs.find(l=>VOICE_LANGS[l])||VS.lang),salary:true,recording:VS.recording,outcome:'completed'};mVoice()}
function wizardToScreening(status){const w=UI.vw;let s=w.sid?byId(S.screenings,w.sid):null;
 if(!s)s=newScreening({cand:w.cand,vac:w.vac,type:w.type,lang:w.lang,opts:{salary:w.salary,recording:w.recording},plan:w.plan,outcome:w.outcome});else Object.assign(s,{plan:w.plan,outcome:w.outcome,opts:{salary:w.salary,recording:w.recording}});
 s.status=status;s.updatedAt=Date.now();return s}

/* ---------- Settings → Voice Recruiter (control center) ---------- */
const _settings=VIEWS.settings;
VIEWS.settings=()=>{const t=RT.tab||'general';return`${t==='voice'?'':''}<div class="tabs" style="margin-bottom:0">${[['general','General'],['voice','Voice Recruiter']].map(([k,n])=>`<button class="${t===k?'on':''}" data-a="settab" data-p="${k}">${n}</button>`).join('')}</div><div style="height:20px"></div>${t==='voice'?voiceSettings():_settings()}`};
function voiceSettings(){const f=(k,l,inp)=>`<div class="field"><label for="vs_${k}">${l}</label>${inp}</div>`;const sel=(k,opts)=>`<select class="in" id="vs_${k}" data-in="vset" data-f="${k}">${opts.map(o=>Array.isArray(o)?o:[o,o]).map(([v,t])=>`<option value="${esc(v)}" ${String(VS[k])===String(v)?'selected':''}>${esc(t)}</option>`).join('')}</select>`;
 return`<div class="ph"><div><h1>Voice Recruiter control center</h1><p>Configure how Voice Recruiter calls candidates. Changes apply to new screenings.</p></div>${btn('nav','Open Voice Recruiter',{p:'voice',icon:'phone'})}</div>
 <div class="grid g2"><div class="card pad"><h3>Provider &amp; voice</h3><div class="form" style="margin-top:12px">
 ${f('provider','Voice provider',sel('provider',Object.values(PROVIDERS).map(p=>[p.id,p.name+(p.connected?'':' — not connected')])))}${f('voice','Voice',sel('voice',VOICES))}
 ${f('lang','Default language',sel('lang',Object.keys(VOICE_LANGS)))}${f('duration','Default duration',sel('duration',[[5,'5 minutes'],[10,'10 minutes'],[15,'15 minutes'],[20,'20 minutes']]))}
 ${f('hoursFrom','Calling hours from',`<input type="time" class="in" id="vs_hoursFrom" data-in="vset" data-f="hoursFrom" value="${VS.hoursFrom}">`)}${f('hoursTo','Calling hours to',`<input type="time" class="in" id="vs_hoursTo" data-in="vset" data-f="hoursTo" value="${VS.hoursTo}">`)}
 </div><p class="small muted" style="margin:12px 0 0">${ic('shield','s')} Provider credentials are stored on the server only and are never exposed in the browser. Integrations implement the VoiceProvider interface: createCall, scheduleCall, endCall, getCallStatus, getTranscript, getRecording.</p></div>
 <div class="card pad"><h3>Recording, transcription &amp; data</h3><div class="form" style="margin-top:12px">
 ${f('recording','Recording',sel('recording',[['false','Off'],['true','On — disclosed at the start of the call']]))}${f('transcription','Transcription',sel('transcription',[['true','On'],['false','Off']]))}
 ${f('retention','Data retention',sel('retention',[[30,'30 days'],[90,'90 days'],[180,'180 days'],[365,'1 year']]))}${f('voicemail','Voicemail behaviour',sel('voicemail',[['leave','Leave a short AI-disclosed voicemail'],['hangup','Hang up and mark No answer']]))}
 </div><p class="small muted" style="margin:12px 0 0">Languages: ${Object.keys(VOICE_LANGS).join(', ')}. More can be added in the language registry.</p></div>
 <div class="card pad" style="grid-column:1/-1"><h3>Default messages</h3><div class="form" style="margin-top:12px">
 <div class="field full"><label for="vs_intro">Default introduction (identity + consent — required)</label><textarea class="in" id="vs_intro" rows="4" data-in="vset" data-f="intro">${esc(VS.intro)}</textarea></div>
 <div class="field full"><label for="vs_closing">Default closing message</label><textarea class="in" id="vs_closing" rows="2" data-in="vset" data-f="closing">${esc(VS.closing)}</textarea></div></div>
 <p class="small muted">Use {first} and {vacancy} as placeholders. Voice Recruiter always identifies itself as an AI and never pretends to be a human recruiter.</p></div></div>`}

/* ---------- Actions ---------- */
Object.assign(ACT,{
 vstart:p=>openWizard(p||null),vdraft:p=>openWizard(null,p),vsettings:()=>go('settings',{tab:'voice'}),settab:p=>{RT.tab=p;render()},
 vgenplan:()=>{const w=UI.vw;const c=cand(w.cand);w.plan=genVoicePlan(c,vac(w.vac),w.type,{salary:w.salary,recording:w.recording});w.step=2;mVoice();toast('Screening plan generated — review before calling')},
 vback:()=>{UI.vw.step=1;mVoice()},
 vqmv:(p,q)=>{const pl=UI.vw.plan;const i=pl.findIndex(x=>x.id===p);const sec=pl[i].sec;let j=i+(+q);while(pl[j]&&pl[j].sec!==sec)j+=(+q);if(!pl[j])return;[pl[i],pl[j]]=[pl[j],pl[i]];mVoice()},
 vqdel:p=>{UI.vw.plan=UI.vw.plan.filter(x=>x.id!==p);mVoice()},
 vqadd:p=>{const pl=UI.vw.plan;let i=pl.map(x=>x.sec).lastIndexOf(p);if(i<0)i=pl.findIndex(x=>x.sec==='Candidate questions')-1;pl.splice(i+1,0,{id:nid('q'),sec:p,k:p==='Potential follow-up topics'?'topic':'custom',text:''});mVoice();const inp=[...document.querySelectorAll('#ov input[data-in=vq]')].find(x=>!x.value);inp&&inp.focus()},
 vsavedraft:()=>{const s=wizardToScreening('Draft');log(`AI Voice Screening draft saved — ${vac(s.vac).title}`,{cand:s.cand,app:s.app,vac:s.vac,type:'voice'});closeModal();render();toast('Draft saved')},
 vsched:()=>{const at=new Date(val('vw_at')).getTime();if(!at)return toast('Choose a date and time');const s=wizardToScreening('Scheduled');PROVIDERS.demo.scheduleCall(s,at);log(`AI Voice Screening scheduled — ${CALL_TYPES[s.type]}, ${dayLabel(at).toLowerCase()} ${fmtT(at)}`,{cand:s.cand,app:s.app,vac:s.vac,type:'voice'});closeModal();go('voice');toast('Call scheduled')},
 vgo:()=>{UI.vw.plan=UI.vw.plan.filter(q=>q.text.trim()||q.k==='explain');const s=wizardToScreening('Calling');closeModal();go('call',{id:s.id});startCall(s)},
 vrun:p=>{const s=byId(S.screenings,p);go('call',{id:s.id});startCall(s)},
 vretry:p=>{const s=byId(S.screenings,p);if(['busy','failed','noanswer'].includes(s.outcome))s.outcome='completed';s.status='Calling';s.failReason=null;s.data=null;s.transcript=[];log('AI Voice Screening retried',{cand:s.cand,app:s.app,vac:s.vac,type:'voice'});go('call',{id:s.id});startCall(s)},
 vcall:p=>go('call',{id:p}),vopen:p=>{const s=byId(S.screenings,p);if(['Calling','Connected','In conversation'].includes(s.status)&&s.live&&!s.live.done)return go('call',{id:p});if(s.status==='Draft')return openWizard(null,p);closeModal();go('screening',{id:p})},
 vfast:p=>{byId(S.screenings,p).fast=true;TTS.cancel()},vend:p=>{PROVIDERS.demo.endCall(byId(S.screenings,p));TTS.cancel();toast('Ending call…')},
 vaudio:()=>{UI.audio=!UI.audio;if(!UI.audio)TTS.cancel();render();toast(UI.audio?'Sound on — synthetic browser voices':'Sound off')},vplay:p=>playTranscript(byId(S.screenings,p)),
 vregen:(p,q)=>{const s=byId(S.screenings,p);s.updatedAt=Date.now();log(`${q==='summary'?'AI summary':'Transcript'} regenerated`,{cand:s.cand,app:s.app,vac:s.vac,type:'voice'});render();toast(q==='summary'?'Summary regenerated from the stored transcript':'Transcript regenerated from the call record')},
 vrev:(p,q)=>{const s=byId(S.screenings,p);const c=cand(s.cand);
  if(q==='continue'){reviewScreening(s,'continue');if(s.app){render();mMove(s.app)}else{const aid=nid('a');S.applications.push({id:aid,cand:c.id,vac:s.vac,stage:'NEW',stageSince:Date.now(),appliedAt:Date.now(),lastContact:Date.now(),status:'active',offer:null});s.app=aid;log(`${c.name} added to ${vac(s.vac).title} after voice screening review`,{cand:c.id,app:aid,vac:s.vac,type:'create'});render();toast(`${c.first} added to the ${vac(s.vac).title} pipeline`)}return}
  if(q==='interview'){reviewScreening(s,'interview');render();if(s.app)mSched(s.app,'Recruiter Screening');return}
  if(q==='followup'){reviewScreening(s,'followup');render();mTask({title:`Follow up with ${c.first} after voice screening${s.followUp?.reasons[0]?' — '+s.followUp.reasons[0].replace(/^Clarify: /,''):''}`,cand:c.id,vac:s.vac,prio:'Medium'});return}
  reviewScreening(s,q);render();toast(q==='keep'?'Kept under review':'Screening closed — candidate status unchanged')}});
Object.assign(INP,{vw:(v,el)=>{const w=UI.vw;const k=el.dataset.f;w[k]=el.type==='checkbox'?el.checked:v;if(k==='cand'){const a=primaryApp(v);w.vac=a?.vac||w.vac;mVoice()}},
 vq:(v,el)=>{const q=UI.vw.plan.find(x=>x.id===el.dataset.f);if(q)q.text=v},
 vf:(v,el)=>{UI.vf[el.dataset.f]=v;render()},
 vset:(v,el)=>{const k=el.dataset.f;VS[k]=v==='true'?true:v==='false'?false:/^\d+$/.test(v)?+v:v;if(el.tagName==='SELECT'||el.type==='time')toast('Voice Recruiter setting saved')}});
