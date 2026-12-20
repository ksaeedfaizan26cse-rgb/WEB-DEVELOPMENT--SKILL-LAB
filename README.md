# Senior Citizen Helper Guide

An AI-powered web application built as an **Artificial Intelligence & Machine Learning (AI/ML) college mini project**. It uses **React** on the frontend and **Google’s Gemini API** (called securely server-side via Express) to provide practical, accessible, multilingual assistance tailored for Indian senior citizens.

---

## Core AI Features

1. **AI Senior Citizen Assistant (`POST /api/assistant`)**
   - Multi-turn conversational assistant powered by Gemini (`gemini-helium`) using stateless conversation replay (`store: false`).
   - Helps with everyday tasks, phone/OTP scam awareness, banking basics, Jeevan Pramaan guidance, digital safety, and senior wellbeing.
   - Returns structured responses including detected intent, emergency detection, and suggested follow-up questions.

2. **AI Government Scheme Recommendation (`POST /api/schemes`)**
   - Takes user details including **age**, **state/UT**, **income category**, optional situation details, and specific needs.
   - Uses Gemini with **Google Search grounding** to identify potentially relevant Central and State Indian senior citizen schemes.
   - Displays official government portal links (`.gov.in` / `.nic.in`), a clear verification disclaimer, bookmarking in local browser storage, and three one-click demo profiles.

3. **AI Text Simplifier (`POST /api/simplify`)**
   - Rewrites complex text (hospital discharge summaries, insurance clauses, bank pension circulars, government notices) into simple, calm language.
   - Supports three reading styles: *Very Simple*, *Everyday Simple*, and *Short Summary*.
   - Generates a plain takeaway, step-by-step actions, highlighted dates/amounts, and a glossary explaining difficult terms.
   - Includes three realistic sample Indian documents for instant demonstration.

4. **AI Multilingual Assistant (`English`, `ಕನ್ನಡ`, `हिन्दी`)**
   - Global language selector switches UI labels, AI generation, text simplification, health guidance, and voice synthesis across **English**, **Kannada**, and **Hindi**.

5. **AI Voice Interaction (`POST /api/transcribe` & `POST /api/tts`)**
   - **Speech-to-Text Input**: Records voice via the browser microphone and transcribes speech in English, Kannada, or Hindi using Gemini Audio Transcription (`gemini-3.5-transcribe`), with Web Speech API fallback.
   - **Text-to-Speech Output**: Reads AI answers aloud using Gemini TTS (`gemini-3.8-flash-lite-tts`, returning `audio/wav`) with browser speech synthesis fallback.

6. **AI Health Information Assistant (`POST /api/health-info`)**
   - Provides safe, general senior health education and explains medical terminology or report words in simple language.
   - Strict safety guardrails: **never diagnoses illnesses or recommends medication changes**.
   - Automatically detects urgent symptoms (e.g., chest pain, severe breathlessness, stroke warning signs, bad falls) and surfaces an immediate **Emergency Help Panel** (`108` Ambulance, `112` National Emergency, `14567` Elderline India).

7. **AI Intent Recognition (`POST /api/intent`)**
   - Available both on the **Dashboard smart search bar** and inside the dedicated **Intent Lab** view.
   - Classifies any English, Kannada, or Hindi query into:
     - `government_schemes`
     - `general_assistance`
     - `health_information`
     - `emergency`
   - Outputs structured JSON with confidence distribution across all four classes, detected language, risk level, extracted entities, reasoning, and one-click routing into the recommended module.

---

## Accessibility & Design

- **Color Palette**: Trustworthy deep blue, crisp white, and soft calming green (with high-contrast crimson reserved strictly for emergencies paired with explicit icons and labels).
- **Large Fonts & Touch Targets**: Minimum 44–54px buttons and a built-in **Text Size Toggle (`A` / `A+` / `A++`)** saved in browser preferences.
- **Responsive Layout**: Fixed sidebar navigation on desktop, slide-out drawer on mobile.
- **Multilingual Typography**: Pairs `Plus Jakarta Sans` and `DM Sans` with `Noto Sans Kannada` and `Noto Sans Devanagari`.
- **Keyboard & Motion Accessibility**: Clear visible focus rings and `prefers-reduced-motion` support.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Backend**: Node.js, Express 4, `@google/genai` SDK (Interactions API)
- **Models Used**:
  - `gemini-helium` — Conversation, structured JSON intent classification, text simplification, health education, and search-grounded scheme discovery
  - `gemini-3.8-flash-lite-tts` — Natural read-aloud voice output (`v1beta`)
  - `gemini-3.5-transcribe` — Multilingual voice transcription (`v1beta`)
- **Local Persistence**: `localStorage` for preferred language, text size, saved schemes, chat history, and intent classification log (no login required).

---

## Project Structure

```
├── server.ts                  # Express server & server-side Gemini API endpoints
├── index.html                 # HTML entry point & Google Fonts
├── metadata.json              # App metadata & microphone permission
├── package.json               # Scripts & dependencies
├── vite.config.ts             # Vite build configuration
└── src/
    ├── App.tsx                # Accessible layout shell, sidebar, language & text-size state
    ├── index.css              # Tailwind v4 styles & text scale classes
    ├── types.ts               # Shared TypeScript interfaces
    ├── data/
    │   └── demoData.ts        # Multilingual labels, demo profiles, samples & helplines
    ├── services/
    │   └── api.ts             # Typed fetch helpers for /api/* routes
    ├── assets/images/         # Generated visual assets
    └── components/
        ├── OverviewDashboard.tsx
        ├── AssistantView.tsx
        ├── SchemesView.tsx
        ├── SimplifierView.tsx
        ├── HealthView.tsx
        ├── IntentLabView.tsx
        ├── VoiceControls.tsx
        ├── EmergencyBanner.tsx
        └── SimpleTextRenderer.tsx
```

---

## Environment Configuration

The backend reads `GEMINI_API_KEY` from the server environment (see `.env.example`). Never place API keys inside frontend files or commit `.env` files to source control.

In Google AI Studio Build, `GEMINI_API_KEY` is configured via **Settings > Secrets** and injected automatically at runtime.

---

## Running Locally

```bash
npm install
npm run dev      # Starts Express + Vite dev server on http://localhost:3000
npm run lint     # Runs TypeScript type checking (tsc --noEmit)
npm run build    # Builds production frontend assets into dist/
```

---

## Suggested Presentation Demo Flow

1. **Dashboard & Intent Routing**: On the home screen, enter or speak *"Am I eligible for old age pension in Karnataka?"* and watch Gemini classify it and offer one-click routing to Scheme Finder.
2. **Government Scheme Finder**: Select the demo profile **`72 yr · Karnataka · BPL`**, click **Find Relevant Schemes**, and highlight the official `.gov.in` / `.nic.in` links and verification notice.
3. **AI Text Simplifier**: Load the **Hospital Discharge Note** sample, switch language to **ಕನ್ನಡ** or **हिन्दी**, click **Simplify Text**, and play the result using **Read Aloud**.
4. **Health Guide Safety Guardrail**: Try an emergency phrase such as *"I have sudden chest pain and shortness of breath"* to demonstrate automatic emergency detection and the `108` / `112` helpline panel.
5. **Intent Lab**: Test mixed-language English, Kannada, and Hindi utterances side-by-side and review the confidence distribution bars and classification log table.

---

## Disclaimer

This application provides AI-generated informational and educational guidance only. Government scheme eligibility must always be verified on official government portals or local offices. Health information is strictly educational and is never a substitute for professional medical diagnosis or treatment.
