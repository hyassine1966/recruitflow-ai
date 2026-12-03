/* ================= TIME HELPERS ================= */
const NOW=new Date();NOW.setSeconds(0,0);
const DAY=864e5;
const at=(off,h=9,m=0)=>{const d=new Date(NOW);d.setDate(d.getDate()+off);d.setHours(h,m,0,0);return d.getTime()};
const wdBack=(n,h=10,m=0)=>{const d=new Date(NOW);let k=n;while(k>0){d.setDate(d.getDate()-1);if(d.getDay()%6)k--}d.setHours(h,m,0,0);return d.getTime()};
const wdFwd=(n,h=10,m=0)=>{const d=new Date(NOW);let k=n;while(k>0){d.setDate(d.getDate()+1);if(d.getDay()%6)k--}d.setHours(h,m,0,0);return d.getTime()};
const today=(h,m=0)=>at(0,h,m);
const past=ts=>Math.min(ts,NOW.getTime()-20*60e3);
function wdBetween(a,b){if(b<=a)return 0;const d=new Date(a);d.setHours(12);const e=new Date(b);e.setHours(12);let n=0;while(d<e){d.setDate(d.getDate()+1);if(d.getDay()%6&&d<=e)n++}return n}
function sameDay(a,b){const x=new Date(a),y=new Date(b);return x.toDateString()===y.toDateString()}
function weekBounds(){const d=new Date(NOW);const dow=(d.getDay()+6)%7;d.setDate(d.getDate()-dow);d.setHours(0,0,0,0);return[d.getTime(),d.getTime()+7*DAY]}

/* ================= RNG ================= */
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const R0=rng(20261201);
const pick=a=>a[Math.floor(R0()*a.length)];
const pickN=(a,n)=>{const c=[...a],o=[];while(o.length<n&&c.length)o.push(c.splice(Math.floor(R0()*c.length),1)[0]);return o};
const rint=(a,b)=>a+Math.floor(R0()*(b-a+1));

/* ================= STATIC REFERENCE ================= */
const STAGES=['NEW','SCREENING','INTERVIEW','FINAL','OFFER','HIRED'];
const STAGE_L={NEW:'New',SCREENING:'Screening',INTERVIEW:'Interview',FINAL:'Final interview',OFFER:'Offer',HIRED:'Hired'};
const ITYPES=['Recruiter Screening','Hiring Manager Interview','Technical Interview','Final Interview'];
const LEVELS=['Strong evidence','Evidence','Limited evidence','Not assessed'];
const ME='u1';

const S={users:[],vacancies:[],candidates:[],applications:[],interviews:[],feedback:[],notes:[],tasks:[],activities:[],communications:[],documents:[],notifications:[],chat:[],seq:1000};
const nid=p=>p+(++S.seq);

S.users=[
{id:'u1',name:'Hamza Yassine',role:'Recruiter',email:'hamza.yassine@claudruit.demo'},
{id:'u2',name:'Sarah De Smet',role:'Hiring Manager · Digital HR'},
{id:'u3',name:'Pieter Wouters',role:'Head of Talent Acquisition'},
{id:'u4',name:'Katrien Maes',role:'HR Director'},
{id:'u5',name:'Bart Claessens',role:'Finance & Analytics Manager'},
{id:'u6',name:'Ann Goossens',role:'HR Operations Manager'},
{id:'u7',name:'Nele Hermans',role:'Marketing Director'},
{id:'u8',name:'Lien Dubois',role:'Recruiter'},
{id:'u9',name:'Joris Van Damme',role:'HR Technology Lead'}];

/* ================= VACANCIES ================= */
function V(id,title,dept,hm,rec,loc,type,model,salary,daysOpen,must,nice,desc){
  return{id,title,dept,hm,rec,loc,type,model,salary,openedAt:at(-daysOpen,9),status:'Active',must,nice,desc,ai:{}}}
S.vacancies=[
V('v1','AI Consultant HR','Digital HR','u2','u1','Antwerp','Full-time','Hybrid','€55,000 – €68,000',21,
 ['3+ years HR or recruitment experience','Experience working with HR technology','Strong stakeholder management','Dutch and English'],
 ['AI experience','Consulting experience','Workday or similar HRIS experience','HR transformation experience'],
 'As AI Consultant HR you help our HR and Talent teams adopt AI responsibly: you map HR processes, identify where AI can remove administrative work, and guide pilots from idea to adoption — always with human oversight.'),
V('v2','Senior Recruiter','Talent Acquisition','u3','u1','Brussels','Full-time','Hybrid','€50,000 – €60,000',34,
 ['5+ years recruitment experience','Experience with ATS platforms','Dutch and English','Stakeholder management'],
 ['Agency recruitment experience','Employer branding experience','Workday experience'],'Own end-to-end hiring for commercial and corporate roles.'),
V('v3','HR Business Partner','HR','u4','u8','Ghent','Full-time','Hybrid','€58,000 – €70,000',27,
 ['5+ years HR experience','Employee relations experience','Dutch and French'],['Workday experience','Change management experience'],'Partner with site leadership on people topics.'),
V('v4','Data Analyst','Finance & Analytics','u5','u8','Leuven','Full-time','Hybrid','€45,000 – €56,000',18,
 ['3+ years data analysis experience','SQL','Power BI or Tableau'],['Python','HR data experience'],'Turn operational data into decisions.'),
V('v5','Talent Acquisition Specialist','Talent Acquisition','u3','u1','Mechelen','Full-time','On-site','€40,000 – €48,000',12,
 ['2+ years recruitment experience','Sourcing via LinkedIn Recruiter','Dutch and English'],['Tech recruitment experience','Employer branding experience'],'Source and hire for engineering and operations.'),
V('v6','HRIS Consultant','Digital HR','u2','u1','Antwerp','Full-time','Hybrid','€52,000 – €64,000',40,
 ['3+ years HRIS experience','Workday or SuccessFactors','English'],['Consulting experience','Integration experience'],'Configure and improve our HR systems landscape.'),
V('v7','People Analytics Lead','Digital HR','u2','u8','Brussels','Full-time','Hybrid','€65,000 – €78,000',9,
 ['5+ years analytics experience','Power BI','Stakeholder management'],['Python','Workday reporting'],'Build the people analytics function.'),
V('v8','Payroll Specialist','HR Operations','u6','u8','Mechelen','Full-time','On-site','€42,000 – €50,000',30,
 ['3+ years payroll experience','Belgian social legislation','Dutch and French'],['SAP payroll'],'Run accurate payroll for 1,200 employees.'),
V('v9','Learning & Development Specialist','HR','u4','u8','Ghent','Full-time','Hybrid','€44,000 – €54,000',15,
 ['3+ years L&D experience','Training design','Dutch and English'],['LMS administration','Coaching certification'],'Design learning journeys for all levels.'),
V('v10','Employer Branding Manager','Marketing','u7','u1','Antwerp','Full-time','Hybrid','€55,000 – €66,000',23,
 ['5+ years employer branding or marketing experience','Content strategy','Dutch and English'],['Recruitment marketing','Video production'],'Lead our employer brand across channels.'),
V('v11','HR Operations Coordinator','HR Operations','u6','u8','Leuven','Part-time','On-site','€36,000 – €42,000 (FTE)',6,
 ['2+ years HR administration experience','Dutch and French'],['HRIS experience'],'Keep HR administration running smoothly.'),
V('v12','Workday Functional Analyst','Digital HR','u2','u1','Brussels','Contract','Remote','€500 – €650 / day',45,
 ['3+ years Workday experience','Business process configuration','English'],['Workday certification','Recruiting module experience'],'Configure Workday HCM business processes.')];
S.vacancies[11].status='On hold';

/* ================= CANDIDATES ================= */
let PH=0;
function C(id,first,last,title,loc,years,langs,skills,summary,history,edu,certs,avail,salary,extra={}){
  PH++;const slug=(first+'.'+last).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z.]/g,'');
  return Object.assign({id,first,last,name:first+' '+last,title,loc,country:'Belgium',years,langs,skills,summary,
   history:history.map(h=>({role:h[0],org:h[1],city:h[2],from:h[3],to:h[4],desc:h[5]||''})),edu,certs,avail,salary,
   email:slug+'@example.com',phone:'+32 4'+(70+PH%29)+' '+String(10+PH*7%89).padStart(2,'0')+' '+String(20+PH*13%79).padStart(2,'0')+' '+String(30+PH*3%69).padStart(2,'0'),
   linkedin:'linkedin.com/in/'+slug.replace('.','-'),source:'Career site',createdAt:at(-30)},extra)}
const Y=NOW.getFullYear();
const core=[
C('c1','Emma','Janssens','Senior Recruiter','Antwerp',8,['Dutch','English'],
 ['Recruitment','Talent Acquisition','Sourcing','Workday','LinkedIn Recruiter','Stakeholder Management','Employer Branding'],
 '8 years of recruitment experience across corporate and agency recruitment. Strong experience in stakeholder management, sourcing and ATS platforms.',
 [['Senior Recruiter','Scheldt Insurance','Antwerp',Y-5,null,'Owns end-to-end recruitment for IT and finance roles. Primary stakeholder contact for 12 hiring managers. Co-led the migration of the recruitment process to Workday Recruiting.'],
  ['Recruiter','Talentbrug Agency','Antwerp',Y-7,Y-5,'Agency recruitment for corporate clients in logistics and finance. Sourcing via LinkedIn Recruiter; 40+ placements per year.'],
  ['Talent Acquisition Officer','Lys Retail Group','Ghent',Y-8,Y-7,'Volume recruitment for retail stores; coordinated assessment days.']],
 ['Master in Human Resources Management — University of Antwerp'],['Workday Recruiting Fundamentals'],'1 month',null,{source:'LinkedIn',createdAt:at(-11,9,12)}),
C('c2','Lucas','Peeters','HR Technology Consultant','Brussels',6,['Dutch','French','English'],
 ['HRIS','SAP SuccessFactors','Workday','Change Management','Stakeholder Management','Process Design','Generative AI'],
 'HR technology consultant who implements HR systems and leads change for HR teams.',
 [['HR Technology Consultant','Dijle Advisory','Brussels',Y-3,null,'Consulting projects implementing SuccessFactors and Workday for HR teams. Led a generative AI chatbot pilot for an HR helpdesk. Facilitates stakeholder workshops with HR leadership.'],
  ['HR Systems Analyst','Zenne Bank','Brussels',Y-6,Y-3,'Recruitment and onboarding processes in SAP SuccessFactors; HR transformation programme member.']],
 ['Master in Business Engineering — KU Leuven'],['SAP SuccessFactors Recruiting Certified'],'3 months','€64,000 gross/year',{source:'Referral',createdAt:at(-26)}),
C('c3','Mohammed','El Amrani','Talent Acquisition Specialist','Mechelen',5,['Dutch','English','French'],
 ['Recruitment','Sourcing','Greenhouse','LinkedIn Recruiter','Employer Branding','Stakeholder Management'],
 'Talent acquisition specialist focused on tech and operations hiring.',
 [['Talent Acquisition Specialist','Kempen Energy','Mechelen',Y-3,null,'Recruitment for engineering roles using Greenhouse. Weekly intake and update meetings with hiring managers as main stakeholder contact.'],
  ['Junior Recruiter','Nethe Foods','Antwerp',Y-5,Y-3,'Sourcing and screening for production roles.']],
 ['Bachelor in Business Management — Thomas More'],[],'Immediately',null,{source:'Career site',createdAt:at(-17)}),
C('c4','Julie','Vermeulen','HR Business Partner','Ghent',7,['Dutch','English','French'],
 ['HR Business Partnering','Recruitment','Workday','Employee Relations','Stakeholder Management','Coaching'],
 'HR business partner with a recruitment background.',
 [['HR Business Partner','Demer Health','Ghent',Y-2,null,'HR business partner for 400 employees. Key user for Workday HRIS. Stakeholder management with site leadership on workforce planning.'],
  ['Recruiter','Kempen Energy','Hasselt',Y-6,Y-2,'End-to-end recruitment for corporate roles.'],
  ['Junior Recruiter','Zenne Bank','Brussels',Y-7,Y-6,'Screening and interview coordination.']],
 ['Master in Psychology — Ghent University'],[],'2 months','€60,000 gross/year',{source:'LinkedIn',createdAt:at(-20)}),
C('c5','Thomas','Jacobs','Workday Consultant','Antwerp',4,['Dutch','English'],
 ['Workday','Workday Recruiting','Recruitment','Business Process Configuration','Stakeholder Management','Data Migration'],
 'Workday consultant specialised in the Recruiting module.',
 [['Workday Recruiting Consultant','Leie Advisory','Antwerp',Y-3,null,'3 years Workday Recruiting implementation experience for mid-size clients. Runs configuration workshops with client stakeholders.'],
  ['Recruitment Coordinator','Brabo Logistics','Antwerp',Y-4,Y-3,'Coordinated recruitment for warehouse and office roles.']],
 ['Master in Information Management — University of Antwerp'],['Workday Pro: Recruiting'],'1 month','€58,000 gross/year',{source:'Career site',createdAt:at(-15)}),
C('c6','Sofie','Claes','People Analytics Specialist','Leuven',5,['Dutch','English'],
 ['People Analytics','Power BI','Workday','Stakeholder Management','HR Reporting','Python'],
 'People analytics specialist who builds HR dashboards for leadership.',
 [['People Analytics Specialist','Dijle Pharma','Leuven',Y-3,null,'HR reporting and workforce dashboards built on Workday data. Presents insights to HR leadership and business stakeholders.'],
  ['HR Officer','Meuse Engineering','Leuven',Y-5,Y-3,'HR administration and recruitment support.']],
 ['Master in Economics — KU Leuven'],[],'1 month',null,{source:'Career site',createdAt:at(-1,8,40)}),
C('c7','Arne','Willems','HR Consultant','Ghent',6,['Dutch','English','French'],
 ['HR Consulting','SAP SuccessFactors','Stakeholder Management','Process Design','Recruitment'],
 'HR consultant advising mid-size companies on recruitment and HR processes.',
 [['HR Consultant','Leie Advisory','Ghent',Y-4,null,'Advises clients on recruitment process design and SuccessFactors configuration. Manages client stakeholders up to C-level.'],
  ['Recruiter','Lys Retail Group','Ghent',Y-6,Y-4,'Recruitment for head-office roles.']],
 ['Master in Human Resources Management — Ghent University'],[],'2 months',null,{source:'LinkedIn',createdAt:at(-2,15,5)}),
C('c8','Hanne','Mertens','Recruitment Coordinator','Antwerp',2,['Dutch','English'],
 ['Interview Scheduling','Recruitment','Teamtailor'],'Recruitment coordinator moving into a broader HR role.',
 [['Recruitment Coordinator','Brabo Logistics','Antwerp',Y-2,null,'Schedules interviews and manages the Teamtailor ATS.']],['Bachelor in Office Management — AP Hogeschool'],[],'1 month',null,{createdAt:at(-3)}),
C('c9','Yasmine','Benali','HR Generalist','Brussels',4,['French','English'],
 ['HR Administration','Personio','Recruitment','Onboarding'],'HR generalist at a scale-up.',
 [['HR Generalist','Zenne Fintech','Brussels',Y-4,null,'Recruitment, onboarding and HR administration in Personio.']],['Master in Labour Sciences — ULB'],[],'Immediately',null,{createdAt:at(-2)}),
C('c10','Wout','Lemmens','Data Scientist','Leuven',5,['Dutch','English'],
 ['Python','Machine Learning','NLP','SQL','Stakeholder Management'],'Data scientist building NLP models.',
 [['Data Scientist','Dijle Pharma','Leuven',Y-5,null,'Builds machine learning and NLP models for document classification.']],['Master in Artificial Intelligence — KU Leuven'],[],'3 months','€62,000 gross/year',{createdAt:at(-12)}),
C('c11','Nora','Haddad','Talent Acquisition Partner','Antwerp',6,['Dutch','English','French'],
 ['Recruitment','SmartRecruiters','Stakeholder Management','Employer Branding','ChatGPT'],'Talent acquisition partner for commercial roles.',
 [['Talent Acquisition Partner','Scheldt Insurance','Antwerp',Y-4,null,'Recruitment for sales roles in SmartRecruiters. Uses ChatGPT to draft job descriptions. Business partner for regional directors.'],
  ['Recruiter','Talentbrug Agency','Antwerp',Y-6,Y-4,'Agency recruitment.']],['Bachelor in HR — Karel de Grote Hogeschool'],[],'1 month',null,{createdAt:at(-14)}),
C('c12','Bram','Coppens','HRIS Analyst','Mechelen',4,['Dutch','English'],
 ['HRIS','Workday','Reporting','Data Migration'],'HRIS analyst supporting HR operations.',
 [['HRIS Analyst','Kempen Energy','Mechelen',Y-4,null,'Workday maintenance, reporting and data migration.']],['Bachelor in Applied Informatics — Thomas More'],[],'1 month',null,{createdAt:at(-16)}),
C('c13','Charlotte','Dubois','Change Manager HR','Brussels',9,['French','Dutch','English'],
 ['Change Management','HR Transformation','Stakeholder Management','Workday','Consulting'],'Change manager leading HR transformation programmes.',
 [['Change Manager HR','Dijle Advisory','Brussels',Y-4,null,'Consulting assignments on HR transformation and Workday rollouts. Stakeholder management across HR and IT.'],
  ['HR Project Lead','Zenne Bank','Brussels',Y-9,Y-4,'HR process redesign and recruitment process improvement.']],['Master in Sociology — UCLouvain'],['Prosci Change Practitioner'],'3 months','€70,000 gross/year',{createdAt:at(-19)}),
C('c14','Jens','Aerts','Recruiter','Leuven',3,['Dutch','English'],
 ['Recruitment','Sourcing','Recruitee'],'Recruiter for IT profiles.',
 [['Recruiter','Meuse Engineering','Leuven',Y-3,null,'IT recruitment using Recruitee.']],['Bachelor in Business Management — UCLL'],[],'1 month',null,{createdAt:at(-4)}),
C('c15','Ines','Verhoeven','Digital HR Specialist','Ghent',5,['Dutch','English'],
 ['HR Technology','Workday','Process Automation','Stakeholder Management','Microsoft Copilot'],'Digital HR specialist automating HR processes.',
 [['Digital HR Specialist','Lys Retail Group','Ghent',Y-3,null,'Automated HR workflows; Microsoft Copilot rollout pilot for HR. Workday key user.'],['HR Officer','Demer Health','Ghent',Y-5,Y-3,'HR administration.']],
 ['Master in HRM — Ghent University'],[],'2 months',null,{createdAt:at(-13)}),
C('c16','Kobe','Smets','HR Officer','Mechelen',1,['Dutch','English'],['HR Administration','Recruitment'],'Junior HR officer.',
 [['HR Officer','Nethe Foods','Mechelen',Y-1,null,'HR administration and recruitment support.']],['Bachelor in HR — Thomas More'],[],'Immediately',null,{createdAt:at(-5)}),
C('c17','Elise','Bogaerts','Senior Talent Sourcer','Antwerp',7,['Dutch','English'],['Sourcing','LinkedIn Recruiter','Bullhorn','Recruitment','Stakeholder Management'],'Senior sourcer for hard-to-fill roles.',
 [['Senior Talent Sourcer','Talentbrug Agency','Antwerp',Y-7,null,'Sourcing in Bullhorn and LinkedIn Recruiter for agency clients.']],['Master in Communication — University of Antwerp'],[],'1 month',null,{createdAt:at(-18)}),
C('c18','Maxime','Lambert','HR Transformation Lead','Brussels',10,['French','Dutch','English'],['HR Transformation','Workday','Stakeholder Management','Consulting','Generative AI','Recruitment'],'Leads HR transformation programmes.',
 [['HR Transformation Lead','Zenne Bank','Brussels',Y-4,null,'Leads HR transformation including Workday rollout and generative AI use cases for HR.'],['Senior HR Consultant','Dijle Advisory','Brussels',Y-10,Y-4,'Consulting on recruitment and HR operating models.']],
 ['Master in Management — Solvay'],[],'3 months','€78,000 gross/year',{createdAt:at(-24)}),
C('c20','Sarah','Peeters','Recruiter','Antwerp',5,['Dutch','English'],['Recruitment','Sourcing','Bullhorn','Volume Recruitment','Interviewing'],
 'Recruiter in logistics with five years of experience.',
 [['Recruiter','Brabo Logistics','Antwerp',Y-5,null,'Recruitment for drivers, warehouse employees and management profiles. Manages around 20 open vacancies.']],
 ['Bachelor in Business Management — Karel de Grote Hogeschool'],[],null,null,{source:'Talent pool',createdAt:at(-200)}),
C('c19','Ahmed','El Amrani','Senior Recruiter','Brussels',9,['Dutch','French','English'],['Recruitment','Workday','Stakeholder Management','Agency Recruitment'],'Senior recruiter with agency and in-house experience.',
 [['Senior Recruiter','Zenne Bank','Brussels',Y-4,null,'In-house recruitment in Workday.'],['Recruitment Consultant','Talentbrug Agency','Brussels',Y-9,Y-4,'Agency recruitment.']],['Master in Psychology — VUB'],[],'2 months','€61,000 gross/year',{createdAt:at(-31)})
];
S.candidates=core;

/* ================= APPLICATIONS (core) ================= */
function A(id,cand,vac,stage,stageDays,appliedDays,lastWd,extra={}){
  return Object.assign({id,cand,vac,stage,stageSince:at(-stageDays,10),appliedAt:at(-appliedDays,9),lastContact:past(wdBack(lastWd,11)),status:'active',offer:null,rejectReason:null},extra)}
S.applications=[
A('a1','c1','v1','INTERVIEW',6,11,2),A('a2','c2','v1','FINAL',4,26,1),A('a3','c3','v1','SCREENING',9,17,7),
A('a4','c4','v1','INTERVIEW',5,20,1),A('a5','c5','v1','INTERVIEW',3,15,2),A('a6','c6','v1','NEW',1,1,0),
A('a7','c7','v1','NEW',2,2,1),A('a8','c8','v1','NEW',3,3,2),A('a9','c9','v1','NEW',2,2,1),
A('a10','c10','v1','SCREENING',5,12,3),A('a11','c11','v1','SCREENING',4,14,0),A('a12','c12','v1','SCREENING',8,16,6),
A('a13','c13','v1','INTERVIEW',6,19,1),A('a14','c14','v1','NEW',4,4,3),A('a15','c15','v1','SCREENING',3,13,2),
A('a16','c16','v1','NEW',5,5,4),A('a17','c17','v1','SCREENING',6,18,4),A('a18','c18','v1','FINAL',3,24,1),
A('a19','c19','v2','OFFER',2,31,1,{offer:{status:'Pending approval',salary:'€61,000',created:at(-2,16)}}),
A('a20','c2','v6','SCREENING',8,10,4),A('a21','c20','v2','NEW',5,5,2)];

/* ================= GENERATED CANDIDATES ================= */
const FN=['Lotte','Pieter','Jens','Lien','Ruben','Fien','Louise','Karim','Ines','Sander','Robbe','Jana','Stijn','Tine','Dries','Femke','Amira','Youssef','Bilal','Sarah','Laura','Lisa','Matthias','Jonas','Senne','Emiel','Marie','Camille','Olivier','Antoine','Chloé','Manon','Lena','Noah','Liam','Mila','Zoë','Hugo','Victor','Anouk','Mats','Rania','Samir','Elif','Bert','Griet','Wannes','Jolien','Seppe','Axelle'];
const LN=['Maes','Wouters','Goossens','De Smedt','Willems','Mertens','Dubois','Hermans','Van den Broeck','Michiels','Desmet','Verhoeven','Lemmens','De Backer','Pauwels','Smets','Van Damme','El Idrissi','Haddou','Nguyen','Kowalski','Vandenberghe','Martens','Huybrechts','Leclercq','Renard','Simons','Van Acker','Declercq','Wuyts','Cools','Bosmans','Yilmaz','Vos','Moens'];
const CITIES=['Antwerp','Brussels','Ghent','Mechelen','Leuven','Hasselt','Aalst','Lier'];
const ORGS=['Brabo Logistics','Scheldt Insurance','Lys Retail Group','Dijle Pharma','Kempen Energy','Zenne Bank','Nethe Foods','Meuse Engineering','Demer Health','Leie Advisory','Durme Telecom','Rupel Chemicals'];
const FAM={
 rec:{titles:['Recruiter','Senior Recruiter','Talent Acquisition Partner','Recruitment Consultant','Talent Sourcer'],skills:['Recruitment','Sourcing','LinkedIn Recruiter','Workday','Greenhouse','Bullhorn','Stakeholder Management','Employer Branding','Agency Recruitment','Tech Recruitment','Interviewing'],desc:['End-to-end recruitment for corporate roles.','Agency recruitment for clients in finance and logistics.','Sourcing via LinkedIn Recruiter for tech roles.','Intake meetings with hiring managers as main stakeholder.']},
 hrbp:{titles:['HR Business Partner','HR Manager','Senior HR Generalist'],skills:['HR Business Partnering','Employee Relations','Belgian Labour Law','Change Management','Workday','Coaching','Stakeholder Management'],desc:['Employee relations and social dialogue with unions.','HR partner for site leadership.','Change management for reorganisations.']},
 data:{titles:['Data Analyst','BI Analyst','Business Analyst'],skills:['SQL','Power BI','Tableau','Python','Excel','Data Modelling','HR Analytics','Stakeholder Management'],desc:['Builds Power BI dashboards on SQL data.','Data analysis for finance and operations.','Python automation of reporting.']},
 hris:{titles:['HRIS Consultant','HRIS Specialist','Workday Analyst','SuccessFactors Consultant'],skills:['Workday','SAP SuccessFactors','HRIS','Integrations','Business Process Configuration','Reporting','Workday Recruiting','Consulting'],desc:['Workday business process configuration.','SuccessFactors implementation projects.','Integrations between HRIS and payroll.']},
 pa:{titles:['People Analytics Lead','HR Data Analyst','Workforce Analyst'],skills:['People Analytics','Power BI','Python','Workday Reporting','Stakeholder Management','SQL'],desc:['People analytics for HR leadership.','Workforce planning models.']},
 pay:{titles:['Payroll Specialist','Payroll Officer','Payroll Administrator'],skills:['Payroll','Belgian Social Legislation','SAP Payroll','Excel','Social Secretariat'],desc:['Payroll processing for 800 employees.','Belgian social legislation follow-up.']},
 ld:{titles:['L&D Specialist','Learning Consultant','Training Coordinator'],skills:['Training Design','LMS Administration','Coaching','Facilitation','E-learning'],desc:['Designs learning journeys and training programmes.','LMS administration.']},
 eb:{titles:['Employer Branding Manager','Marketing Manager','Content Strategist'],skills:['Employer Branding','Content Strategy','Recruitment Marketing','Video Production','Social Media'],desc:['Employer branding campaigns across social media.','Content strategy for recruitment marketing.']},
 ops:{titles:['HR Administrator','HR Assistant','HR Operations Officer'],skills:['HR Administration','HRIS','Excel','Onboarding','Payroll Support'],desc:['HR administration and contract follow-up.','Onboarding coordination.']}};
const VFAM={v2:'rec',v3:'hrbp',v4:'data',v5:'rec',v6:'hris',v7:'pa',v8:'pay',v9:'ld',v10:'eb',v11:'ops',v12:'hris'};
const VCOUNT={v2:7,v3:8,v4:7,v5:8,v6:5,v7:4,v8:5,v9:5,v10:5,v11:4,v12:7};
const used=new Set(S.candidates.map(c=>c.name));
const usedFirst=new Set(core.map(c=>c.first));
let gi=100;
for(const [vid,n] of Object.entries(VCOUNT)){
  const f=FAM[VFAM[vid]];
  for(let i=0;i<n;i++){
    let first,last,name;do{first=pick(FN);last=pick(LN);name=first+' '+last}while(used.has(name)||usedFirst.has(first));used.add(name);
    const years=rint(2,12),title=pick(f.titles),city=pick(CITIES);
    const langs=pick([['Dutch','English'],['Dutch','English','French'],['French','English'],['Dutch','French'],['Dutch','English','German']]);
    const skills=pickN(f.skills,rint(3,5));
    const o1=pick(ORGS),o2=pick(ORGS.filter(o=>o!==o1));const split=Math.max(1,Math.floor(years/2));
    const id='c'+(++gi);
    const c=C(id,first,last,title,city,years,langs,skills,`${title} with ${years} years of experience.`,
      [[title,o1,city,Y-split,null,pick(f.desc)],[pick(f.titles),o2,pick(CITIES),Y-years,Y-split,pick(f.desc)]],
      [pick(['Master','Bachelor'])+' degree'],[],pick(['Immediately','1 month','2 months','3 months']),R0()<.35?'€'+rint(42,72)+',000 gross/year':null,
      {source:pick(['Career site','LinkedIn','Referral','Job board']),createdAt:at(-rint(1,30))});
    S.candidates.push(c);
    const stage=i===0?'INTERVIEW':i===1?'FINAL':pick(['NEW','NEW','SCREENING','SCREENING','INTERVIEW']);
    const sd=rint(1,9);
    S.applications.push(A('a'+gi,id,vid,stage,sd,sd+rint(2,12),rint(0,4)));
  }
}
/* offers & hires in other vacancies */
{const hb=S.applications.find(a=>a.vac==='v3'&&a.stage==='FINAL');hb.stage='OFFER';hb.stageSince=at(-1,10);hb.offer={status:'Pending approval',salary:'€64,000',created:at(-1,15)};
 const da=S.applications.find(a=>a.vac==='v4'&&a.stage==='FINAL');da.stage='OFFER';da.stageSince=at(-4,10);da.offer={status:'Sent — awaiting candidate',salary:'€52,000',created:at(-4,14)};
 /* stale follow-ups: exactly three more outside v1 */
 const pool=S.applications.filter(a=>+a.id.slice(1)>100&&a.vac!=='v1'&&a.vac!=='v2'&&['NEW','SCREENING'].includes(a.stage));
 [8,9,6].forEach((w,i)=>pool[i*3].lastContact=wdBack(w,11));}
/* hired (historic, not active) */
for(const [vid,nm] of [['v9',['Seppe','Wuyts']],['v6',['Jolien','Cools']]]){const id='c'+(++gi);const f=FAM[VFAM[vid]];
 S.candidates.push(C(id,nm[0],nm[1],f.titles[0],'Ghent',6,['Dutch','English'],f.skills.slice(0,4),'Hired candidate.',[[f.titles[0],'Durme Telecom','Ghent',Y-6,null,f.desc[0]]],['Master degree'],[],'—','€55,000 gross/year'));
 S.applications.push(A('a'+gi,id,vid,'HIRED',6,40,5,{status:'hired'}));}
/* rejected in v1 (inactive) */
{const id='c'+(++gi);S.candidates.push(C(id,'Ruben','Desmet','Sales Manager','Antwerp',6,['Dutch','English'],['Sales','Negotiation','CRM'],'Sales manager.',[['Sales Manager','Durme Telecom','Antwerp',Y-6,null,'B2B sales.']],['Bachelor degree'],[],'1 month',null));
 S.applications.push(A('a'+gi,id,'v1','SCREENING',9,20,8,{status:'rejected',rejectReason:'Does not meet must-have: HR or recruitment experience'}));}

/* ================= INTERVIEWS ================= */
function I(id,app,type,ts,dur,ivs,status,extra={}){return Object.assign({id,app,type,at:ts,dur,ivs,status,location:'Antwerp HQ — Meeting room 3.02',online:false,link:'',feedback:null,reminded:null},extra)}
const firstIn=(v,st)=>S.applications.find(a=>a.vac===v&&a.stage===st).id;
S.interviews=[
I('i1','a1','Recruiter Screening',at(-7,10),30,['u1'],'completed',{online:true,link:'teams.demo/meet/emma-screen',location:'Online'}),
I('i2','a1','Hiring Manager Interview',today(14),60,['u2'],'scheduled'),
I('i3','a4','Hiring Manager Interview',wdBack(1,10),60,['u2'],'completed'),
I('i4','a13','Hiring Manager Interview',wdBack(1,15,30),60,['u2'],'completed',{online:true,location:'Online',link:'teams.demo/meet/cd-hm'}),
I('i5','a5','Technical Interview',wdFwd(1,10),60,['u9'],'scheduled'),
I('i6','a2','Final Interview',wdFwd(2,11),75,['u2','u3'],'scheduled'),
I('i7','a18','Final Interview',wdFwd(3,9,30),75,['u2','u3'],'scheduled'),
I('i8','a11','Recruiter Screening',wdFwd(1,11),30,['u1'],'scheduled',{online:true,location:'Online',link:'teams.demo/meet/nh-screen'}),
I('i9','a19','Final Interview',at(-8,14),60,['u3'],'completed'),
I('i10',firstIn('v2','INTERVIEW'),'Hiring Manager Interview',wdBack(1,13),45,['u3'],'completed'),
I('i11',firstIn('v3','INTERVIEW'),'Hiring Manager Interview',wdFwd(2,14),60,['u4'],'scheduled'),
I('i12',firstIn('v4','INTERVIEW'),'Technical Interview',wdFwd(1,15),60,['u5'],'scheduled',{online:true,location:'Online',link:'teams.demo/meet/data-tech'}),
I('i13',firstIn('v5','INTERVIEW'),'Recruiter Screening',wdFwd(1,9),30,['u1'],'scheduled',{online:true,location:'Online',link:'teams.demo/meet/ta-screen'}),
I('i14',firstIn('v6','INTERVIEW'),'Technical Interview',today(16,30),60,['u9'],'scheduled'),
I('i15',firstIn('v7','INTERVIEW'),'Hiring Manager Interview',wdFwd(3,13),60,['u2'],'scheduled'),
I('i16',firstIn('v9','INTERVIEW'),'Hiring Manager Interview',wdBack(1,9),45,['u4'],'completed')];
function FB(id,iv,by,ts,notes,comps){const f={id,iv,by,at:ts,notes,comps};S.feedback.push(f);S.interviews.find(i=>i.id===iv).feedback=id}
FB('f1','i1','u1',at(-7,11),'Clear motivation for the Digital HR role. Strong examples of hiring-manager partnership and the Workday Recruiting migration. Did not discuss AI tools or consulting work in depth. Salary not discussed yet.',
 {recruitment:'Strong evidence',stakeholder:'Strong evidence',technology:'Evidence',consulting:'Not assessed',communication:'Strong evidence',ai:'Not assessed'});
FB('f2','i9','u3',at(-8,16),'Excellent stakeholder examples and agency background. Ready for offer discussion.',{recruitment:'Strong evidence',stakeholder:'Strong evidence',technology:'Evidence',consulting:'Evidence',communication:'Strong evidence'});
FB('f3','i16','u4',wdBack(1,12),'Good facilitation experience; LMS knowledge to validate.',{recruitment:'Not assessed',stakeholder:'Evidence',technology:'Limited evidence',consulting:'Not assessed',communication:'Strong evidence'});

/* ================= COMMUNICATIONS ================= */
function CM(cand,app,ts,channel,dir,subject,body,by='u1'){S.communications.push({id:nid('m'),cand,app,at:ts,channel,dir,subject,body,by})}
CM('c1','a1',at(-11,9,12),'System','in','Application received','Application for AI Consultant HR received via LinkedIn.');
CM('c1','a1',at(-10,10,5),'Email','out','Thank you for your application','Hi Emma, thank you for applying for AI Consultant HR. I would like to plan a short screening call.');
CM('c1','a1',at(-8,14),'Email','out','Screening interview scheduled','Screening call confirmed — online, 30 minutes.');
CM('c1','a1',at(-7,11),'System','out','Screening completed','Recruiter screening completed by Hamza Yassine.');
CM('c1','a1',at(-6,9,30),'System','out','Moved to Interview','Stage changed from Screening to Interview.');
CM('c1','a1',wdBack(2,11),'Email','out','Invitation: Hiring Manager Interview','Hi Emma, you are invited to meet Sarah De Smet (Hiring Manager, Digital HR).');
for(const a of S.applications)if(!S.communications.some(m=>m.app===a.id))CM(a.cand,a.id,a.appliedAt,'System','in','Application received','Application received.');

/* ================= NOTES ================= */
function NT(cand,app,ts,by,text){S.notes.push({id:nid('n'),cand,app,at:ts,by,text})}
NT('c1','a1',at(-7,11,20),'u1','Screening: very structured, strong ATS and stakeholder examples. Validate AI exposure and salary expectations in next round.');
NT('c1','a1',wdBack(2,9),'u2','Looking forward to meeting Emma — interested in her Workday migration experience.');
NT('c2','a2',at(-4,16),'u1','Strong consulting profile. Asked for flexibility on start date (3 months notice).');
NT('c19','a19',at(-2,16,30),'u3','Offer prepared at €61k. Awaiting approval from HR Director.');

/* ================= DOCUMENTS ================= */
for(const c of core)S.documents.push({id:nid('d'),cand:c.id,name:`CV_${c.first}_${c.last.replace(/\s/g,'')}.pdf`,size:rint(120,340)+' KB',at:c.createdAt,kind:'CV',text:null});

/* ================= TASKS ================= */
function T(title,cand,vac,due,prio,status='open',src='manual'){S.tasks.push({id:nid('t'),title,cand,vac,due,prio,status,src,created:at(-1)})}
T('Request feedback from Sarah De Smet (Julie Vermeulen, Charlotte Dubois)',null,'v1',today(17),'High','open','ai');
T('Follow up with Emma on salary expectation','c1','v1',wdFwd(1,12),'Medium');
T('Review 6 new applications','',  'v1',today(17),'High','open','ai');
T('Prepare interview with Thomas','c5','v1',wdFwd(1,9),'Medium','open','ai');
T('Approve offer for Ahmed','c19','v2',today(15),'High');
T('Follow up with Mohammed El Amrani','c3','v1',today(16),'Medium','open','ai');
T('Update job ad for Data Analyst',null,'v4',wdFwd(3,12),'Low');
T('Send interview confirmation to Lucas Peeters','c2','v1',at(-1,12),'Medium','done');
T('Sync with Pieter on Q1 hiring plan',null,null,at(-2,12),'Low','done');

/* ================= ACTIVITY ================= */
function ACTV(ts,user,event,cand,app,vac,type='update'){S.activities.push({id:nid('e'),at:ts,user,event,cand,app,vac,type})}
ACTV(at(-11,9,12),'u1','Candidate created','c1','a1','v1','create');
ACTV(at(-11,9,13),'u1','CV uploaded','c1','a1','v1','doc');
ACTV(at(-7,11),'u1','Feedback submitted — Recruiter Screening','c1','a1','v1','feedback');
ACTV(at(-6,9,30),'u1','Emma Janssens moved to Interview','c1','a1','v1','stage');
ACTV(at(-4,16),'u1','Lucas Peeters moved to Final interview','c2','a2','v1','stage');
ACTV(at(-3,10),'u1','Maxime Lambert moved to Final interview','c18','a18','v1','stage');
ACTV(at(-2,16),'u3','Offer created for Ahmed El Amrani','c19','a19','v2','offer');
ACTV(wdBack(2,11),'u1','Interview scheduled — Emma Janssens, Hiring Manager Interview','c1','a1','v1','interview');
ACTV(at(-2,15,5),'u1','New candidate added to AI Consultant HR — Arne Willems','c7','a7','v1','create');
ACTV(wdBack(1,11),'u2','Interview completed — Julie Vermeulen (feedback pending)','c4','a4','v1','interview');
ACTV(wdBack(1,16,30),'u2','Interview completed — Charlotte Dubois (feedback pending)','c13','a13','v1','interview');
ACTV(at(-1,8,40),'u1','New candidate added to AI Consultant HR — Sofie Claes','c6','a6','v1','create');
ACTV(at(-1,15),'u4','Offer created for '+S.candidates.find(c=>c.id===S.applications.find(a=>a.vac==='v3'&&a.stage==='OFFER').cand).name,null,null,'v3','offer');
ACTV(wdBack(1,12),'u4','Interview feedback submitted — L&D Specialist','',null,'v9','feedback');

/* ================= NOTIFICATIONS ================= */
function NF(ts,kind,text,link){S.notifications.push({id:nid('x'),at:past(ts),kind,text,link,read:false})}
NF(today(8),'feedback','Interview feedback missing for Julie Vermeulen and Charlotte Dubois',{v:'interviews',tab:'missing'});
NF(today(8,5),'follow','5 candidates are awaiting a response for more than 5 working days',{v:'candidates',f:'stale'});
NF(at(-1,8,40),'new','New candidate added to AI Consultant HR: Sofie Claes',{v:'cand',id:'c6'});
NF(today(7,30),'interview','Upcoming interview: Emma Janssens at 14:00',{v:'cand',id:'c1'});
NF(at(-2,16),'offer','Offer for Ahmed El Amrani awaits approval',{v:'cand',id:'c19'});
S.notifications.forEach((n,i)=>{if(i>3)n.read=true});
