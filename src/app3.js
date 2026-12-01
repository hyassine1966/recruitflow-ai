/* ================= MUTATIONS ================= */
function log(event,{cand:c=null,app:a=null,vac:v=null,type='update',user:u=ME}={}){const e={id:nid('e'),at:Date.now(),user:u,event,cand:c,app:a,vac:v,type};S.activities.push(e);return e}
function comm(c,a,channel,subject,body,dir='out'){S.communications.push({id:nid('m'),cand:c,app:a,at:Date.now(),channel,dir,subject,body,by:ME});if(a&&channel!=='System'){app(a).lastContact=Date.now()}}
function notify(kind,text,link){S.notifications.push({id:nid('x'),at:Date.now(),kind,text,link,read:false})}
function moveStage(aid,stage,note){const a=app(aid),c=cand(a.cand),from=a.stage;if(from===stage)return;
 UI.lastMove={aid,from,since:a.stageSince,offer:a.offer,n:S.activities.length,m:S.communications.length};
 a.stage=stage;a.stageSince=Date.now();
 log(`${c.name} moved from ${STAGE_L[from]} to ${STAGE_L[stage]}`,{cand:c.id,app:aid,vac:a.vac,type:'stage'});
 comm(c.id,aid,'System',`Moved to ${STAGE_L[stage]}`,`Stage changed from ${STAGE_L[from]} to ${STAGE_L[stage]} by ${uname(ME)}.`);
 if(stage==='OFFER'&&!a.offer){a.offer={status:'Pending approval',salary:'To be defined',created:Date.now()};log(`Offer created for ${c.name}`,{cand:c.id,app:aid,vac:a.vac,type:'offer'});notify('offer',`Offer for ${c.name} awaits approval`,{v:'cand',id:c.id})}
 if(stage==='HIRED')log(`${c.name} hired for ${vac(a.vac).title}`,{cand:c.id,app:aid,vac:a.vac,type:'stage'});
 if(note)S.notes.push({id:nid('n'),cand:c.id,app:aid,at:Date.now(),by:ME,text:note});
 toast(`${c.first} moved to ${STAGE_L[stage]}`,true)}
function undoMove(){const m=UI.lastMove;if(!m)return;const a=app(m.aid);a.stage=m.from;a.stageSince=m.since;a.offer=m.offer;S.activities.length=m.n;S.communications.length=m.m;UI.lastMove=null;render();toast('Move undone')}

/* ================= TOAST & MODAL ================= */
let tt;function toast(t,undo=false){const el=$('#toast');el.innerHTML=`${ic('ok','s')}<span>${esc(t)}</span>${undo?`<button class="btn sm" style="height:26px;margin-left:6px;background:transparent;color:#fff;border-color:rgba(255,255,255,.3)" data-a="undo">${ic('undo','s')}Undo</button>`:''}`;el.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>el.classList.remove('on'),undo?6000:3000)}
function modal(title,body,foot='',wide=false){$('#ov').innerHTML=`<div class="modal ${wide?'w':''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="mh"><h2>${title}</h2><button class="iconbtn" data-a="mclose" aria-label="Close">${ic('x')}</button></div><div class="mb">${body}</div>${foot?`<div class="mf">${foot}</div>`:''}</div>`;$('#ov').classList.add('on');setTimeout(()=>{const f=$('#ov .mb input:not([type=radio]):not([type=checkbox]),#ov .mb select,#ov .mb textarea');f&&f.focus()},30)}
function closeModal(){$('#ov').classList.remove('on');$('#ov').innerHTML='';U=null}
const val=id=>($('#'+id)||{}).value||'';

/* ================= MODALS ================= */
function mMove(aid){const a=app(aid),c=cand(a.cand);
 modal('Move stage',`<p style="margin-top:0">${esc(c.name)} · ${esc(vac(a.vac).title)} · currently <b>${STAGE_L[a.stage]}</b></p>
 <div class="field"><label for="mv_s">New stage</label><select class="in" id="mv_s">${STAGES.map(s=>`<option value="${s}" ${s===a.stage?'disabled':''} ${STAGES.indexOf(s)===STAGES.indexOf(a.stage)+1?'selected':''}>${STAGE_L[s]}</option>`).join('')}</select></div>
 <div class="field" style="margin-top:12px"><label for="mv_n">Decision note (optional)</label><textarea class="in" id="mv_n" placeholder="Why are you moving this candidate?"></textarea></div>
 <div class="guard">${ic('shield','s')} You decide the next stage. RecruitFlow AI never moves candidates automatically.</div>`,
 `${btn('mclose','Cancel')}${btn('mvok','Move candidate',{p:aid,cls:'p'})}`)}
function mNote(cid,aid){modal('Add note',`<div class="field"><label for="nt_t">Note about ${esc(cand(cid).name)}</label><textarea class="in" id="nt_t" rows="5" placeholder="Visible to the hiring team"></textarea></div>`,`${btn('mclose','Cancel')}${btn('ntok','Save note',{p:cid,q:aid,cls:'p'})}`)}
function addNote(cid,aid,text){if(!text.trim())return toast('Write a note first');S.notes.push({id:nid('n'),cand:cid,app:aid||null,at:Date.now(),by:ME,text:text.trim()});log(`Note added — ${cand(cid).name}`,{cand:cid,app:aid||null,vac:aid?app(aid).vac:null,type:'note'});toast('Note added')}
function mSched(aid,type){const opts=activeApps().map(a=>[a.id,`${cand(a.cand).name} — ${vac(a.vac).title}`]).sort((x,y)=>x[1].localeCompare(y[1]));
 const a=aid?app(aid):null;const t=type||(a?({NEW:'Recruiter Screening',SCREENING:'Recruiter Screening',INTERVIEW:'Hiring Manager Interview',FINAL:'Final Interview'}[a.stage]||'Hiring Manager Interview'):'Recruiter Screening');
 const d=new Date(wdFwd(1));const ds=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
 const defIv=a?(t==='Recruiter Screening'?[ME]:t==='Final Interview'?[vac(a.vac).hm,'u3']:t==='Technical Interview'?['u9']:[vac(a.vac).hm]):[ME];
 modal('Schedule interview',`<div class="form">
 <div class="field full"><label for="sc_a">Candidate & application</label><select class="in" id="sc_a">${opts.map(([v,l])=>`<option value="${v}" ${v===aid?'selected':''}>${esc(l)}</option>`).join('')}</select></div>
 <div class="field"><label for="sc_t">Interview type</label><select class="in" id="sc_t">${ITYPES.map(x=>`<option ${x===t?'selected':''}>${x}</option>`).join('')}</select></div>
 <div class="field"><label for="sc_du">Duration</label><select class="in" id="sc_du">${[30,45,60,75,90].map(x=>`<option value="${x}" ${x===(t==='Recruiter Screening'?30:60)?'selected':''}>${x} minutes</option>`).join('')}</select></div>
 <div class="field"><label for="sc_d">Date</label><input class="in" type="date" id="sc_d" value="${ds}"></div>
 <div class="field"><label for="sc_h">Time</label><input class="in" type="time" id="sc_h" value="10:00"></div>
 <div class="field full"><label>Interviewers</label><div class="lvl">${S.users.map(u=>`<label><input type="checkbox" name="sc_iv" value="${u.id}" ${defIv.includes(u.id)?'checked':''}><span>${esc(u.name)}</span></label>`).join('')}</div></div>
 <div class="field"><label for="sc_l">Location</label><input class="in" id="sc_l" value="Antwerp HQ — Meeting room 3.02"></div>
 <div class="field"><label for="sc_o">Online meeting</label><select class="in" id="sc_o"><option value="0">No — in person</option><option value="1" ${t==='Recruiter Screening'?'selected':''}>Yes — generate Teams link</option></select></div>
 <label class="full row small"><input type="checkbox" id="sc_inv" checked> Send calendar invitation to candidate and interviewers (simulated)</label></div>`,`${btn('mclose','Cancel')}${btn('scok','Schedule interview',{cls:'p'})}`)}
function doSched(){const aid=val('sc_a'),a=app(aid),c=cand(a.cand);const [Yy,Mm,Dd]=val('sc_d').split('-').map(Number);const [h,m]=val('sc_h').split(':').map(Number);
 if(!Yy)return toast('Choose a date');const ivs=[...document.querySelectorAll('input[name=sc_iv]:checked')].map(x=>x.value);if(!ivs.length)return toast('Select at least one interviewer');
 const ts=new Date(Yy,Mm-1,Dd,h||10,m||0).getTime();const on=val('sc_o')==='1';const type=val('sc_t');
 const i={id:nid('i'),app:aid,type,at:ts,dur:+val('sc_du'),ivs,status:'scheduled',location:on?'Online':val('sc_l'),online:on,link:on?`teams.demo/meet/${c.first.toLowerCase()}-${S.seq}`:'',feedback:null,reminded:null};S.interviews.push(i);
 log(`Interview scheduled — ${c.name}, ${type}`,{cand:c.id,app:aid,vac:a.vac,type:'interview'});
 if($('#sc_inv').checked)comm(c.id,aid,'Email',`Invitation: ${type}`,`${fmtD(ts)} at ${fmtT(ts)} with ${ivs.map(uname).join(', ')} — ${on?i.link:i.location}.`);
 closeModal();render();toast(`${type} scheduled for ${dayLabel(ts).toLowerCase()} ${fmtT(ts)}`)}
function mFeedback(id){const i=iv(id),a=app(i.app),c=cand(a.cand);const comps=COMPS.filter(([k])=>k!=='ai'||[...vac(a.vac).must,...vac(a.vac).nice].some(r=>/\bai\b/i.test(r)));
 modal('Interview feedback',`<div class="row between" style="margin-bottom:12px"><div class="who">${av(c.name)}<div><b>${esc(c.name)}</b><small>${i.type} · ${esc(vac(a.vac).title)} · ${dayLabel(i.at)} ${fmtT(i.at)}</small></div></div><span class="small muted">Interviewer: ${esc(i.ivs.map(uname).join(', '))}</span></div>
 <h4>Competencies</h4><p class="small muted" style="margin:2px 0 6px">Rate the evidence you observed — not the person.</p>
 ${comps.map(([k,l])=>`<div class="comp"><b>${l}</b><div class="lvl" role="radiogroup" aria-label="${l}">${LEVELS.map(x=>`<label><input type="radio" name="fb_${k}" value="${x}" ${x==='Not assessed'?'checked':''}><span>${x}</span></label>`).join('')}</div></div>`).join('')}
 <div class="form" style="margin-top:12px"><div class="field"><label for="fb_sal">Salary expectation, if discussed</label><input class="in" id="fb_sal" placeholder="Leave empty if not discussed" value="${esc(c.salary||'')}"></div><div class="field"><label for="fb_av">Availability, if discussed</label><input class="in" id="fb_av" placeholder="Leave empty if not discussed" value="${esc(c.avail||'')}"></div></div>
 <div class="field" style="margin-top:12px"><label for="fb_n">Overall notes</label><textarea class="in" id="fb_n" rows="4" placeholder="Concrete examples the candidate gave…"></textarea></div>
 <div class="guard">No automated hiring recommendation is generated. After submission, AI summarises the evidence you recorded.</div>`,
 `${btn('fbfill','Fill demo feedback',{p:id,cls:'ghost'})}<span style="flex:1"></span>${btn('mclose','Cancel')}${btn('fbok','Submit feedback',{p:id,cls:'p'})}`,true)}
function doFeedback(id){const i=iv(id),a=app(i.app),c=cand(a.cand);const comps={};COMPS.forEach(([k])=>{const r=document.querySelector(`input[name=fb_${k}]:checked`);if(r)comps[k]=r.value});
 const sal=val('fb_sal').trim(),avl=val('fb_av').trim();const f0by=i.ivs.includes(ME)?ME:i.ivs[0];if(sal&&sal!==c.salary){c.salary=sal;log(`Salary expectation recorded — ${c.name}`,{cand:c.id,app:a.id,vac:a.vac})}if(avl&&avl!==c.avail){c.avail=avl;log(`Availability recorded — ${c.name}`,{cand:c.id,app:a.id,vac:a.vac})}
 c.confirmed=c.confirmed||{};if(sal)c.confirmed.salary=`Recorded by ${uname(f0by)} — ${i.type}, ${fmtDs(i.at)}`;if(avl)c.confirmed.avail=`Recorded by ${uname(f0by)} — ${i.type}, ${fmtDs(i.at)}`;
 const f={id:nid('f'),iv:id,by:i.ivs.includes(ME)?ME:i.ivs[0],at:Date.now(),notes:val('fb_n').trim(),comps};S.feedback.push(f);i.feedback=f.id;i.status='completed';
 log(`Feedback submitted — ${c.name}, ${i.type}`,{cand:c.id,app:a.id,vac:a.vac,type:'feedback'});notify('new',`Feedback submitted for ${c.name} (${i.type})`,{v:'cand',id:c.id});
 S.tasks.filter(t=>t.status==='open'&&/request feedback/i.test(t.title)&&t.title.includes(c.name)).forEach(t=>{if(!fbMissing().some(x=>t.title.includes(cand(app(x.app).cand).name)))t.status='done'});
 modal('Feedback submitted',`<div class="row"><span class="badge ok">${ic('ok','s')} Saved</span><span class="muted">${esc(c.name)} · ${i.type}</span></div>${fbSummaryHTML(f)}
 <div class="card pad" style="margin-top:14px"><h4>Evidence against vacancy — updated</h4><div class="small muted">Requirements whose status changed with this feedback are shown with an interview source.</div>
 <div class="list" style="margin-top:8px">${evidence(c,a).map(r=>`<div class="row between" style="padding:6px 0"><span>${esc(r.req)}</span>${evB(r.status)}</div>`).join('')}</div></div>`,
 `${btn('mclose','Done')}${a.status==='active'?btn('decide','Decide next stage',{p:a.id,cls:'p'}):''}`,true);render()}
function mViewFb(id){const i=iv(id),f=fb(i.feedback),c=cand(app(i.app).cand);modal('Interview feedback',`<div class="who" style="margin-bottom:10px">${av(c.name)}<div><b>${esc(c.name)}</b><small>${i.type} · ${fmtD(i.at)} · by ${esc(uname(f.by))}</small></div></div>
 <div class="tw"><table class="t"><tbody>${Object.entries(f.comps).map(([k,v])=>`<tr><td>${COMPS.find(c=>c[0]===k)[1]}</td><td><span class="badge ${v==='Strong evidence'?'ok':v==='Evidence'?'pri':v==='Limited evidence'?'warn':''}">${v}</span></td></tr>`).join('')}</tbody></table></div>${fbSummaryHTML(f)}`,btn('mclose','Close'),true)}
const MSG_T={update:['Update on your application','Hi {f},\n\nThank you for your patience. I wanted to give you a short update on your application for {v}: we are currently {s}. I will come back to you by the end of next week at the latest.\n\nKind regards,\n{me}'],
 salary:['A few questions before our next step','Hi {f},\n\nTo prepare the next step for {v}, could you share:\n{m}\n\nThank you!\n{me}'],
 invite:['Invitation to an interview','Hi {f},\n\nI would like to invite you for an interview for {v}. Could you let me know your availability for the coming days?\n\nKind regards,\n{me}'],
 docs:['Documents for your application','Hi {f},\n\nCould you send me an updated CV and any relevant certificates for {v}?\n\nThanks,\n{me}']};
function fillMsg(k,cid,aid){const c=cand(cid),a=aid?app(aid):null,v=a?vac(a.vac):null;const miss=a?missingInfo(c,a):['Salary expectation'];const [s,b]=MSG_T[k];
 const st={NEW:'reviewing all applications',SCREENING:'finishing the screening conversations',INTERVIEW:'organising the interview round',FINAL:'completing the final interviews',OFFER:'preparing the offer'}[a?.stage]||'reviewing applications';
 return[s,b.replace('{f}',c.first).replace(/\{v\}/g,v?v.title:'the role').replace('{s}',st).replace('{me}',uname(ME)).replace('{m}',miss.map(m=>'• '+m.replace(/ experience$/,' experience (a recent example)')).join('\n'))]}
function mMsg(cid,aid){const [s,b]=fillMsg(aid&&missingInfo(cand(cid),app(aid)).length?'salary':'update',cid,aid);
 modal('Send message',`<div class="row" style="margin-bottom:12px"><span class="small muted">To:</span><span class="chip">${esc(cand(cid).name)} · ${esc(cand(cid).email)}</span></div>
 <div class="field"><label for="ms_k">Template</label><select class="in" id="ms_k" data-in="mtpl" data-f="${cid}|${aid||''}"><option value="salary" ${aid&&missingInfo(cand(cid),app(aid)).length?'selected':''}>Request missing information (AI-drafted from gaps)</option><option value="update">Status update</option><option value="invite">Interview invitation</option><option value="docs">Request documents</option></select></div>
 <div class="field" style="margin-top:12px"><label for="ms_s">Subject</label><input class="in" id="ms_s" value="${esc(s)}"></div>
 <div class="field" style="margin-top:12px"><label for="ms_b">Message</label><textarea class="in" id="ms_b" rows="9">${esc(b)}</textarea></div>
 <div class="small muted" style="margin-top:8px">Email sending is simulated in this demo; the message is logged in the communication history.</div>`,`${btn('mclose','Cancel')}${btn('msok','Send email',{p:cid,q:aid,cls:'p',icon:'send'})}`)}
function mReject(aid){const a=app(aid),c=cand(a.cand);
 modal('Reject candidate',`<p style="margin-top:0">You are closing the application of <b>${esc(c.name)}</b> for <b>${esc(vac(a.vac).title)}</b>.</p>
 <div class="field"><label for="rj_r">Reason (required)</label><select class="in" id="rj_r"><option value="">Select a reason…</option>${['Does not meet a must-have requirement','Candidate withdrew','Another candidate selected','Position closed or on hold','Other'].map(r=>`<option>${r}</option>`).join('')}</select></div>
 <div class="field" style="margin-top:12px"><label for="rj_n">Internal note</label><textarea class="in" id="rj_n" placeholder="Which job-related evidence supports this decision?"></textarea></div>
 <label class="row small" style="margin-top:12px"><input type="checkbox" id="rj_m" checked> Send a respectful rejection email (simulated)</label>
 <div class="guard">${ic('shield','s')} This is your decision. RecruitFlow AI never rejects candidates automatically and does not suggest rejections.</div>`,`${btn('mclose','Cancel')}${btn('rjok','Reject candidate',{p:aid,cls:'p'})}`)}
function mTask(pre={}){modal('Create task',`<div class="form"><div class="field full"><label for="tk_t">Task</label><input class="in" id="tk_t" value="${esc(pre.title||'')}" placeholder="e.g. Follow up with Emma"></div>
 <div class="field"><label for="tk_c">Related candidate</label><select class="in" id="tk_c"><option value="">—</option>${S.candidates.filter(c=>appsOfCand(c.id).some(a=>a.status==='active')).sort((a,b)=>a.name.localeCompare(b.name)).map(c=>`<option value="${c.id}" ${pre.cand===c.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select></div>
 <div class="field"><label for="tk_v">Related vacancy</label><select class="in" id="tk_v"><option value="">—</option>${S.vacancies.map(v=>`<option value="${v.id}" ${pre.vac===v.id?'selected':''}>${esc(v.title)}</option>`).join('')}</select></div>
 <div class="field"><label for="tk_d">Due date</label><input class="in" type="date" id="tk_d" value="${new Date(wdFwd(1)).toISOString().slice(0,10)}"></div>
 <div class="field"><label for="tk_p">Priority</label><select class="in" id="tk_p">${['High','Medium','Low'].map(p=>`<option ${p===(pre.prio||'Medium')?'selected':''}>${p}</option>`).join('')}</select></div></div>`,`${btn('mclose','Cancel')}${btn('tkok','Create task',{cls:'p'})}`)}
function mReqFb(){const l=fbMissing();
 modal('Request interview feedback',`<p class="muted" style="margin-top:0">${l.length} completed interview${l.length===1?'':'s'} without feedback. A reminder is sent to each interviewer (simulated).</p>
 <div class="card list">${l.map(i=>{const c=cand(app(i.app).cand);return`<div class="li"><div style="flex:1"><b>${esc(c.name)}</b> <span class="muted small">· ${i.type} · ${dayLabel(i.at)} ${fmtT(i.at)}</span><div class="small muted">Interviewer: ${esc(i.ivs.map(uname).join(', '))}${i.reminded?` · reminded ${rel(i.reminded)}`:''}</div></div>${btn('fbform','Enter on behalf',{p:i.id,cls:'sm ghost'})}</div>`}).join('')||'<div class="empty">All feedback is in.</div>'}</div>
 <div class="field" style="margin-top:12px"><label for="rf_m">Reminder message</label><textarea class="in" id="rf_m" rows="4">Hi, could you add your structured feedback for the interview(s) listed in RecruitFlow today? The candidates are waiting for a next step. Thanks! — ${esc(uname(ME))}</textarea></div>`,
 l.length?`${btn('mclose','Cancel')}${btn('rfok','Send reminders',{cls:'p',icon:'send'})}`:btn('mclose','Close'),true)}

/* ================= CV UPLOAD & EXTRACTION ================= */
let U=null;
function mUpload(vid,cid){U={vac:vid||(cid?primaryApp(cid)?.vac:'v1')||'v1',cand:cid||null,step:'drop'};renderUpload()}
function renderUpload(){const v=vac(U.vac);
 if(U.step==='drop')return modal('Upload CV',`${U.cand?'':`<div class="field" style="margin-bottom:14px"><label for="up_v">Vacancy</label><select class="in" id="up_v" data-in="upv">${S.vacancies.map(x=>`<option value="${x.id}" ${x.id===U.vac?'selected':''}>${esc(x.title)}</option>`).join('')}</select></div>`}
 <label class="drop" id="drop" for="up_f">${ic('upload')}<div style="font-weight:600;margin-top:8px">Drop a CV here or click to browse</div><div class="small muted">PDF, DOCX or TXT · text is extracted in your browser</div></label><input type="file" id="up_f" accept=".pdf,.docx,.txt" hidden>
 <div class="row" style="margin-top:14px;justify-content:center"><span class="small muted">No CV at hand?</span>${btn('upsample','Use sample CV (Lotte Verbruggen)',{cls:'sm ai',icon:'file'})}</div>`,'',true);
 if(U.step==='scan')return modal('Analyzing CV…',`<div class="row"><span class="spin"></span><b>Analyzing CV…</b><span class="muted small">${esc(U.fname)}</span></div><div class="scan" id="scan">${['Reading document text','Extracting personal information','Identifying current job and work history','Detecting education, skills, languages and certifications',`Comparing evidence against ${esc(v.title)} requirements`].map((s,i)=>`<div class="st" data-i="${i}"><span class="spin"></span>${s}</div>`).join('')}</div>`,'',true);
 if(U.step==='err')return modal('Could not read this CV',`<p>${esc(U.err)}</p><p class="small muted">Scanned image PDFs have no text layer. Try a DOCX or text-based PDF, or use the sample CV.</p>`,`${btn('mclose','Close')}${btn('upagain','Try again',{cls:'p'})}`);
 if(U.step==='review'){const x=U.data;const tmp=toCand(x,'tmp');const fa={id:'tmp',vac:U.vac,cand:'tmp'};const rows=evidence(tmp,fa);
  const dup=S.candidates.find(c=>c.id!==U.cand&&((x.email&&c.email===x.email)||(x.name&&c.name===x.name)));
  return modal('Review extracted information',`${dup?`<div class="card pad" style="border-color:var(--warn);margin-bottom:14px"><b class="flag">${ic('alert','s')} Possible existing candidate</b><div class="small">${esc(dup.name)} (${esc(dup.email)}) already exists. ${btn('cand','Open profile',{p:dup.id,cls:'sm ghost'})}</div></div>`:''}
  <div class="grid g2"><div class="card pad"><div class="row between"><h3>Information extracted from CV</h3><span class="aitag">${ic('spark','s')} AI</span></div>${extractDL(x)}<div class="small muted" style="margin-top:10px">Fields not present in the CV are shown as “Not found in CV”. Nothing is guessed.</div></div>
  <div class="card"><div class="ch"><h3>Evidence vs ${esc(v.title)}</h3></div><div class="list" style="margin-top:8px">${rows.map(r=>`<div class="li" style="align-items:flex-start;padding:10px 16px"><div style="flex:1"><b>${esc(r.req)}</b> <span class="small muted">${r.type}</span><div class="small muted">${esc(r.lines[0])}</div></div>${evB(r.status)}</div>`).join('')}</div>
  <div class="pad small muted" style="border-top:1px solid var(--line)">${ic('shield','s')} Recruiter review recommended. No score or decision is produced.</div></div></div>`,
  `${btn('mclose','Cancel')}${U.cand?btn('upapply','Attach CV & fill empty fields',{cls:'p'}):btn('upcreate',`Add to ${esc(v.title)} pipeline`,{cls:'p',icon:'plus'})}`,true)}}
function toCand(x,id){return{id,first:(x.name||'Unknown').split(' ')[0],last:(x.name||'').split(' ').slice(1).join(' '),name:x.name||'Name not found',title:x.role||'Current role not found',loc:x.loc,country:'Belgium',years:x.years,langs:x.langs,skills:x.skills,summary:x.summary,history:x.history,edu:x.edu,certs:x.certs,avail:x.avail,salary:x.salary,email:x.email,phone:x.phone,linkedin:x.linkedin,source:'CV upload',createdAt:Date.now()}}
async function runExtraction(getText,fname){U.fname=fname;U.step='scan';renderUpload();const steps=[...document.querySelectorAll('#scan .st')];
 const done=i=>{const s=steps[i];if(s){s.classList.add('done');s.querySelector('.spin').outerHTML=ic('ok','s')}};const wait=ms=>new Promise(r=>setTimeout(r,ms));
 try{const txt=await getText();U.text=txt;done(0);await wait(450);if(!txt||txt.trim().length<40)throw new Error('No readable text found in this file.');
  U.data=parseCV(txt);U.data.file=fname;U.data.at=Date.now();for(let i=1;i<5;i++){await wait(420);done(i)}await wait(300);if(!U)return;U.step='review';renderUpload()}
 catch(e){if(!U)return;U.step='err';U.err=e.message||String(e);renderUpload()}}
function createFromUpload(){const x=U.data;const id=nid('c');const c=toCand(x,id);c.extract=x;S.candidates.push(c);
 const aid=nid('a');S.applications.push({id:aid,cand:id,vac:U.vac,stage:'NEW',stageSince:Date.now(),appliedAt:Date.now(),lastContact:Date.now(),status:'active',offer:null});
 S.documents.push({id:nid('d'),cand:id,name:U.fname,size:Math.max(1,Math.round((U.text||'').length/1024*4))+' KB',at:Date.now(),kind:'CV',text:U.text});
 log(`Candidate created — ${c.name}`,{cand:id,app:aid,vac:U.vac,type:'create'});log(`CV uploaded — ${U.fname}`,{cand:id,app:aid,vac:U.vac,type:'doc'});
 log(`New candidate added to ${vac(U.vac).title} — ${c.name}`,{cand:id,app:aid,vac:U.vac,type:'create'});comm(id,aid,'System','Application received','Added by recruiter via CV upload.');
 notify('new',`New candidate added to ${vac(U.vac).title}: ${c.name}`,{v:'cand',id});
 const v=U.vac;closeModal();go('cand',{id,app:aid});toast(`${c.name} added to ${vac(v).title}`)}
function applyUpload(){const c=cand(U.cand),x=U.data;const fill=(k,vv)=>{if((c[k]==null||c[k]===''||(Array.isArray(c[k])&&!c[k].length))&&vv&&(!Array.isArray(vv)||vv.length))c[k]=vv};
 fill('salary',x.salary);fill('avail',x.avail);fill('summary',x.summary);fill('certs',x.certs);fill('edu',x.edu);fill('loc',x.loc);c.extract=x;
 S.documents.push({id:nid('d'),cand:c.id,name:U.fname,size:Math.max(1,Math.round((U.text||'').length/1024*4))+' KB',at:Date.now(),kind:'CV',text:U.text});
 log(`CV uploaded — ${U.fname}`,{cand:c.id,app:primaryApp(c.id)?.id,vac:primaryApp(c.id)?.vac,type:'doc'});closeModal();render();toast('CV attached. Only empty fields were filled.')}

/* ================= KANBAN ================= */
function bindKanban(){document.querySelectorAll('.kc').forEach(k=>{k.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',k.dataset.app);e.dataTransfer.effectAllowed='move';k.classList.add('drag')});k.addEventListener('dragend',()=>k.classList.remove('drag'))});
 document.querySelectorAll('.kcol').forEach(col=>{col.addEventListener('dragover',e=>{e.preventDefault();col.classList.add('over')});col.addEventListener('dragleave',e=>{if(!col.contains(e.relatedTarget))col.classList.remove('over')});
  col.addEventListener('drop',e=>{e.preventDefault();col.classList.remove('over');const id=e.dataTransfer.getData('text/plain');if(id&&app(id)&&app(id).stage!==col.dataset.stage){moveStage(id,col.dataset.stage);render()}})})}

/* ================= SEARCH ================= */
function closeSearch(){const r=$('#sres');r&&r.classList.remove('on')}
function showSearch(q){const r=searchAll(q),el=$('#sres');if(!q.trim()){el.classList.remove('on');return}
 el.innerHTML=`${r.v.length?`<h5>VACANCIES</h5>${r.v.slice(0,4).map(v=>`<button data-a="vac" data-p="${v.id}">${ic('brief','s')}<span style="flex:1"><b>${esc(v.title)}</b> <span class="small muted">${esc(v.dept)} · ${esc(v.loc)}</span></span></button>`).join('')}`:''}
 ${r.c.length?`<h5>CANDIDATES</h5>${r.c.slice(0,7).map(c=>`<button data-a="cand" data-p="${c.id}">${av(c.name,'sm')}<span style="flex:1"><b>${esc(c.name)}</b> <span class="small muted">${esc(c.title)} · ${esc(c.loc)}</span></span></button>`).join('')}`:''}
 ${!r.v.length&&!r.c.length?'<div class="empty small">No matches</div>':`<button data-a="sall" data-p="${esc(q)}"><span class="small" style="color:var(--pri)">See all ${r.c.length+r.v.length} results ${ic('right','s')}</span></button>`}
 <button data-a="ask" data-p="${esc(q)}">${ic('spark','s')}<span class="small">Ask Claudruit: “${esc(q)}”</span></button>`;el.classList.add('on')}

/* ================= ACTIONS ================= */
const ACT={
 nav:p=>go(p),kpi:p=>p==='offers'?(UI.cf={q:'',vac:'',stage:'',loc:'',flag:'offers'},go('candidates')):go(p),
 vac:p=>go('vac',{id:p,tab:'overview'}),vacp:p=>go('vac',{id:p,tab:'pipeline'}),vacc:p=>{UI.vcf='musts';go('vac',{id:p,tab:'candidates'})},
 cand:(p,q)=>{closeModal();go('cand',{id:p,app:q||null,tab:'overview'})},
 vtab:p=>{RT.tab=p;render()},ctab:p=>{RT.tab=p;render()},vcf:p=>{UI.vcf=p;render()},
 vacf:p=>{UI.vacFilter=p;render()},vacv:p=>{UI.vacView=p;render()},ivtab:p=>{UI.ivTab=p;render()},ttab:p=>{UI.taskTab=p;render()},
 flt:p=>{UI.cf={q:'',vac:'',stage:'',loc:'',flag:p};go('candidates')},cfclear:()=>{UI.cf={q:'',vac:'',stage:'',loc:'',flag:''};render()},
 newvac:()=>{UI.draft=blankDraft();go('newvac')},
 reqadd:p=>{const el=$('#rq_'+p);const t=el.value.trim();if(!t)return;UI.draft[p].push(t);render();$('#rq_'+p)?.focus()},
 reqdel:(p,q)=>{UI.draft[p].splice(+q,1);render()},
 gen:p=>{const d=UI.draft;if(!d.title.trim())return toast('Add a job title first');if(p==='jd'){d.desc=genJD(d);d.ai.jd=1}if(p==='screen')d.ai.screen=genScreening(d);if(p==='iq')d.ai.iq=genInterview(d);if(p==='score')d.ai.score=genScorecard(d);render();toast('AI draft ready — review before publishing')},
 savevac:()=>{const d=UI.draft;if(!d.title.trim())return toast('Job title is required');if(!d.must.length)return toast('Add at least one must-have requirement');
  const id=nid('v');S.vacancies.push({id,title:d.title.trim(),dept:d.dept||'—',hm:d.hm,rec:ME,loc:d.loc||'—',type:d.type,model:d.model,salary:d.salary,openedAt:Date.now(),status:'Active',must:[...d.must],nice:[...d.nice],desc:d.desc,ai:{screen:d.ai.screen,iq:d.ai.iq,score:d.ai.score}});
  log(`Vacancy created — ${d.title}`,{vac:id,type:'create'});UI.draft=null;go('vac',{id,tab:'overview'});toast('Vacancy published')},
 vgen:(p,q)=>{const v=vac(p);const d={...v};if(q==='screen')v.ai.screen=genScreening(d);if(q==='iq')v.ai.iq=genInterview(d);if(q==='score')v.ai.score=genScorecard(d);render();toast('AI draft ready')},
 askvac:p=>ask(`Summarize the ${vac(p).title} recruitment process.`),
 upload:(p,q)=>mUpload(p,q),upsample:()=>runExtraction(async()=>SAMPLE_CV,'CV_Lotte_Verbruggen.pdf'),upagain:()=>{U.step='drop';renderUpload()},upcreate:createFromUpload,upapply:applyUpload,
 addcand:p=>modal('Add candidate',`<div class="grid g2"><button class="card pad" style="cursor:pointer;text-align:left" data-a="upload" data-p="${p||''}">${ic('upload')}<h3 style="margin-top:8px">Upload CV</h3><p class="small muted">AI extracts the profile. You review before saving.</p></button><button class="card pad" style="cursor:pointer;text-align:left" data-a="manual" data-p="${p||''}">${ic('plus')}<h3 style="margin-top:8px">Enter manually</h3><p class="small muted">Name, contact details and vacancy.</p></button></div>`),
 manual:p=>modal('Add candidate manually',`<div class="form"><div class="field"><label for="mn_f">First name *</label><input class="in" id="mn_f"></div><div class="field"><label for="mn_l">Last name *</label><input class="in" id="mn_l"></div><div class="field"><label for="mn_t">Current role</label><input class="in" id="mn_t"></div><div class="field"><label for="mn_c">Location</label><input class="in" id="mn_c" list="cities"><datalist id="cities">${CITY.slice(0,10).map(c=>`<option>${c}</option>`).join('')}</datalist></div><div class="field"><label for="mn_e">Email</label><input class="in" id="mn_e" type="email"></div><div class="field"><label for="mn_v">Vacancy</label><select class="in" id="mn_v">${S.vacancies.map(v=>`<option value="${v.id}" ${v.id===(p||'v1')?'selected':''}>${esc(v.title)}</option>`).join('')}</select></div></div>`,`${btn('mclose','Cancel')}${btn('mnok','Add candidate',{cls:'p'})}`),
 mnok:()=>{const f=val('mn_f').trim(),l=val('mn_l').trim();if(!f||!l)return toast('First and last name are required');const id=nid('c');const vv=val('mn_v');
  S.candidates.push({id,first:f,last:l,name:f+' '+l,title:val('mn_t')||null,loc:val('mn_c')||null,country:'Belgium',years:null,langs:[],skills:[],summary:null,history:[],edu:[],certs:[],avail:null,salary:null,email:val('mn_e')||null,phone:null,linkedin:null,source:'Manual',createdAt:Date.now()});
  const aid=nid('a');S.applications.push({id:aid,cand:id,vac:vv,stage:'NEW',stageSince:Date.now(),appliedAt:Date.now(),lastContact:Date.now(),status:'active',offer:null});log(`Candidate created — ${f} ${l}`,{cand:id,app:aid,vac:vv,type:'create'});closeModal();go('cand',{id,app:aid});toast('Candidate added — upload a CV to extract details')},
 move:p=>mMove(p),mvok:p=>{moveStage(p,val('mv_s'),val('mv_n').trim());closeModal();render()},undo:undoMove,
 decide:p=>mMove(p),
 note:(p,q)=>mNote(p,q),ntok:(p,q)=>{addNote(p,q,val('nt_t'));closeModal();render()},savenote:(p,q)=>{addNote(p,q,val('qnote'));render()},
 sched:p=>mSched(p||null),scok:doSched,screen:p=>mSched(p,'Recruiter Screening'),
 fbform:p=>mFeedback(p),fbok:doFeedback,viewfb:p=>mViewFb(p),
 fbfill:()=>{const v={recruitment:'Strong evidence',stakeholder:'Strong evidence',technology:'Strong evidence',consulting:'Limited evidence',communication:'Strong evidence',ai:'Limited evidence'};
  Object.entries(v).forEach(([k,x])=>{const r=document.querySelector(`input[name=fb_${k}][value="${x}"]`);if(r)r.checked=true});
  $('#fb_n').value='Very clear examples of partnering with 12 hiring managers and the Workday Recruiting migration. Has used ChatGPT informally for job ads but no structured AI project yet. Consulting approach to validate in the final round: how she would advise HR teams on AI adoption. Salary expectation shared: €62,000; available in 1 month.';$('#fb_sal').value='€62,000 gross/year';$('#fb_av').value='1 month'},
 reqfb:()=>mReqFb(),rfok:()=>{fbMissing().forEach(i=>{i.reminded=Date.now();i.ivs.forEach(u=>log(`Feedback requested from ${uname(u)} — ${cand(app(i.app).cand).name}`,{cand:app(i.app).cand,app:i.app,vac:app(i.app).vac,type:'comm'}))});closeModal();render();toast('Reminders sent to interviewers')},
 msg:(p,q)=>mMsg(p,q||null),msok:(p,q)=>{const s=val('ms_s'),b=val('ms_b');comm(p,q||null,'Email',s,b);if(!q)appsOfCand(p).forEach(a=>{if(a.status==='active')a.lastContact=Date.now()});log(`Email sent to ${cand(p).name} — ${s}`,{cand:p,app:q||null,vac:q?app(q).vac:null,type:'comm'});closeModal();render();toast('Email logged as sent (simulated)')},
 reject:p=>mReject(p),rjok:p=>{const r=val('rj_r');if(!r)return toast('Select a reason');const a=app(p),c=cand(a.cand);a.status='rejected';a.rejectReason=r;
  log(`${c.name} rejected — ${r}`,{cand:c.id,app:p,vac:a.vac,type:'reject'});if(val('rj_n').trim())S.notes.push({id:nid('n'),cand:c.id,app:p,at:Date.now(),by:ME,text:'Rejection note: '+val('rj_n').trim()});
  if($('#rj_m').checked)comm(c.id,p,'Email','Update on your application',`Hi ${c.first}, thank you for your time and interest in ${vac(a.vac).title}. We have decided not to proceed with your application.`);closeModal();render();toast(`${c.name} rejected`)},
 newtask:()=>mTask(),tkok:()=>{const t=val('tk_t').trim();if(!t)return toast('Describe the task');const [y,m,d]=val('tk_d').split('-').map(Number);
  S.tasks.push({id:nid('t'),title:t,cand:val('tk_c')||null,vac:val('tk_v')||null,due:new Date(y,m-1,d,17).getTime(),prio:val('tk_p'),status:'open',src:'manual',created:Date.now()});log(`Task created — ${t}`,{cand:val('tk_c')||null,vac:val('tk_v')||null,type:'task'});closeModal();render();toast('Task created')},
 aitasks:()=>{UI.aiTasks=aiTaskSuggestions();render()},aitasksx:()=>{UI.aiTasks=null;render()},
 aitaskadd:p=>{const s=UI.aiTasks[+p];S.tasks.push({id:nid('t'),title:s.title,cand:s.cand,vac:s.vac,due:today(17),prio:s.prio,status:'open',src:'ai',created:Date.now()});UI.aiTasks.splice(+p,1);render();toast('Task added')},
 mktasks:p=>{let n=0;activeApps().filter(a=>a.stage!=='OFFER'&&wdSince(a)>+p).forEach(a=>{const t=`Follow up with ${cand(a.cand).name}`;if(!S.tasks.some(x=>x.title===t&&x.status==='open')){S.tasks.push({id:nid('t'),title:t,cand:a.cand,vac:a.vac,due:today(17),prio:'Medium',status:'open',src:'ai',created:Date.now()});n++}});render();toast(`${n} follow-up task${n===1?'':'s'} created`)},
 doctext:p=>{const d=byId(S.documents,p);modal(esc(d.name),`<div class="gen" style="max-height:60vh;overflow:auto">${esc(d.text)}</div>`,btn('mclose','Close'),true)},
 nba:(p,q)=>{const a=app(q),c=cand(a.cand);({prep:()=>ask(`Prepare my interview with ${c.name}.`),note:()=>mNote(c.id,q),move:()=>mMove(q),sched:()=>mSched(q),screen:()=>mSched(q,'Recruiter Screening'),msg:()=>mMsg(c.id,q),reqfb:()=>mReqFb()})[p]?.()},
 prepc:p=>ask(`Prepare my interview with ${cand(p).name}.`),
 prepnote:(p,q)=>{const last=[...S.chat].reverse().find(m=>m.r==='a');const tmp=document.createElement('div');tmp.innerHTML=last.h;tmp.querySelectorAll('.cpact,.srcs,.basis,.guard,.badge,.src').forEach(x=>x.remove());
  S.notes.push({id:nid('n'),cand:p,app:q,at:Date.now(),by:ME,text:'Interview preparation (Claudruit draft, reviewed by recruiter):\n'+[...tmp.querySelectorAll('p,li')].map(x=>(x.tagName==='LI'?'• ':'')+x.textContent.replace(/\s+/g,' ').trim()).join('\n')});log(`Note added — interview preparation for ${cand(p).name}`,{cand:p,app:q,vac:app(q).vac,type:'note'});render();toast('Saved to notes')},
 ask:p=>{closeSearch();ask(p)},ivai:p=>{UI.ctxIv=p;openCopilot()},ivgo:p=>{UI.ivTab=p||'upcoming';go('interviews')},cfq:p=>{UI.cf={q:p,vac:'',stage:'',loc:'',flag:''};go('candidates')},cpopen:()=>openCopilot(),cpclose:closeCopilot,cpclear:()=>{S.chat=[];renderChat()},
 nopen:p=>{const n=byId(S.notifications,p);n.read=true;const k=n.link;if(k.v==='cand')go('cand',{id:k.id});else if(k.f){UI.cf={q:'',vac:'',stage:'',loc:'',flag:k.f};go('candidates')}else{if(k.tab)UI.ivTab=k.tab;go(k.v)}},
 nread:()=>{S.notifications.forEach(n=>n.read=true);render()},
 sall:p=>go('search',{q:p}),mclose:closeModal,login:()=>{$('#login').remove();try{sessionStorage.setItem('rf_in','1')}catch(e){}}};
const INP={
 draft:(v,el)=>{UI.draft[el.dataset.f]=v},cf:(v,el)=>{UI.cf[el.dataset.f]=v;const pos=el.selectionStart;render();if(el.dataset.f==='q'){const n=$('[data-in=cf][data-f=q]');n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}}},
 capp:v=>{RT.app=v;render()},tdone:(v,el)=>{const t=byId(S.tasks,el.dataset.f);t.status=el.checked?'done':'open';if(el.checked)log(`Task completed — ${t.title}`,{cand:t.cand,vac:t.vac,type:'task'});render()},
 upv:v=>{U.vac=v},mtpl:(v,el)=>{const [cid,aid]=el.dataset.f.split('|');const [s,b]=fillMsg(v,cid,aid||null);$('#ms_s').value=s;$('#ms_b').value=b}};

/* ================= EVENTS ================= */
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(el){if(el.tagName==='A'||el.tagName==='BUTTON')e.preventDefault();const f=ACT[el.dataset.a];if(f){e.stopPropagation();f(el.dataset.p,el.dataset.q,el)}return}
 if(e.target.id==='ov')closeModal();if(!e.target.closest('.search'))closeSearch()});
document.addEventListener('change',e=>{const el=e.target;if(el.dataset.in&&el.tagName!=='INPUT'||el.type==='checkbox'&&el.dataset.in){INP[el.dataset.in]?.(el.value,el)}
 if(el.id==='up_f'&&el.files[0]){const f=el.files[0];runExtraction(()=>fileText(f),f.name)}});
document.addEventListener('input',e=>{const el=e.target;if(el.dataset.in&&(el.tagName==='TEXTAREA'||el.tagName==='INPUT'&&el.type!=='checkbox')){if(el.dataset.in==='cf'){clearTimeout(el._t);const v=el.value;el._t=setTimeout(()=>INP.cf(v,el),250)}else INP[el.dataset.in]?.(el.value,el)}
 if(el.id==='gs')showSearch(el.value)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('#ov').classList.contains('on'))closeModal();else if(UI.copilot)closeCopilot();closeSearch()}
 if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();$('#gs').focus()}
 if(e.key==='Enter'&&e.target.dataset.enter){e.preventDefault();ACT[e.target.dataset.enter](e.target.dataset.p)}
 if(e.key==='Enter'&&e.target.id==='gs'&&e.target.value.trim()){go('search',{q:e.target.value.trim()})}
 if(e.key==='Enter'&&e.target.classList.contains('kc')){e.target.click()}});
document.addEventListener('submit',e=>{const f=e.target;if(f.dataset.form==='ask'){e.preventDefault();const i=f.querySelector('input');ask(i.value);i.value=''}});
document.addEventListener('dragover',e=>{const d=e.target.closest&&e.target.closest('#drop');if(d){e.preventDefault();d.classList.add('over')}});
document.addEventListener('drop',e=>{const d=e.target.closest&&e.target.closest('#drop');if(d){e.preventDefault();const f=e.dataTransfer.files[0];if(f)runExtraction(()=>fileText(f),f.name)}});

/* ================= INIT ================= */
try{if(sessionStorage.getItem('rf_in'))$('#login')?.remove()}catch(e){}
render();
window.__rf={go,ask,closeCopilot,mSched,mFeedback,S};
