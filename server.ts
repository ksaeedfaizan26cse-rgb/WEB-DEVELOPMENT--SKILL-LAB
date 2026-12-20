import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_TEXT = 'gemini-helium';
const MODEL_TTS = 'gemini-3.8-flash-lite-tts';
const MODEL_TRANSCRIBE = 'gemini-3.5-transcribe';

const LANGUAGE_LABELS: Record<string, string> = {
  en: 'English',
  kn: 'Kannada (ಕನ್ನಡ)',
  hi: 'Hindi (हिन्दी)',
};

const VALID_LANGUAGES = new Set(['en', 'kn', 'hi']);

function getLanguageName(code: unknown): string {
  if (typeof code === 'string' && VALID_LANGUAGES.has(code)) {
    return LANGUAGE_LABELS[code];
  }
  return 'English';
}

function getLanguageCode(code: unknown): 'en' | 'kn' | 'hi' {
  if (typeof code === 'string' && VALID_LANGUAGES.has(code)) {
    return code as 'en' | 'kn' | 'hi';
  }
  return 'en';
}

function assertApiKey(): string {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.'
    ) as Error & { status?: number };
    err.status = 500;
    throw err;
  }
  return key;
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// Dedicated v1beta client for Gemini TTS and audio transcription
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

function extractFriendlyError(err: unknown): { status: number; message: string } {
  const anyErr = err as { status?: number; statusCode?: number; message?: string } | undefined;
  const rawMessage = anyErr?.message || 'An unexpected error occurred while contacting Gemini AI.';
  const rawStatus = anyErr?.status || anyErr?.statusCode || 500;

  if (/API_KEY_INVALID|PERMISSION_DENIED|403/.test(rawMessage) || rawStatus === 403) {
    return {
      status: 403,
      message: 'The Gemini API key appears invalid or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (/RESOURCE_EXHAUSTED|429/.test(rawMessage) || rawStatus === 429) {
    return {
      status: 429,
      message: 'The AI service is temporarily busy or quota was reached. Please wait a moment and try again.',
    };
  }
  if (/GEMINI_API_KEY is not configured/.test(rawMessage)) {
    return { status: 500, message: rawMessage };
  }
  return {
    status: rawStatus >= 400 && rawStatus < 600 ? rawStatus : 500,
    message: rawMessage.length > 260 ? rawMessage.slice(0, 260) + '...' : rawMessage,
  };
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 1): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      const isTransient = /429|503|UNAVAILABLE|RESOURCE_EXHAUSTED|ECONNRESET|ETIMEDOUT/.test(msg);
      if (attempt < maxRetries && isTransient) {
        attempt += 1;
        await new Promise((resolve) => setTimeout(resolve, 650 * attempt));
        continue;
      }
      throw err;
    }
  }
}

function safeParseJson<T>(rawText: string | undefined, fallbackError: string): T {
  const text = (rawText || '').trim();
  if (!text) {
    throw new Error(fallbackError);
  }
  try {
    return JSON.parse(text) as T;
  } catch {
    const match = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/(\{[\s\S]*\})/);
    if (match && match[1]) {
      return JSON.parse(match[1]) as T;
    }
    throw new Error(fallbackError);
  }
}

interface ParsedScheme {
  name: string;
  category: string;
  authority: string;
  keyBenefit: string;
  whoMayQualify: string;
  documentsNeeded: string;
  howToApply: string;
  officialUrl: string;
}

function parseSchemesFromMarkdown(markdown: string): ParsedScheme[] {
  const blocks = markdown
    .split(/^###\s+/m)
    .map((b) => b.trim())
    .filter(Boolean);

  const schemes: ParsedScheme[] = [];
  for (const block of blocks) {
    const lines = block.split('\n');
    const titleLine = (lines[0] || '').replace(/\*+/g, '').replace(/^\d+\.\s*/, '').trim();
    if (!titleLine) continue;

    const getField = (pattern: RegExp): string => {
      for (const line of lines.slice(1)) {
        const clean = line.replace(/^[-*•]\s*/, '').trim();
        const match = clean.match(pattern);
        if (match && match[1]) {
          return match[1].trim();
        }
      }
      return '';
    };

    const keyBenefit = getField(/^\*\*Key Benefit:?\*\*\s*(.+)/i);
    const whoMayQualify = getField(/^\*\*Who May Qualify:?\*\*\s*(.+)/i);
    const documentsNeeded = getField(/^\*\*Documents Needed:?\*\*\s*(.+)/i);
    const howToApply = getField(/^\*\*How to Apply:?\*\*\s*(.+)/i);
    const category = getField(/^\*\*Category:?\*\*\s*(.+)/i) || 'Senior Welfare';
    const authority = getField(/^\*\*Government Level:?\*\*\s*(.+)/i) || 'Central / State';
    const urlField = getField(/^\*\*Official Source:?\*\*\s*(.+)/i);
    const urlMatch = urlField.match(/https?:\/\/[^\s)>"']+/i);

    if (keyBenefit || whoMayQualify || documentsNeeded) {
      schemes.push({
        name: titleLine,
        category,
        authority,
        keyBenefit: keyBenefit || 'Please verify benefit details on the official portal.',
        whoMayQualify: whoMayQualify || 'Eligibility criteria vary; please confirm locally.',
        documentsNeeded: documentsNeeded || 'Aadhaar card, age proof, bank passbook, income proof (as required).',
        howToApply: howToApply || 'Visit the official portal or nearest citizen service centre.',
        officialUrl: urlMatch ? urlMatch[0].replace(/[.,;]+$/, '') : '',
      });
    }
  }
  return schemes;
}

const app = express();
app.use(express.json({ limit: '15mb' }));

// Basic health route
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'Senior Citizen Helper Guide' });
});

// 1. AI Intent Recognition
app.post('/api/intent', async (req, res) => {
  try {
    assertApiKey();
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const language = getLanguageCode(req.body?.language);
    if (!rawText) {
      res.status(400).json({ error: 'Please enter or speak a question to analyze.' });
      return;
    }
    if (rawText.length > 2000) {
      res.status(400).json({ error: 'Input text is too long. Please keep it under 2,000 characters.' });
      return;
    }

    const interaction = await withRetry(() =>
      ai.interactions.create({
        model: MODEL_TEXT,
        store: false,
        system_instruction: `You are the AI Intent Recognition classifier for "Senior Citizen Helper Guide", an accessible Indian senior citizen AI application.
Analyze the user's message (which may be in English, Kannada, Hindi, or mixed script) and classify it into ONE primary intent:
- "government_schemes": pensions, Ayushman Bharat, PMVVY, Senior Citizen Savings Scheme, bus/rail concessions, BPL/ration/disability cards, state welfare schemes, taxes for seniors.
- "general_assistance": everyday help, banking basics, smartphone/digital safety, scam warnings, bill payments, legal rights, elder care, emotional wellbeing, simplifying documents, daily tasks.
- "health_information": general health education, explaining medical words/reports, blood pressure/diabetes/joint care education, nutrition, sleep, preventive care (non-emergency).
- "emergency": acute or dangerous situations such as chest pain, severe breathing trouble, stroke signs (face drooping, arm weakness, slurred speech), fainting, heavy bleeding, severe fall/injury, sudden confusion, suspected poisoning, fire, theft/crime danger, abuse threat, or urgent help needed RIGHT NOW.

Always set scores so all 4 values are integers 0-100 summing closely to 100.
Write "reasoning", "recommendedAction", and "suggestedFeature" in ${LANGUAGE_LABELS[language]}.
Keep "reasoning" concise (1-2 warm, clear sentences).
Set "urgentRiskLevel" to "high" for emergencies, "medium" for potentially concerning symptoms that need quick doctor advice, or "low" otherwise.
Extract short key entities (e.g., age, state, scheme name, symptom, medical term) in "extractedEntities".`,
        input: `User query: "${rawText}"`,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              intent: {
                type: 'string',
                enum: ['government_schemes', 'general_assistance', 'health_information', 'emergency'],
              },
              confidence: { type: 'integer', description: 'Confidence score from 0 to 100.' },
              detectedLanguage: { type: 'string', description: 'e.g. English, Kannada, Hindi, Mixed.' },
              urgentRiskLevel: { type: 'string', enum: ['low', 'medium', 'high'] },
              suggestedFeature: { type: 'string' },
              reasoning: { type: 'string' },
              recommendedAction: { type: 'string' },
              extractedEntities: {
                type: 'array',
                items: { type: 'string' },
              },
              scores: {
                type: 'object',
                properties: {
                  government_schemes: { type: 'integer' },
                  general_assistance: { type: 'integer' },
                  health_information: { type: 'integer' },
                  emergency: { type: 'integer' },
                },
                required: ['government_schemes', 'general_assistance', 'health_information', 'emergency'],
              },
            },
            required: [
              'intent',
              'confidence',
              'detectedLanguage',
              'urgentRiskLevel',
              'suggestedFeature',
              'reasoning',
              'recommendedAction',
              'extractedEntities',
              'scores',
            ],
          },
        },
      })
    );

    const parsed = safeParseJson<Record<string, unknown>>(
      interaction.output_text,
      'Could not parse intent classification from Gemini.'
    );
    res.json(parsed);
  } catch (err) {
    const info = extractFriendlyError(err);
    res.status(info.status).json({ error: info.message });
  }
});

// 2. AI Senior Citizen Assistant (Multi-turn stateless replay)
app.post('/api/assistant', async (req, res) => {
  try {
    assertApiKey();
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const language = getLanguageCode(req.body?.language);
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-10) : [];

    if (!message) {
      res.status(400).json({ error: 'Please enter or speak a question first.' });
      return;
    }

    const transcript = history
      .filter(
        (h: unknown): h is { role: string; text: string } =>
          typeof h === 'object' &&
          h !== null &&
          typeof (h as { role?: unknown }).role === 'string' &&
          typeof (h as { text?: unknown }).text === 'string'
      )
      .map((h: { role: string; text: string }) => `${h.role === 'user' ? 'Senior User' : 'Helper Guide'}: ${h.text.slice(0, 1200)}`)
      .join('\n');

    const prompt = transcript
      ? `Previous conversation:\n${transcript}\n\nNew question from Senior User: ${message}`
      : `Senior User question: ${message}`;

    const interaction = await withRetry(() =>
      ai.interactions.create({
        model: MODEL_TEXT,
        store: false,
        system_instruction: `You are "Senior Citizen Helper Guide", a warm, patient, respectful AI assistant built for senior citizens in India and their families.
IMPORTANT RULES:
1. Respond ENTIRELY in ${LANGUAGE_LABELS[language]}. Use simple, respectful, everyday language with short paragraphs and easy-to-read bullet points when giving steps. Avoid complicated jargon.
2. You help with everyday assistance, digital/phone safety, scam awareness, banking basics, pension tips, senior wellbeing, travel tips, legal rights overview, and pointing to Indian senior citizen services (such as Elderline 14567).
3. Safety: Never diagnose illnesses or recommend medication/dosage changes. If the user describes an urgent medical or safety emergency, set "isEmergency" to true and clearly instruct them to call 108 (Ambulance) or 112 (National Emergency) immediately.
4. Classify the user's message into "detectedIntent": one of "government_schemes", "general_assistance", "health_information", or "emergency".
5. Provide 3 short, natural follow-up questions in ${LANGUAGE_LABELS[language]} in "followUps".
6. If mentioning any government scheme, remind the user that eligibility should be verified through official government portals.`,
        input: prompt,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              reply: { type: 'string', description: 'Warm, clearly structured, senior-friendly reply.' },
              detectedIntent: {
                type: 'string',
                enum: ['government_schemes', 'general_assistance', 'health_information', 'emergency'],
              },
              isEmergency: { type: 'boolean' },
              emergencyGuidance: { type: 'string' },
              followUps: {
                type: 'array',
                items: { type: 'string' },
              },
            },
            required: ['reply', 'detectedIntent', 'isEmergency', 'emergencyGuidance', 'followUps'],
          },
        },
      })
    );

    const parsed = safeParseJson<Record<string, unknown>>(
      interaction.output_text,
      'Could not parse assistant response from Gemini.'
    );
    res.json(parsed);
  } catch (err) {
    const info = extractFriendlyError(err);
    res.status(info.status).json({ error: info.message });
  }
});

// 3. AI Government Scheme Recommendation (with Google Search grounding)
app.post('/api/schemes', async (req, res) => {
  try {
    assertApiKey();
    const age = Number(req.body?.age);
    const state = typeof req.body?.state === 'string' ? req.body.state.trim() : 'Karnataka';
    const incomeCategory =
      typeof req.body?.incomeCategory === 'string' ? req.body.incomeCategory.trim() : 'Low / BPL';
    const categories = Array.isArray(req.body?.categories)
      ? req.body.categories.filter((c: unknown): c is string => typeof c === 'string').slice(0, 8)
      : [];
    const customNeed = typeof req.body?.customNeed === 'string' ? req.body.customNeed.trim().slice(0, 500) : '';
    const language = getLanguageCode(req.body?.language);

    if (!Number.isFinite(age) || age < 50 || age > 120) {
      res.status(400).json({ error: 'Please enter a valid age between 50 and 120.' });
      return;
    }

    const prompt = `Find and recommend 5 to 6 potentially relevant Indian Central Government and ${state} State Government schemes for a senior citizen with these details:
- Age: ${age} years
- State / UT: ${state}
- Income Category: ${incomeCategory}
- Additional Context / Categories: ${categories.length ? categories.join(', ') : 'General Senior Citizen'}
- Specific Question / Need: ${customNeed || 'Pensions, healthcare, savings, and daily support schemes'}

Write the entire response in ${LANGUAGE_LABELS[language]} using simple, clear language suitable for senior citizens.
IMPORTANT FORMATTING — Follow this EXACT structure for each scheme so it displays cleanly:
Start with a brief 2-sentence overview paragraph (no heading).
Then list each scheme using this exact heading and bold labels (translate only the *values*, keep the exact English labels inside **...**):

### Scheme Name
- **Category:** short category (e.g., Pension, Healthcare, Savings, Transport, Assisted Living)
- **Government Level:** Central or ${state} State
- **Key Benefit:** simple 1-2 sentence explanation of the benefit
- **Who May Qualify:** brief general eligibility note
- **Documents Needed:** short comma-separated list of typical documents
- **How to Apply:** simple 1-sentence guidance on where/how to check or apply
- **Official Source:** full official https:// government URL (only verified .gov.in / .nic.in portals)

End with one short paragraph reminding the user that scheme rules and eligibility amounts change periodically and must be verified with the official portal or local government office (such as a Taluk Office, Grama One/Seva Sindhu, Common Service Centre, or bank branch).`;

    const interaction = await withRetry(() =>
      ai.interactions.create({
        model: MODEL_TEXT,
        store: false,
        system_instruction:
          'You are an expert Indian government welfare guide helping senior citizens discover potentially relevant official Central and State schemes. Use Google Search to verify current scheme names and official .gov.in or .nic.in portals. Never guarantee eligibility—always state that eligibility must be officially verified.',
        input: prompt,
        tools: [{ type: 'google_search' }],
      })
    );

    const outputText = (interaction.output_text || '').trim();
    const sourcesMap = new Map<string, { url: string; title: string }>();

    for (const step of interaction.steps ?? []) {
      if (step.type === 'model_output') {
        for (const block of step.content ?? []) {
          if (block.type === 'text') {
            for (const ann of block.annotations ?? []) {
              if (ann.type === 'url_citation' && ann.url) {
                try {
                  const hostname = new URL(ann.url).hostname;
                  if (!sourcesMap.has(ann.url)) {
                    sourcesMap.set(ann.url, {
                      url: ann.url,
                      title: ann.title || hostname,
                    });
                  }
                } catch {
                  // skip invalid URLs
                }
              }
            }
          }
        }
      }
    }

    const parsedSchemes = parseSchemesFromMarkdown(outputText);
    // Extract overview text before first ###
    const splitIdx = outputText.search(/^###\s+/m);
    const overview = splitIdx > 0 ? outputText.slice(0, splitIdx).trim() : '';

    // Merge official URLs from parsed schemes into sources list as well
    for (const s of parsedSchemes) {
      if (s.officialUrl && !sourcesMap.has(s.officialUrl)) {
        try {
          const parsedUrl = new URL(s.officialUrl);
          if (parsedUrl.protocol === 'https:' || parsedUrl.protocol === 'http:') {
            sourcesMap.set(s.officialUrl, {
              url: s.officialUrl,
              title: `${s.name} (${parsedUrl.hostname})`,
            });
          }
        } catch {
          // ignore
        }
      }
    }

    res.json({
      overview,
      rawMarkdown: outputText,
      schemes: parsedSchemes,
      sources: Array.from(sourcesMap.values()).slice(0, 10),
      verificationNotice:
        language === 'kn'
          ? 'ಗಮನಿಸಿ: ಈ ಯೋಜನೆಗಳ ವಿವರಗಳು ಮಾಹಿತಿಗಾಗಿ ಮಾತ್ರ. ಅರ್ಹತೆ ಮತ್ತು ಇತ್ತೀಚಿನ ನಿಯಮಗಳನ್ನು ದಯವಿಟ್ಟು ಅಧಿಕೃತ ಸರ್ಕಾರಿ ವೆಬ್‌ಸೈಟ್ ಅಥವಾ ಹತ್ತಿರದ ಸೇವಾ ಕೇಂದ್ರ/ಬ್ಯಾಂಕ್‌ನಲ್ಲಿ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.'
          : language === 'hi'
            ? 'ध्यान दें: ये सुझाव केवल जानकारी के लिए हैं। कृपया पात्रता, राशि और नवीनतम नियमों की पुष्टि आधिकारिक सरकारी पोर्टल या नज़दीकी सेवा केंद्र/बैंक से अवश्य करें।'
            : 'Please note: These suggestions are for informational guidance only. Eligibility, benefit amounts, and required documents change over time and must always be verified on the official government portal or at your local government office, bank, or Common Service Centre (CSC).',
      language,
      profileSummary: { age, state, incomeCategory, categories },
    });
  } catch (err) {
    const info = extractFriendlyError(err);
    res.status(info.status).json({ error: info.message });
  }
});

// 4. AI Text Simplifier
app.post('/api/simplify', async (req, res) => {
  try {
    assertApiKey();
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const level =
      req.body?.level === 'very_simple' || req.body?.level === 'bullet_summary'
        ? req.body.level
        : 'simple';
    const language = getLanguageCode(req.body?.language);

    if (!text) {
      res.status(400).json({ error: 'Please paste some complicated text to simplify.' });
      return;
    }
    if (text.length > 8000) {
      res.status(400).json({ error: 'Please shorten the text to under 8,000 characters.' });
      return;
    }

    const levelInstructions =
      level === 'very_simple'
        ? 'Use VERY short, calm sentences (like explaining to a grandparent who prefers everyday words). Keep every paragraph tiny and avoid all technical terms.'
        : level === 'bullet_summary'
          ? 'Focus on a crisp, easy-to-scan bullet summary highlighting only the essential facts and actions.'
          : 'Use clear, respectful, everyday language suitable for senior citizens, keeping all important meaning accurate without legal/medical jargon.';

    const interaction = await withRetry(() =>
      ai.interactions.create({
        model: MODEL_TEXT,
        store: false,
        system_instruction: `You are an AI Text Simplifier for senior citizens in India.
Rewrite complicated documents (hospital notes, bank circulars, insurance terms, government letters) into clear, accurate, easy-to-understand language in ${LANGUAGE_LABELS[language]}.
Style: ${levelInstructions}
Do NOT invent facts, numbers, or deadlines that are not in the original text.
If the source text is medical or financial, add a brief reminder in plainExplanation to verify important decisions with a doctor, bank officer, or family member.`,
        input: `Please simplify this text:\n\n"""\n${text}\n"""`,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              simplifiedSummary: { type: 'string', description: 'A 1-2 sentence main takeaway.' },
              plainExplanation: { type: 'string', description: 'Complete rewritten version in simple language.' },
              keyActionSteps: {
                type: 'array',
                items: { type: 'string' },
                description: 'Simple next steps the reader should know or do.',
              },
              difficultWordsExplained: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    term: { type: 'string' },
                    simpleMeaning: { type: 'string' },
                  },
                  required: ['term', 'simpleMeaning'],
                },
              },
              importantDatesOrNumbers: {
                type: 'array',
                items: { type: 'string' },
                description: 'Any deadlines, fees, percentages, phone numbers, or amounts found in the text.',
              },
            },
            required: [
              'simplifiedSummary',
              'plainExplanation',
              'keyActionSteps',
              'difficultWordsExplained',
              'importantDatesOrNumbers',
            ],
          },
        },
      })
    );

    const parsed = safeParseJson<Record<string, unknown>>(
      interaction.output_text,
      'Could not parse simplified text from Gemini.'
    );
    res.json({ ...parsed, level, language });
  } catch (err) {
    const info = extractFriendlyError(err);
    res.status(info.status).json({ error: info.message });
  }
});

// 5. AI Health Information Assistant
app.post('/api/health-info', async (req, res) => {
  try {
    assertApiKey();
    const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const mode = req.body?.mode === 'term' ? 'term' : 'question';
    const language = getLanguageCode(req.body?.language);

    if (!query) {
      res.status(400).json({ error: 'Please enter a health question or medical term.' });
      return;
    }
    if (query.length > 4000) {
      res.status(400).json({ error: 'Please keep your health question under 4,000 characters.' });
      return;
    }

    const interaction = await withRetry(() =>
      ai.interactions.create({
        model: MODEL_TEXT,
        store: false,
        system_instruction: `You are a safe, compassionate AI Health Information Assistant for senior citizens in India.
STRICT SAFETY RULES (MUST NEVER BE BROKEN):
1. Provide ONLY general health education and simple explanations of medical terms or lab concepts.
2. NEVER diagnose a condition, NEVER say "you have X", and NEVER prescribe medicines, supplements, or suggest changing/stopping any prescribed dosage.
3. EMERGENCY DETECTION: If the user mentions urgent warning signs—such as chest pain/pressure, severe shortness of breath, sudden weakness/numbness on one side, slurred speech, facial drooping, fainting, severe bleeding, head injury/bad fall, sudden confusion, severe allergic swelling, or thoughts of self-harm—immediately set "isEmergency": true and give a calm, clear instruction in "emergencyReason" telling them to call 108 (Ambulance) or 112 (Emergency) or ask someone nearby to take them to the nearest hospital right away.
4. Respond ENTIRELY in ${LANGUAGE_LABELS[language]} using warm, respectful, easy-to-read language suitable for older adults.
5. Mode requested: ${mode === 'term' ? 'Explain medical terminology/report wording in everyday language.' : 'Provide calm, general senior health education.'}
6. Include helpful "questionsForDoctor" the senior citizen can ask at their next clinic visit.`,
        input: query,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              isEmergency: { type: 'boolean' },
              emergencyReason: { type: 'string' },
              simpleExplanation: { type: 'string' },
              keyPoints: {
                type: 'array',
                items: { type: 'string' },
              },
              medicalTermsExplained: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    term: { type: 'string' },
                    meaning: { type: 'string' },
                  },
                  required: ['term', 'meaning'],
                },
              },
              questionsForDoctor: {
                type: 'array',
                items: { type: 'string' },
              },
              safetyReminder: { type: 'string' },
            },
            required: [
              'isEmergency',
              'emergencyReason',
              'simpleExplanation',
              'keyPoints',
              'medicalTermsExplained',
              'questionsForDoctor',
              'safetyReminder',
            ],
          },
        },
      })
    );

    const parsed = safeParseJson<Record<string, unknown>>(
      interaction.output_text,
      'Could not parse health education response from Gemini.'
    );
    res.json({ ...parsed, mode, language });
  } catch (err) {
    const info = extractFriendlyError(err);
    res.status(info.status).json({ error: info.message });
  }
});

// 6. AI Text-to-Speech (Gemini TTS -> audio/wav)
app.post('/api/tts', async (req, res) => {
  try {
    assertApiKey();
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const language = getLanguageCode(req.body?.language);
    if (!rawText) {
      res.status(400).json({ error: 'No text provided to read aloud.' });
      return;
    }

    // Keep TTS payload concise and strip markdown symbols for smooth natural reading
    const cleanText = rawText
      .replace(/[#*_`>~]+/g, ' ')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 1200);

    const langTag = language === 'kn' ? 'kn-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';

    const generateAudio = async (withLangTag: boolean) =>
      audioAi.interactions.create({
        model: MODEL_TTS,
        input: [
          {
            type: 'text',
            text: cleanText,
            annotations: [
              {
                type: 'speech_metadata',
                style: 'Warm, calm, slow-paced, clear, respectful guide speaking to a senior citizen',
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            withLangTag
              ? { language: langTag, voice: 'Kore' }
              : { voice: 'Kore' },
          ],
        },
        store: false,
      });

    let interaction;
    try {
      interaction = await withRetry(() => generateAudio(true));
    } catch {
      // Fallback without strict language code tag if model prefers auto-detect
      interaction = await withRetry(() => generateAudio(false));
    }

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({ error: 'No audio was returned by the voice service.' });
      return;
    }

    res.json({
      audioBase64: audio.data,
      mimeType: audio.mime_type || 'audio/wav',
    });
  } catch (err) {
    const info = extractFriendlyError(err);
    res.status(info.status).json({ error: info.message });
  }
});

// 7. AI Audio Transcription (Gemini Transcribe for Voice Input across EN/KN/HI)
app.post('/api/transcribe', async (req, res) => {
  try {
    assertApiKey();
    const audioBase64 = typeof req.body?.audioBase64 === 'string' ? req.body.audioBase64.trim() : '';
    const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim() : 'audio/webm';
    const language = getLanguageName(req.body?.language);

    if (!audioBase64) {
      res.status(400).json({ error: 'No audio recording was received.' });
      return;
    }

    const interaction = await withRetry(() =>
      audioAi.interactions.create({
        model: MODEL_TRANSCRIBE,
        input: [
          {
            type: 'audio',
            data: audioBase64,
            mime_type: mimeType,
          },
          {
            type: 'text',
            text: `Transcribe this spoken audio accurately in its original script (${language} or whichever language the speaker used). Return only the plain transcribed text.`,
          },
        ],
        store: false,
      })
    );

    const transcript = (interaction.output_text || '').trim();
    if (!transcript) {
      res.status(422).json({ error: 'Could not hear clear speech. Please try speaking a little closer to the microphone.' });
      return;
    }

    res.json({ transcript });
  } catch (err) {
    const info = extractFriendlyError(err);
    res.status(info.status).json({ error: info.message });
  }
});

// Return JSON 404 for unknown /api routes
app.all('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Senior Citizen Helper Guide server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
