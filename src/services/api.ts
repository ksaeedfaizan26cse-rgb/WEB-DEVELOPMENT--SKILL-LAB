import {
  AssistantResponse,
  HealthResponse,
  IntentResult,
  LanguageCode,
  SchemesRequest,
  SchemesResponse,
  SimplifierResponse,
  SimplifyLevel,
} from '../types';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof (data as { error?: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Request failed (status ${response.status}). Please try again.`;
    throw new Error(message);
  }
  return data as T;
}

export function classifyIntent(text: string, language: LanguageCode): Promise<IntentResult> {
  return postJson<IntentResult>('/api/intent', { text, language });
}

export function askAssistant(
  message: string,
  language: LanguageCode,
  history: Array<{ role: 'user' | 'assistant'; text: string }>
): Promise<AssistantResponse> {
  return postJson<AssistantResponse>('/api/assistant', { message, language, history });
}

export function fetchSchemeRecommendations(payload: SchemesRequest): Promise<SchemesResponse> {
  return postJson<SchemesResponse>('/api/schemes', payload);
}

export function simplifyDocumentText(
  text: string,
  level: SimplifyLevel,
  language: LanguageCode
): Promise<SimplifierResponse> {
  return postJson<SimplifierResponse>('/api/simplify', { text, level, language });
}

export function askHealthAssistant(
  query: string,
  mode: 'question' | 'term',
  language: LanguageCode
): Promise<HealthResponse> {
  return postJson<HealthResponse>('/api/health-info', { query, mode, language });
}

export function synthesizeSpeech(
  text: string,
  language: LanguageCode
): Promise<{ audioBase64: string; mimeType: string }> {
  return postJson<{ audioBase64: string; mimeType: string }>('/api/tts', { text, language });
}

export function transcribeAudio(
  audioBase64: string,
  mimeType: string,
  language: LanguageCode
): Promise<{ transcript: string }> {
  return postJson<{ transcript: string }>('/api/transcribe', { audioBase64, mimeType, language });
}
