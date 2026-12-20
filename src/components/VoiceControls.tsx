import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Mic, Square, Volume2, VolumeX } from 'lucide-react';
import { LanguageCode } from '../types';
import { LANGUAGE_OPTIONS } from '../data/demoData';
import { synthesizeSpeech, transcribeAudio } from '../services/api';

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

interface MicButtonProps {
  language: LanguageCode;
  onTranscript: (text: string) => void;
  onError?: (msg: string) => void;
  label?: string;
  compact?: boolean;
  className?: string;
}

export function VoiceInputButton({
  language,
  onTranscript,
  onError,
  label = 'Speak',
  compact = false,
  className = '',
}: MicButtonProps) {
  const [status, setStatus] = useState<'idle' | 'recording' | 'transcribing'>('idle');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
      setStatus('idle');
      return;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const startGeminiRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      onError?.('Microphone access is not available in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : 'audio/mp4';

      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;

        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 200) {
          setStatus('idle');
          return;
        }

        setStatus('transcribing');
        try {
          const reader = new FileReader();
          const base64: string = await new Promise((resolve, reject) => {
            reader.onloadend = () => {
              const result = typeof reader.result === 'string' ? reader.result : '';
              const parts = result.split(',');
              resolve(parts[1] || '');
            };
            reader.onerror = () => reject(new Error('Could not read recorded audio.'));
            reader.readAsDataURL(blob);
          });

          const cleanMime = (blob.type || 'audio/webm').split(';')[0];
          const res = await transcribeAudio(base64, cleanMime, language);
          if (res.transcript) {
            onTranscript(res.transcript);
          }
        } catch (err) {
          onError?.(
            err instanceof Error
              ? err.message
              : 'Could not transcribe voice input. Please try typing or speaking again.'
          );
        } finally {
          setStatus('idle');
        }
      };

      recorder.start();
      setStatus('recording');
    } catch {
      onError?.('Microphone permission was denied. Please allow microphone access to speak.');
      setStatus('idle');
    }
  };

  const handleToggle = () => {
    if (status === 'recording') {
      stopRecording();
      return;
    }
    if (status === 'transcribing') return;

    // Prefer Gemini AI audio transcription when MediaRecorder is available for strong EN/KN/HI accuracy
    if (
      typeof MediaRecorder !== 'undefined' &&
      typeof navigator.mediaDevices?.getUserMedia === 'function'
    ) {
      void startGeminiRecording();
      return;
    }

    // Fallback to browser Web Speech API
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      onError?.('Voice input is not supported in this browser. Please type your question.');
      return;
    }

    const rec = new SpeechRec();
    rec.lang = LANGUAGE_OPTIONS.find((l) => l.code === language)?.bcp47 || 'en-IN';
    rec.continuous = false;
    rec.interimResults = false;
    rec.onresult = (event) => {
      const lastIdx = event.results.length - 1;
      const transcript = event.results[lastIdx]?.[0]?.transcript?.trim();
      if (transcript) onTranscript(transcript);
    };
    rec.onerror = (ev) => {
      onError?.(`Voice input stopped (${ev.error}). Please try again.`);
      setStatus('idle');
    };
    rec.onend = () => {
      setStatus('idle');
      recognitionRef.current = null;
    };
    recognitionRef.current = rec;
    setStatus('recording');
    rec.start();
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={status === 'transcribing'}
      aria-label={
        status === 'recording'
          ? 'Stop listening'
          : status === 'transcribing'
            ? 'Transcribing speech'
            : 'Speak your question'
      }
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-70 disabled:cursor-wait ${
        compact ? 'min-h-[44px] px-3.5 text-sm' : 'min-h-[48px] px-4 py-2.5 text-base'
      } ${
        status === 'recording'
          ? 'bg-red-700 text-white hover:bg-red-800 border border-red-800'
          : 'bg-emerald-50 text-emerald-900 border border-emerald-200 hover:bg-emerald-100'
      } ${className}`}
    >
      {status === 'transcribing' ? (
        <Loader2 className="w-5 h-5 animate-spin shrink-0" />
      ) : status === 'recording' ? (
        <Square className="w-4 h-4 fill-current shrink-0" />
      ) : (
        <Mic className="w-5 h-5 shrink-0" />
      )}
      {!compact && (
        <span>
          {status === 'transcribing'
            ? 'Listening...'
            : status === 'recording'
              ? 'Tap to Stop'
              : label}
        </span>
      )}
    </button>
  );
}

interface ReadAloudButtonProps {
  text: string;
  language: LanguageCode;
  label?: string;
  className?: string;
  onError?: (msg: string) => void;
}

export function ReadAloudButton({
  text,
  language,
  label = 'Read Aloud',
  className = '',
  onError,
}: ReadAloudButtonProps) {
  const [state, setState] = useState<'idle' | 'loading' | 'playing'>('idle');
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setState('idle');
  };

  useEffect(() => {
    return () => stopAudio();
  }, []);

  const speakWithBrowserFallback = () => {
    if (!('speechSynthesis' in window)) {
      onError?.('Audio playback is not available in this browser.');
      setState('idle');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      text.replace(/[#*_`>~]+/g, ' ').slice(0, 1400)
    );
    utterance.lang = LANGUAGE_OPTIONS.find((l) => l.code === language)?.bcp47 || 'en-IN';
    utterance.rate = 0.9;
    utterance.onend = () => setState('idle');
    utterance.onerror = () => setState('idle');
    setState('playing');
    window.speechSynthesis.speak(utterance);
  };

  const handleToggle = async () => {
    if (state === 'playing' || state === 'loading') {
      stopAudio();
      return;
    }
    if (!text.trim()) return;

    setState('loading');
    try {
      const res = await synthesizeSpeech(text, language);
      const audio = new Audio(`data:${res.mimeType};base64,${res.audioBase64}`);
      audioRef.current = audio;
      audio.onended = () => {
        audioRef.current = null;
        setState('idle');
      };
      audio.onerror = () => {
        audioRef.current = null;
        speakWithBrowserFallback();
      };
      setState('playing');
      await audio.play();
    } catch {
      // Fall back gracefully to built-in browser speech synthesis so seniors still hear the text
      speakWithBrowserFallback();
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      className={`inline-flex items-center justify-center gap-2 min-h-[42px] px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
        state === 'playing'
          ? 'bg-blue-700 text-white hover:bg-blue-800 border border-blue-800'
          : 'bg-blue-50 text-blue-900 border border-blue-200 hover:bg-blue-100'
      } ${className}`}
    >
      {state === 'loading' ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
      ) : state === 'playing' ? (
        <VolumeX className="w-4 h-4 shrink-0" />
      ) : (
        <Volume2 className="w-4 h-4 shrink-0" />
      )}
      <span>
        {state === 'loading' ? 'Preparing Voice…' : state === 'playing' ? 'Stop Audio' : label}
      </span>
    </button>
  );
}
