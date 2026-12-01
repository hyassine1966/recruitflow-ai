# RecruitFlow AI

> From vacancy to hire, with AI doing the admin and recruiters making the decisions.

RecruitFlow AI is a hackathon MVP of an AI-native Applicant Tracking System and recruitment case management platform. AI extracts, summarises, organises and suggests; recruiters make every hiring decision.

## Run it

No install, no build server. Open `index.html` in a browser.

To host it on GitHub Pages: **Settings → Pages → Deploy from branch → `main` / root**. The app is then live at `https://<user>.github.io/recruitflow-ai/`.

## Project structure

```
index.html        Built single-file app (open this)
build.py          Inlines src/ into index.html
src/
  shell.html      Layout: sidebar, top bar, Copilot panel, modals
  styles.css      Design system (indigo / slate, light + dark)
  data.js         Data model + fictional Belgian demo data
  logic.js        Evidence engine, next best action, CV parser, AI generators
  app1.js         Home, Morning Recruiter, vacancies, pipeline, interviews
  app2.js         Candidates, Candidate 360, tasks, reports, search, settings
  app3.js         Modals, CV upload flow, Copilot, drag-and-drop, events
```

After editing a file in `src/`, run `python3 build.py` to regenerate `index.html`.

## Data model

`User`, `Vacancy`, `Candidate`, `Application`, `Interview`, `InterviewFeedback`, `Note`, `Task`, `Activity`, `Communication`, `Document`, `Notification`.

Candidate and Application are separate: a candidate can have several applications, and a vacancy has many applications. Interviews, feedback, notes, activity and communications hang off the application.

## Features

- **Home** with live KPIs, the **Morning Recruiter** briefing, priority cards, upcoming interviews and an activity feed
- **Vacancies**: cards or table view, a create form with structured must-have and nice-to-have requirements, and AI drafts of the job description, screening questions, interview questions and scorecard
- **Vacancy detail**: overview with an AI summary, Kanban pipeline with drag-and-drop and undo, candidates, interviews, activity and insights
- **Candidate 360**: next best action, evidence against vacancy requirements, missing information, experience, skills, applications, interviews, notes, communication, documents and activity
- **CV upload**: real text extraction from PDF (pdf.js), DOCX (mammoth) and TXT in the browser, with rule-based field extraction. Missing fields show as "Not found in CV"
- **RecruitFlow Copilot**: side panel and full page; answers from the app data and shows its sources
- **Interviews**: scheduling and structured feedback with an AI summary
- **Tasks** with AI-suggested tasks, **Reports**, **Notifications**, global search (press `/`)

## Responsible AI principles

- No overall AI match score: evidence per explicit requirement (found / partial / no evidence / unknown)
- Candidates are never ranked, auto-rejected or auto-moved
- No inference of protected characteristics, personality or culture fit
- Missing information is never invented
- Every AI insight shows what data it is based on

## Demo notes

- All candidate data is fictional. Dates are relative to today, so Emma Janssens' interview is always "today at 14:00".
- Email, calendar and reminder integrations are simulated and logged in the app.
- Copilot uses deterministic intent matching over the app data, not a live LLM, so the demo is predictable.
- State lives in memory: reloading the page resets the demo.
- Historical KPIs in Reports (time to hire, first contact, conversion, acceptance) are demo figures.
