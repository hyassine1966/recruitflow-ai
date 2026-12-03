/* ================= CLAUDRUIT — AI RECRUITER =================
   "Claudruit provides the intelligence. The recruiter makes the decision."
   Deterministic retrieval over Claudruit data. Every answer cites its sources. */
const CS={confirmed:['Confirmed','pri'],found:['Evidence found','ok'],partial:['Partial evidence','warn'],notfound:['Information not found',''],none:['No evidence found',''],unknown:['Unknown','unk']};
const sb=k=>`<span class="badge ${CS[k][1]}">${CS[k][0]}</span>`;
const confSrc=(c,k)=>c[k]?(c.confirmed?.[k]||'Candidate record'):null;
function ctx(){
 if(RT.v==='cand'&&cand(RT.id)){const c=cand(RT.id);const a=(app(RT.app)&&app(RT.app).cand===c.id)?app(RT.app):primaryApp(c.id);return{kind:'cand',c,a,v:a?vac(a.vac):null}}
 if(RT.v==='vac'&&vac(RT.id))return{kind:'vac',v:vac(RT.id)};
 if(UI.ctxIv&&iv(UI.ctxIv)){const i=iv(UI.ctxIv),a=app(i.app);return{kind:'iv',i,a,c:cand(a.cand),v:vac(a.vac)}}
 return{kind:'none'}}
function ctxChip(){const x=ctx();const t=x.kind==='cand'?`Candidate · ${x.c.name}${x.v?' · '+x.v.title:''}`:x.kind==='vac'?`Vacancy · ${x.v.title}`:x.kind==='iv'?`Interview · ${x.i.type} · ${x.c.name} · ${dayLabel(x.i.at)} ${fmtT(x.i.at)}`:'All recruitment data';
 return`<span class="ctxchip">${ic(x.kind==='cand'?'users':x.kind==='vac'?'brief':x.kind==='iv'?'cal':'db','s')}<span>Context: ${esc(t)}</span></span>`}
function findCand(q){const l=q.toLowerCase();let c=S.candidates.find(c=>l.includes(c.name.toLowerCase()));if(c)return c;
 const f=S.candidates.filter(c=>new RegExp('\\b'+c.first.toLowerCase()+'\\b').test(l));if(f.length===1)return f[0];if(f.length>1)return f.find(c=>primaryApp(c.id)?.status==='active')||f[0];return null}
function findVac(q){const l=q.toLowerCase();return S.vacancies.find(v=>l.includes(v.title.toLowerCase()))||S.vacancies.find(v=>l.includes(v.title.toLowerCase().split(' ').slice(0,2).join(' ')))||null}
const li=(c,a,right='')=>`<div class="li click" data-a="cand" data-p="${c.id}" data-q="${a?.id||''}">${av(c.name,'sm')}<div style="flex:1"><b>${esc(c.name)}</b><div class="small muted">${esc(c.title)}${a?' · '+esc(vac(a.vac).title):''}</div></div>${right}</div>`;
const mini=items=>`<div class="mini list">${items.join('')}</div>`;
function sources(refs,note){const u=[];refs.forEach(r=>{if(r&&!u.some(x=>x[0]===r[0]))u.push(r)});
 return`<div class="srcs"><div class="small muted row" style="gap:6px">${ic('db','s')}<b>Sources</b>${note?`<span>· ${esc(note)}</span>`:''}</div><div class="chips">${u.map(r=>r[1]?`<button class="chip src" data-a="${r[1]}" data-p="${esc(r[2]||'')}" data-q="${esc(r[3]||'')}">${esc(r[0])}</button>`:`<span class="chip">${esc(r[0])}</span>`).join('')}</div></div>`}
const srcCand=(c,a)=>[`Candidate profile & CV — ${c.name}`,'cand',c.id,a?.id||''];
const srcVac=v=>[`Vacancy requirements — ${v.title}`,'vac',v.id];
const srcFb=i=>[`Interview feedback — ${i.type}, ${fmtDs(i.at)}`,'viewfb',i.id];
const actions=list=>`<div class="row cpact">${list.join('')}</div>`;
const VAL_LABEL=m=>({'AI experience':'practical AI experience','Salary expectation':'salary expectations','Availability':'availability'}[m]||lc(m));
function gaps(c,a){const rows=evidence(c,a);const g=[];
 rows.filter(r=>r.status==='none').forEach(r=>g.push({k:r.req.replace(/^Strong /,''),st:'none',why:r.lines[0]}));
 rows.filter(r=>r.status==='unknown').forEach(r=>g.push({k:r.req,st:'unknown',why:r.lines[0]}));
 if(!c.salary)g.push({k:'Salary expectation',st:'notfound',why:'Not in the CV and not yet recorded by a recruiter.'});
 if(!c.avail)g.push({k:'Availability',st:'notfound',why:'Not in the CV and not yet recorded by a recruiter.'});
 return g}
const TOOLS=['Workday','SuccessFactors','Greenhouse','SmartRecruiters','Bullhorn','Recruitee','Teamtailor','Personio','LinkedIn Recruiter'];
function prepItem(c,r){const q=r.req;
 if(/years/i.test(q)&&/recruit/i.test(q)){const roles=c.history.filter(h=>/recruit|talent|sourc/i.test(h.role));const n=roles.reduce((s,h)=>s+yrs(h),0);
  if(n)return['Recruitment experience',`${n} years`,`Work history — ${roles.map(h=>h.role).join(', ')}`]}
 if(/years/i.test(q)){return[reqShort(q).replace(/^\d+\+?\s*years?\s*/,'').replace(/^./,m=>m.toUpperCase()),r.lines[0].split(':')[0].replace(/^≈/,'≈ '),'Work history']}
 if(/stakeholder/i.test(q)){const pos=c.history.filter(h=>/stakeholder|hiring manager|client|leadership/i.test(h.desc));return['Stakeholder management',pos.length>1?'Evidence available across multiple positions':'Evidence available',`Skills · Work history${pos.length?' — '+pos.map(h=>h.org).join(', '):''}`]}
 if(/hr technology|ats/i.test(q)){const txt=corpus(c).map(e=>e.text).join(' ');const t=TOOLS.filter(x=>txt.toLowerCase().includes(x.toLowerCase()));return['HR technology',t.length?`${listJoin(t)} experience identified`:r.lines[0],'Skills · Work history']}
 if(q.replace(/dutch|english|french|german|and|or|,|\s/gi,'')===''){const L=LANGS.filter(x=>q.includes(x));return['Languages',listJoin(L.filter(x=>c.langs.includes(x))),'Languages']}
 const m=r.lines[0].match(/^(.*?): “(.*)”$/);return[reqShort(q),m?m[2]:r.lines[0],m?m[1]:(r.src||'Profile')]}
function prepAnswer(c,aIn){const a=aIn||primaryApp(c.id);if(!a)return`<p>${esc(c.name)} has no application to prepare for.</p>`;const v=vac(a.vac);
 const up=(UI.ctxIv&&iv(UI.ctxIv)?.app===a.id&&iv(UI.ctxIv).status==='scheduled')?iv(UI.ctxIv):nextIv(a.id);
 const rows=evidence(c,a);const must=rows.filter(r=>r.type==='Must-have'&&r.status!=='none'&&r.status!=='unknown');const niceF=rows.filter(r=>r.type==='Nice-to-have'&&r.status==='found');
 const g=gaps(c,a);const gl=g.map(x=>VAL_LABEL(x.k));const prev=ivOfApp(a.id).filter(i=>i.feedback);
 const conf=['salary','avail'].filter(k=>c[k]&&c.confirmed?.[k]);
 const Q=[];const has=re=>rows.some(r=>r.status==='found'&&re.test(r.req));const gap=re=>g.some(x=>re.test(x.k));
 if(has(/technology|ats|hris/i))Q.push('Tell me about a recruitment process you improved using technology.');
 if(gap(/consult/i))Q.push('What experience do you have advising stakeholders or internal clients?');else if(has(/stakeholder/i))Q.push('Describe a situation where you aligned stakeholders with different priorities.');
 if(gap(/\bai\b/i))Q.push('Which AI tools have you used in HR or recruitment?');
 if(c.skills.some(s=>/workday/i.test(s)))Q.push('Tell me about your experience with Workday.');
 g.filter(x=>!/consult|\bai\b|salary|availability/i.test(x.k)).forEach(x=>Q.push(`Can you give a concrete example that shows your ${lc(x.k)}?`));
 if(gap(/salary|availability/i))Q.push(gap(/salary/i)&&gap(/availability/i)||gap(/salary/i)?'What are your salary expectations and availability?':'What is your availability?');
 const nxt=gl.length?`${up?'Use the interview':'Schedule an interview'} to validate ${listJoin(gl)}.`:(up?'Use the interview to deepen the evidence on the must-have requirements.':'All explicit requirements have evidence. Review the profile and decide the next stage.');
 return`<p><b>Here is your interview preparation for ${esc(c.name)}.</b></p>
 <p class="small muted">${up?`${up.type} · ${dayLabel(up.at)} at ${fmtT(up.at)} · ${esc(up.ivs.map(uname).join(', '))} · `:''}${esc(v.title)} · stage ${STAGE_L[a.stage]}</p>
 <p class="hd">Relevant evidence</p><ul class="evl">${must.map(r=>{const [k,val,src]=prepItem(c,r);return`<li><div class="row between" style="gap:6px"><b>${esc(k)}</b>${sb(r.status)}</div><div>${esc(val)}</div><div class="src">Source: ${esc(src)}</div></li>`}).join('')}</ul>
 ${niceF.length?`<p class="small">Also evidenced (nice-to-have): ${esc(niceF.map(r=>reqShort(r.req)).join(', '))}.</p>`:''}
 ${conf.length?`<p class="hd">Confirmed information</p><ul>${conf.map(k=>`<li>${k==='salary'?'Salary expectation':'Availability'}: <b>${esc(c[k])}</b> ${sb('confirmed')} <span class="src">${esc(c.confirmed[k])}</span></li>`).join('')}</ul>`:''}
 ${prev.length?`<p class="hd">Interview feedback so far</p><ul>${prev.map(i=>{const f=fb(i.feedback);const s=fbSummary(f);return`<li><b>${i.type}</b> (${esc(uname(f.by))}, ${fmtDs(i.at)}): ${esc(s.s.join(', ')||'no evidence recorded')}</li>`}).join('')}</ul>`:''}
 <p class="hd">Areas requiring validation</p><ul>${g.map(x=>`<li><div class="row between" style="gap:6px"><span>${esc(VAL_LABEL(x.k))}</span>${sb(x.st)}</div></li>`).join('')||'<li>None — every explicit requirement has evidence.</li>'}</ul>
 <p class="hd">Suggested questions</p><ol>${Q.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>
 <p class="hd">Suggested next action</p><p class="nba">“${esc(nxt)}”</p>
 ${actions([btn('cand','Open Candidate 360',{p:c.id,q:a.id,cls:'sm'}),btn('prepnote','Save as prep note',{p:c.id,q:a.id,cls:'sm',icon:'note'}),up?btn('fbform','Enter feedback',{p:up.id,cls:'sm'}):btn('sched','Schedule interview',{p:a.id,cls:'sm',icon:'cal'})])}
 ${sources([srcCand(c,a),srcVac(v),...prev.map(i=>srcFb(i)),up?[`Interview — ${up.type}, ${fmtDs(up.at)}`,'ivai',up.id]:null])}
 <div class="guard">Job-related questions based on documented evidence only. Claudruit provides the intelligence. You make the decision.</div>`}
function termEvidence(c,t){const tl=t.toLowerCase().trim();
 if(/recruit|talent acquisition/.test(tl)){const roles=c.history.filter(h=>/recruit|talent|sourc/i.test(h.role));const n=roles.reduce((s,h)=>s+yrs(h),0);return n?{t:`${n} year${n>1?'s':''} (${roles.map(h=>h.role).join(', ')})`,src:'Work history — role titles'}:null}
 const hd=c.history.find(h=>h.desc.toLowerCase().includes(tl));if(hd){const s=hd.desc.split(/(?<=\.)\s+/).find(x=>x.toLowerCase().includes(tl));return{t:s.replace(/\.$/,''),src:`Work history — ${hd.org}`}}
 const sk=c.skills.find(s=>s.toLowerCase().includes(tl));if(sk)return{t:`Listed skill: ${sk}`,src:'Skills (CV)'};
 const hr=c.history.find(h=>h.role.toLowerCase().includes(tl));if(hr)return{t:`Role: ${hr.role} at ${hr.org}`,src:'Work history'};
 const ce=(c.certs||[]).find(x=>x.toLowerCase().includes(tl));if(ce)return{t:`Certification: ${ce}`,src:'Certifications'};return null}
function answer(q){const l=q.toLowerCase();const x=ctx();const named=findCand(q);const vNamed=findVac(q);
 const wantsCand=/(prepare|prep\b|brief me|get ready|missing|gaps?\b|validate|unknown|feedback for|feedback of|interview feedback|summari[sz]e (the |her |his )?(interview )?feedback|tell me about|this candidate|\bher\b|\bhim\b)/.test(l);
 const nm=q.match(/\b(?:with|for|about|of)\s+([A-Z][\p{L}'-]+(?:\s+(?:van|de|der|den|el|Van|De|El)?\s*[A-Z][\p{L}'-]+)+)/u);const unknownName=!named&&nm&&!findVac(nm[1])&&!/^(AI|HR)\b/.test(nm[1])?nm[1]:null;
 const c=named||(wantsCand&&!unknownName&&x.c)||null;const v=vNamed||((/(summar|status|progress|show|list|candidates for|pipeline|evidence)/.test(l)&&!named&&x.kind==='vac')?x.v:null)||null;
 if(/\b(age|how old|gender|male|female|religion|religious|ethnic\w*|nationality|race|pregnan\w*|disab\w*|married|children|sexual|orientation|political)\b/.test(l))
  return`<p>I don't infer or use protected characteristics such as age, gender, ethnicity, nationality, religion, disability, sexual orientation or political beliefs — not even when they could be guessed from a CV.</p><p>I can help with job-related evidence instead: experience, skills, languages and interview feedback against the vacancy's explicit requirements.</p>`;
 if(/(personality|introvert|extrovert|emotion|feel about|culture fit|cultural fit|attitude|likeable|character)/.test(l))
  return`<p>I don't infer personality, emotions or culture fit — a CV or feedback form doesn't support those judgements, and they are not explicit requirements.</p><p>I can show documented evidence against the vacancy requirements, or summarise structured interview feedback.</p>`;
 if(/(should (i|we) (hire|reject|pick|offer)|who (should|to) (hire|reject)|best candidate|top candidate|\brank|ranking|match score|score the|who is the best|most suitable|hire (her|him|them)|reject (her|him|them))/.test(l)){const vv=v||x.v||vac('v1');const ap=vApps(vv.id).filter(a=>['INTERVIEW','FINAL','OFFER'].includes(a.stage));
  return`<p>I can't decide who should be hired or rejected, and I don't rank candidates with an overall score. <b>Claudruit provides the intelligence. You make the decision.</b></p><p>Here is the evidence per explicit must-have requirement for candidates in the interview stages of <b>${esc(vv.title)}</b>:</p>
  <div class="mini tw"><table class="t small"><thead><tr><th>Candidate</th>${vv.must.map((r,i)=>`<th title="${esc(r)}">M${i+1}</th>`).join('')}<th>Stage</th></tr></thead><tbody>${ap.map(a=>{const cc=cand(a.cand);return`<tr class="click" data-a="cand" data-p="${cc.id}" data-q="${a.id}"><td>${esc(cc.name)}</td>${mustRows(cc,a).map(r=>`<td><span class="edots"><i class="${r.status==='found'?'f':r.status==='partial'?'p':'n'}"></i></span></td>`).join('')}<td>${STAGE_L[a.stage]}</td></tr>`}).join('')}</tbody></table></div>
  <p class="small muted">${vv.must.map((r,i)=>`M${i+1}: ${esc(r)}`).join(' · ')}</p><p><b>Recruiter review recommended.</b> Open a profile to see the evidence behind each status.</p>${sources([srcVac(vv),['CV evidence per candidate'],['Interview feedback records']])}`}
 if(unknownName&&wantsCand)return`<p>I couldn't find a candidate named <b>${esc(unknownName)}</b> in Claudruit. Check the spelling or search for them — I won't prepare anything from information that isn't there.</p>${actions([btn('sall','Search “'+esc(unknownName)+'”',{p:unknownName,cls:'sm',icon:'search'})])}`;
 if(/(interviews?.*(missing|without|no|lack\w*) feedback|feedback (is |still )?missing|missing feedback|need feedback)/.test(l)){const f=fbMissing();
  return`<p>${f.length?`${f.length} completed interview${f.length===1?' is':'s are'} missing feedback:`:'Every completed interview has feedback.'}</p>${f.length?mini(f.map(i=>{const a=app(i.app),cc=cand(a.cand);return`<div class="li" style="align-items:flex-start"><div style="flex:1;cursor:pointer" data-a="cand" data-p="${cc.id}" data-q="${a.id}"><b>${esc(cc.name)}</b> <span class="small muted">· ${esc(vac(a.vac).title)}</span><div class="small">${i.type} · ${dayLabel(i.at)} ${fmtT(i.at)}</div><div class="small muted">Interviewer: ${esc(i.ivs.map(uname).join(', '))}${i.reminded?` · reminded ${rel(i.reminded)}`:''}</div></div>${btn('fbform','Enter',{p:i.id,cls:'sm ghost'})}</div>`})):''}
  ${f.length?actions([btn('reqfb','Request feedback',{cls:'sm p',icon:'send'}),btn('ivgo','Open Interviews',{p:'missing',cls:'sm'})]):''}${sources([['Interview records','ivgo','missing'],['Interview feedback records']],'status “completed” without a feedback record')}`}
 if(/(attention|priorit|today|morning|what should i (do|focus))/.test(l)&&!named){const m=morning();
  return`<p>Here's what needs your attention today:</p><ol>${m.map(y=>`<li><b>${y.h}</b> — ${esc(y.t)}${y.a?`<div style="margin-top:4px">${btn(y.a[0],y.a[1],{p:y.a[2]||'',cls:'sm'})}</div>`:''}</li>`).join('')}</ol>${sources([['Interview records','ivgo','missing'],['Communication log','flt','stale'],srcVac(vac('v1')),['Interview calendar','nav','interviews'],['Tasks','nav','tasks']])}`}
 if(/(prepare|prep\b|brief me|get ready)/.test(l)){if(c)return prepAnswer(c,x.c===c?x.a:null);return`<p>I couldn't identify which candidate you mean. Include the candidate's full name or open their profile — I won't guess.</p>`}
 if(/(feedback)/.test(l)&&c){const ivs=S.interviews.filter(i=>appsOfCand(c.id).some(a=>a.id===i.app)).sort((a,b)=>a.at-b.at);const done=ivs.filter(i=>i.feedback),pend=ivs.filter(i=>i.status==='completed'&&!i.feedback);
  return`<p>Interview feedback for <b>${esc(c.name)}</b>:</p>${done.length?done.map(i=>{const f=fb(i.feedback),s=fbSummary(f);return`<div class="mini pad" style="padding:10px 12px"><b>${i.type}</b> <span class="small muted">· ${esc(uname(f.by))} · ${fmtDs(i.at)}</span><div class="small" style="margin-top:4px"><b>Evidence observed:</b> ${esc(s.s.join(', ')||'none recorded')}</div><div class="small"><b>Requires validation:</b> ${esc(s.val.join(', ')||'nothing outstanding')}</div></div>`}).join(''):'<p>No interview feedback has been submitted yet.</p>'}
  ${pend.length?`<p class="small"><span class="badge bad">Feedback missing</span>  ${esc(pend.map(i=>i.type).join(', '))}</p>`:''}<p class="small muted">Summaries restate the interviewers' structured ratings. No hiring recommendation is generated.</p>${actions([btn('cand','Open Candidate 360',{p:c.id,cls:'sm'}),pend.length?btn('reqfb','Request feedback',{cls:'sm'}):''])}${sources([...done.map(srcFb),srcCand(c,primaryApp(c.id))])}`}
 if(/(missing|unknown|gaps?\b|validate|don.t know|not found)/.test(l)){if(!c)return`<p>Which candidate do you mean? Include the full name or open their profile, and I'll list what is missing.</p>`;
  const a=x.c===c&&x.a?x.a:primaryApp(c.id);const g=gaps(c,a);const conf=['salary','avail'].filter(k=>c[k]);const part=evidence(c,a).filter(r=>r.status==='partial');
  return`<p>For <b>${esc(c.name)}</b> (${esc(vac(a.vac).title)}), this information is missing or not evidenced:</p>
  ${mini(g.map(y=>`<div class="li" style="align-items:flex-start"><div style="flex:1"><b>${esc(y.k)}</b><div class="small muted">${esc(y.why)}</div></div>${sb(y.st)}</div>`))||'<p>Nothing — every explicit requirement has evidence.</p>'}
  ${part.length?`<p class="small"><b>Partial evidence:</b> ${esc(part.map(r=>reqShort(r.req)).join(', '))}</p>`:''}
  ${conf.length?`<p class="small"><b>Confirmed:</b> ${conf.map(k=>`${k==='salary'?'salary expectation':'availability'} (${esc(c[k])} — ${esc(confSrc(c,k))})`).join('; ')}</p>`:''}
  <p>I won't fill these in. Validate them in the next conversation or ask ${esc(c.first)} directly.</p>${actions([btn('msg','Ask candidate',{p:c.id,q:a.id,cls:'sm p',icon:'send'}),btn('ask','Prepare interview',{p:`Prepare my interview with ${c.name}.`,cls:'sm ai',icon:'spark'}),btn('cand','Open profile',{p:c.id,q:a.id,cls:'sm'})])}
  ${sources([srcCand(c,a),srcVac(vac(a.vac)),...ivOfApp(a.id).filter(i=>i.feedback).map(srcFb)])}`}
 if(/(waiting|no (update|contact|communication|response)|stale|not been contacted|haven.t heard|follow.?up)/.test(l)){const n=+(l.match(/(\d+)\s*(working )?days?/)||[])[1]||5;
  const lst=activeApps().filter(a=>a.stage!=='OFFER'&&wdSince(a)>n).sort((a,b)=>a.lastContact-b.lastContact);
  return`<p>${lst.length} candidate${lst.length===1?' has':'s have'} been waiting more than ${n} working days since the last communication:</p>${mini(lst.map(a=>li(cand(a.cand),a,`<span class="flag">${wdSince(a)} wd · ${STAGE_L[a.stage]}</span>`)))}
  ${actions([btn('flt','Review candidates',{p:'stale',cls:'sm'}),btn('mktasks','Create follow-up tasks',{p:n,cls:'sm ai',icon:'spark'})])}${sources([['Communication log','flt','stale'],['Application stages']],'last logged email or system message, counted in working days')}`}
 if(/(summar|status of|progress|how is|how's|overview)/.test(l)&&v){const ap=vApps(v.id);const s=vacSummary(v,ap);const nxt=S.interviews.filter(i=>i.status==='scheduled'&&app(i.app).vac===v.id).sort((a,b)=>a.at-b.at).slice(0,3);const fm=fbMissing().filter(i=>app(i.app).vac===v.id);
  return`<p><b>${esc(v.title)}</b> — open ${daysOpen(v)} days · hiring manager ${esc(uname(v.hm))} · recruiter ${esc(uname(v.rec))}</p><p>${esc(s.text)}</p>
  <div class="stg">${STAGES.map(st=>`<span><b>${S.applications.filter(a=>a.vac===v.id&&a.status!=='rejected'&&a.stage===st).length}</b>${STAGE_L[st]}</span>`).join('')}</div>
  ${fm.length?`<p class="small"><span class="badge bad">Feedback missing</span>  ${esc(fm.map(i=>cand(app(i.app).cand).name).join(', '))}</p>`:''}
  ${nxt.length?`<p class="hd">Next interviews</p>${mini(nxt.map(i=>li(cand(app(i.app).cand),app(i.app),`<span class="small muted">${dayLabel(i.at)} ${fmtT(i.at)}</span>`)))}`:''}
  ${actions([btn('vacp','Open pipeline',{p:v.id,cls:'sm'}),btn('vac','Open vacancy',{p:v.id,cls:'sm'})])}${sources([srcVac(v),[`Applications — ${ap.length} active`,'vacp',v.id],['Interview records','ivgo','upcoming'],['Communication log']])}`}
 const em=q.match(/evidence of\s+(.+?)(?:\?|\.|$)/i)||q.match(/(?:with|experience (?:with|in)|knows?|skilled in)\s+(.+?)(?:\?|\.|$)/i);
 if(em&&/(evidence|experience|knows?|skilled)/.test(l)&&!named){const terms=em[1].replace(/\b(experience|skills?|both|the|for .*$)\b/gi,' ').split(/,| and | & /).map(s=>s.trim()).filter(s=>s.length>1);
  if(terms.length){const pool=v?vApps(v.id):activeApps();const res=[];
   for(const a of pool){const cc=cand(a.cand);const ev=terms.map(t=>termEvidence(cc,t));if(ev.every(Boolean))res.push([cc,a,ev])}
   res.sort((p,r)=>STAGES.indexOf(p[1].stage)-STAGES.indexOf(r[1].stage)||p[0].name.localeCompare(r[0].name));const shown=res.slice(0,10);
   const lab=t=>/recruit/i.test(t)?'Recruitment experience':t[0].toUpperCase()+t.slice(1);
   return res.length?`<p>I found ${res.length} candidate${res.length===1?'':'s'}${v?` for <b>${esc(v.title)}</b>`:''} with explicit evidence of ${terms.length>1?'both requirements':esc(terms[0])}${terms.length>2?' (all '+terms.length+')':''}.</p>
   ${shown.map(([cc,a,ev])=>`<div class="mini evc"><div class="row between" style="gap:6px"><div class="who">${av(cc.name,'sm')}<div><b>${esc(cc.name)}</b><small>${esc(vac(a.vac).title)}</small></div></div>${stB(a.stage)}</div>${ev.map((e,i)=>`<div class="small" style="margin-top:6px"><b>${esc(lab(terms[i]))}:</b> ${esc(e.t)}<div class="src">Source: ${esc(e.src)}</div></div>`).join('')}<a href="#" class="small" data-a="cand" data-p="${cc.id}" data-q="${a.id}">Open Candidate 360 →</a></div>`).join('')}
   ${res.length>shown.length?`<p class="small muted">+${res.length-shown.length} more. ${btn('cfq','Review all in Candidates',{p:terms[0],cls:'sm ghost'})}</p>`:''}
   <p class="small muted">Listed by pipeline stage, not ranked. Would you like to review their profiles?</p>${sources([v?srcVac(v):null,['Candidate skills'],['Work history & role descriptions'],['Certifications']])}`
   :`<p>I found no candidates${v?` for <b>${esc(v.title)}</b>`:''} with explicit evidence of ${terms.map(t=>'<b>'+esc(t)+'</b>').join(' and ')}.</p><p class="small muted">This means it is not documented in their profiles — not that they lack it.</p>${sources([['Candidate skills'],['Work history & role descriptions']])}`}}
 if(/(show|list|candidates for|pipeline|who (is|are) (in|applied))/.test(l)&&v){const ap=vApps(v.id);
  return`<p><b>${esc(v.title)}</b> has ${ap.length} active candidates, listed by stage (not ranked). Dots show must-have evidence.</p>${STAGES.filter(s=>ap.some(a=>a.stage===s)).map(s=>`<p class="hd">${STAGE_L[s]} (${ap.filter(a=>a.stage===s).length})</p>${mini(ap.filter(a=>a.stage===s).map(a=>li(cand(a.cand),null,evDots(cand(a.cand),a))))}`).join('')}
  ${actions([btn('vacp','Open pipeline',{p:v.id,cls:'sm'})])}${sources([srcVac(v),[`Applications — ${ap.length} active`,'vacp',v.id],['CV evidence per candidate']])}`}
 if(/(voice|phone screen|screening calls?|calls?\b)/.test(l)){const l2=[...S.screenings].sort((a,b)=>(b.startedAt||b.scheduledAt||b.createdAt)-(a.startedAt||a.scheduledAt||a.createdAt));const rq=l2.filter(s=>s.review==='required');
  return`<p>${rq.length} AI voice screening${rq.length===1?' is':'s are'} awaiting recruiter review${S.screenings.some(s=>s.status==='Scheduled')?`, and ${S.screenings.filter(s=>s.status==='Scheduled').length} call${S.screenings.filter(s=>s.status==='Scheduled').length===1?' is':'s are'} scheduled`:''}:</p>${mini(l2.slice(0,6).map(s=>`<div class="li click" data-a="vopen" data-p="${s.id}">${av(cand(s.cand).name,'sm')}<div style="flex:1"><b>${esc(cand(s.cand).name)}</b><div class="small muted">${CALL_TYPES[s.type]} · ${esc(vac(s.vac).title)}</div></div><span class="badge ${s.review==='required'?'warn':''}">${s.review==='required'?'Review required':s.status}</span></div>`))}${actions([btn('nav','Open Voice Recruiter',{p:'voice',cls:'sm',icon:'phone'})])}${sources([['Voice screenings','nav','voice']],'synthetic demo calls')}`}
 if(/offer/.test(l)){const o=offersPending();return`<p>${o.length} offer${o.length===1?'':'s'} pending:</p>${mini(o.map(a=>li(cand(a.cand),a,`<span class="badge warn">${esc(a.offer.status)}</span>`)))}${sources([['Applications in Offer stage','flt','offers']])}`}
 if(/task/.test(l)){const t=S.tasks.filter(t=>t.status==='open').sort((a,b)=>a.due-b.due);return`<p>You have ${t.length} open tasks${t.filter(x=>x.due<Date.now()).length?`, ${t.filter(x=>x.due<Date.now()).length} overdue`:''}:</p><ul>${t.slice(0,8).map(x=>`<li>${esc(x.title)} <span class="small muted">· ${dayLabel(x.due)} · ${x.prio}</span></li>`).join('')}</ul>${actions([btn('nav','Open Tasks',{p:'tasks',cls:'sm'})])}${sources([['Tasks','nav','tasks']])}`}
 if(c){const a=x.c===c&&x.a?x.a:primaryApp(c.id);const rows=evidence(c,a);const na=nextAction(c,a);
  return`<p><b>${esc(c.name)}</b> — ${esc(c.title)}, ${esc(c.loc||'location unknown')} · ${c.years??'?'} years experience. Applied for <b>${esc(vac(a.vac).title)}</b>, currently in <b>${STAGE_L[a.stage]}</b>.</p>
  <p>${sb('found')} ${esc(rows.filter(r=>r.status==='found').map(r=>reqShort(r.req)).join(', ')||'none yet')}</p>${rows.some(r=>r.status==='partial')?`<p>${sb('partial')} ${esc(rows.filter(r=>r.status==='partial').map(r=>reqShort(r.req)).join(', '))}</p>`:''}
  <p><b>To validate:</b> ${esc(gaps(c,a).map(y=>VAL_LABEL(y.k)).join(', ')||'nothing')}.</p><p><b>Next best action:</b> ${esc(na.text)}</p>
  ${actions([btn('cand','Open Candidate 360',{p:c.id,q:a.id,cls:'sm'}),btn('ask','Prepare interview',{p:'Prepare my interview with '+c.name+'.',cls:'sm ai',icon:'spark'})])}${sources([srcCand(c,a),srcVac(vac(a.vac))])}`}
 const words=l.replace(/[?.!]/g,'').split(/\s+/).filter(w=>w.length>3&&!['which','candidates','candidate','show','have','with','what','about','find','that','from','there','their','does','anyone','please','could','would'].includes(w));
 for(const w of words){const r=searchAll(w);if(r.c.length&&r.c.length<40)return`<p>I found ${r.c.length} candidate${r.c.length===1?'':'s'} matching “${esc(w)}”:</p>${mini(r.c.slice(0,8).map(cc=>li(cc,primaryApp(cc.id))))}${sources([['Candidate name, title, location, skills and vacancy fields']])}`}
 return`<p>I couldn't find that in the recruitment data, and I won't guess. Try one of these:</p><div class="sugs">${suggestions().slice(0,5).map(s=>`<button class="sug" data-a="ask" data-p="${esc(s)}">${ic('spark','s')}${esc(s)}</button>`).join('')}</div>`}
function suggestions(){const x=ctx();const s=[];
 if(x.kind==='cand'||x.kind==='iv')s.push(`Prepare my interview with ${x.c.name}.`,`What information is missing for ${x.c.first}?`,`Summarize the interview feedback for ${x.c.first}.`);
 if(x.kind==='vac')s.push(`Summarize the ${x.v.title} recruitment process.`,`Show candidates for ${x.v.title}.`,`Which candidates for ${x.v.title} have evidence of recruitment experience and Workday experience?`);
 return[...s,...SUGS].filter((y,i,a)=>a.indexOf(y)===i).slice(0,x.kind==='none'?7:8)}
function ask(q){q=String(q||'').trim();if(!q)return;openCopilot();S.chat.push({r:'u',h:esc(q)});S.chat.push({r:'t'});renderChat();
 setTimeout(()=>{S.chat.pop();let h;try{h=answer(q)}catch(e){console.error(e);h='<p>Sorry — I could not process that question.</p>'}S.chat.push({r:'a',h});renderChat()},700+Math.random()*400)}
function chatHTML(){if(!S.chat.length)return`<div class="cid"><span class="clogo">${ic('spark')}</span><div><b>Hi ${esc(uname(ME).split(' ')[0])}, I'm Claudruit.</b><div class="small muted">Your AI recruiter inside Claudruit. I retrieve, summarise and organise recruitment data, and always show my sources.</div></div></div>
 <div class="guard" style="margin:0">Claudruit provides the intelligence. The recruiter makes the decision.</div>
 <div class="small muted" style="font-weight:600">Suggested prompts</div><div class="sugs">${suggestions().map(s=>`<button class="sug" data-a="ask" data-p="${esc(s)}">${ic('spark','s')}${esc(s)}</button>`).join('')}</div>`;
 return S.chat.map(m=>m.r==='t'?`<div class="msg a"><div class="row" style="gap:10px"><span class="typing" style="padding:0"><i></i><i></i><i></i></span><span class="small muted">Claudruit is reviewing recruitment data…</span></div></div>`:m.r==='a'?`<div class="arow"><span class="clogo sm">${ic('spark','s')}</span><div class="msg a">${m.h}</div></div>`:`<div class="msg u">${m.h}</div>`).join('')}
function renderChat(){for(const id of['cpb','cpb2']){const el=document.getElementById(id);if(el){el.innerHTML=chatHTML();el.scrollTop=el.scrollHeight}}
 for(const id of['cpctx','cpctx2']){const el=document.getElementById(id);if(el)el.innerHTML=ctxChip()}}
function openCopilot(){if(RT.v==='copilot'){renderChat();return}UI.copilot=true;$('#cp').classList.add('on');renderChat();setTimeout(()=>$('#cp input')?.focus(),200)}
function closeCopilot(){UI.copilot=false;$('#cp').classList.remove('on')}
