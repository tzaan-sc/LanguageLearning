/**
 * Browser Web Speech API Audio Engine (Zero external MP3 dependency)
 * Supports:
 *   - Single word / minimal pair / example playback
 *   - Dialogue turn splitting (Man:, Woman:, Speaker 1:, Receptionist:, etc.) with distinct pitch/voices
 *   - Sequenced Q&A listening (Part 1 4-statements, Part 2 question + 3 responses) with realistic pauses
 *   - US (en-US) vs UK (en-GB) accent selection & variable speed (0.7x - 1.25x)
 */

export interface SpeechSegment {
  text: string;
  gender?: 'male' | 'female' | 'neutral';
  pauseAfterMs?: number;
}

class TtsEngine {
  private cancelled = false;
  private listeners = new Set<(playingId: string | null) => void>();
  private currentId: string | null = null;

  subscribe(fn: (playingId: string | null) => void) {
    this.listeners.add(fn);
    fn(this.currentId);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private notify(id: string | null) {
    this.currentId = id;
    this.listeners.forEach((fn) => fn(id));
  }

  isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  stop() {
    this.cancelled = true;
    if (this.isSupported()) {
      window.speechSynthesis.cancel();
    }
    this.notify(null);
  }

  private pickVoice(accent: 'US' | 'UK', gender: 'male' | 'female' | 'neutral' = 'neutral'): SpeechSynthesisVoice | null {
    if (!this.isSupported()) return null;
    const voices = window.speechSynthesis.getVoices();
    const langPrefix = accent === 'UK' ? 'en-gb' : 'en-us';
    let pool = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));
    if (pool.length === 0) {
      pool = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
    }
    if (pool.length === 0) return null;

    if (gender === 'female') {
      const f = pool.find((v) => /zira|aria|jenny|samantha|libby|sonia|hazel|female|woman/i.test(v.name));
      if (f) return f;
    } else if (gender === 'male') {
      const m = pool.find((v) => /david|mark|guy|ryan|george|daniel|male|man/i.test(v.name));
      if (m) return m;
    }
    // Prefer natural / online voices if available
    return pool.find((v) => /natural|google|microsoft/i.test(v.name)) || pool[0];
  }

  private speakOne(seg: SpeechSegment, accent: 'US' | 'UK', rate: number): Promise<void> {
    return new Promise((resolve) => {
      if (!this.isSupported() || this.cancelled) {
        resolve();
        return;
      }
      const clean = seg.text
        .replace(/\/[^/]+\//g, '') // strip raw IPA slashes if reading mixed notes
        .replace(/\[(?:Audio TTS[^\]]*|Đọc\/TTS[^\]]*|Mô tả ảnh:[^\]]*)\]/gi, '')
        .trim();
      if (!clean) {
        resolve();
        return;
      }
      const utter = new SpeechSynthesisUtterance(clean);
      utter.lang = accent === 'UK' ? 'en-GB' : 'en-US';
      utter.rate = Math.max(0.6, Math.min(1.4, rate));
      const voice = this.pickVoice(accent, seg.gender);
      if (voice) utter.voice = voice;
      // Subtle pitch differentiation even if only 1 OS voice is installed
      utter.pitch = seg.gender === 'female' ? 1.12 : seg.gender === 'male' ? 0.88 : 1.0;

      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        resolve();
      };
      utter.onend = done;
      utter.onerror = done;
      window.speechSynthesis.speak(utter);
    });
  }

  async playSegments(id: string, segments: SpeechSegment[], accent: 'US' | 'UK' = 'US', rate = 0.95) {
    this.stop();
    if (!this.isSupported()) return;
    this.cancelled = false;
    this.notify(id);

    for (const seg of segments) {
      if (this.cancelled) break;
      await this.speakOne(seg, accent, rate);
      if (this.cancelled) break;
      if (seg.pauseAfterMs && seg.pauseAfterMs > 0) {
        await new Promise((r) => setTimeout(r, seg.pauseAfterMs));
      }
    }
    if (!this.cancelled) {
      this.notify(null);
    }
  }

  speakText(id: string, text: string, accent: 'US' | 'UK' = 'US', rate = 0.95) {
    return this.playSegments(id, [{ text, gender: 'neutral' }], accent, rate);
  }
}

export const tts = new TtsEngine();

/**
 * Convert TOEIC Listening transcript (e.g. Man: '...' Woman: '...' or Q1: ... (A) ... (B) ...)
 * into natural alternating speaker segments.
 */
export function buildListeningSegments(transcript: string): SpeechSegment[] {
  const cleaned = transcript
    .replace(/\[(?:Audio TTS[^\]]*|Đọc\/TTS[^\]]*|Mô tả ảnh:[^\]]*)\]/gi, '')
    .trim();

  // Check if dialogue turns exist (Man:, Woman:, Host:, Caller:, Speaker 1:, etc.)
  const turnRegex = /(Man|Woman|Male|Female|Speaker\s*\d+|Receptionist|Caller|Manager|Clerk|Customer|Announcer|Narrator|Guide)\s*:\s*/gi;
  if (turnRegex.test(cleaned)) {
    const tokens = cleaned.split(/(?=(?:Man|Woman|Male|Female|Speaker\s*\d+|Receptionist|Caller|Manager|Clerk|Customer|Announcer|Narrator|Guide)\s*:)/gi);
    const segs: SpeechSegment[] = [];
    tokens.forEach((tok, idx) => {
      const m = tok.match(/^([A-Za-z0-9\s]+?):\s*([\s\S]+)$/);
      if (m) {
        const speaker = m[1].toLowerCase();
        const text = m[2].replace(/^'+|'+$/g, '').trim();
        const gender: 'male' | 'female' | 'neutral' =
          /woman|female|receptionist/.test(speaker) || (speaker.includes('speaker 1') && idx % 2 === 0)
            ? 'female'
            : /man|male|manager|clerk/.test(speaker) || speaker.includes('speaker 2')
            ? 'male'
            : idx % 2 === 0
            ? 'female'
            : 'male';
        if (text) segs.push({ text, gender, pauseAfterMs: 320 });
      } else if (tok.trim()) {
        segs.push({ text: tok.trim(), gender: 'neutral', pauseAfterMs: 300 });
      }
    });
    if (segs.length > 0) return segs;
  }

  // Check if line-by-line (A) (B) (C) (D) options exist (Part 1 or Part 2)
  const lines = cleaned.split(/\n+/).map((s) => s.trim()).filter(Boolean);
  if (lines.some((l) => /^\([A-D]\)/.test(l) || /^Q\d+[:.]/.test(l))) {
    const segs: SpeechSegment[] = [];
    lines.forEach((ln) => {
      if (/^Q\d+[:.]/.test(ln)) {
        const qClean = ln.replace(/^Q(\d+)[:.]\s*/, 'Question $1. ');
        segs.push({ text: qClean, gender: 'female', pauseAfterMs: 450 });
      } else if (/\(A\)/.test(ln) && /\(B\)/.test(ln)) {
        const choices = ln.split(/(?=\([A-D]\))/).map((c) => c.trim()).filter(Boolean);
        choices.forEach((ch) => {
          const spoken = ch.replace(/^\(([A-D])\)\s*/, 'Choice $1. ');
          segs.push({ text: spoken, gender: 'male', pauseAfterMs: 450 });
        });
      } else {
        const spoken = ln.replace(/^\(([A-D])\)\s*/, 'Statement $1. ');
        segs.push({ text: spoken, gender: 'neutral', pauseAfterMs: 500 });
      }
    });
    return segs;
  }

  return [{ text: cleaned.replace(/^'+|'+$/g, '').trim(), gender: 'neutral' }];
}
