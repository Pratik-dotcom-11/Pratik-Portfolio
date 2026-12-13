import {useCallback, useEffect, useRef, useState} from 'react';
import {
  AVATAR_SECTION_CONFIGS,
  type AvatarAnimationState,
  type PortfolioSectionId,
} from '../../data/avatarConfig';
import {useAvatarGuide} from './SectionContextManager';
import {PersonalAvatar} from './PersonalAvatar';

interface AvatarControllerProps {
  ready: boolean;
}

const KNOWN_MALE_VOICE_RE =
  /\b(male|man|prabhat|rishi|ravi|arjun|madhur|neel|kabir|daniel|alex|david|mark|george|ryan|oliver|thomas|guy|andrew|brian|christopher|eric|roger|steffan|davis|tony|jason|aaron|arthur|richard|james|liam|william|reid|alfie|noah|fred|lee)\b/i;

const KNOWN_FEMALE_VOICE_RE =
  /\b(female|woman|girl|samantha|victoria|karen|moira|tessa|veena|fiona|kate|serena|allison|ava|susan|zoe|zira|hazel|heera|neerja|swara|aria|jenny|ana|michelle|emma|sonia|libby|maisie|clara|molly|natasha|siri|kathy|princess|lekha|isha)\b/i;

function isFemaleVoice(voice: SpeechSynthesisVoice): boolean {
  const name = voice.name.trim();
  return KNOWN_FEMALE_VOICE_RE.test(name) || /^google us english$/i.test(name);
}

function getPreferredMaleEnglishVoice(
  availableVoices?: SpeechSynthesisVoice[]
): {voice: SpeechSynthesisVoice | null; isExplicitMale: boolean} {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return {voice: null, isExplicitMale: false};
  }
  const voices = availableVoices?.length
    ? availableVoices
    : window.speechSynthesis.getVoices();
  if (!voices.length) return {voice: null, isExplicitMale: false};

  const englishVoices = voices.filter((v) => /^en([-_]|$)/i.test(v.lang));
  const pool = englishVoices.length ? englishVoices : voices;

  const enInMale = pool.find(
    (v) => /^en[-_]in/i.test(v.lang) && KNOWN_MALE_VOICE_RE.test(v.name) && !isFemaleVoice(v)
  );
  if (enInMale) return {voice: enInMale, isExplicitMale: true};

  const naturalMale = pool.find(
    (v) =>
      KNOWN_MALE_VOICE_RE.test(v.name) &&
      !isFemaleVoice(v) &&
      /natural|google|online|neural|enhanced|premium/i.test(v.name)
  );
  if (naturalMale) return {voice: naturalMale, isExplicitMale: true};

  const anyMale = pool.find((v) => KNOWN_MALE_VOICE_RE.test(v.name) && !isFemaleVoice(v));
  if (anyMale) return {voice: anyMale, isExplicitMale: true};

  const nonFemaleEnIn = pool.find(
    (v) => /^en[-_]in/i.test(v.lang) && !isFemaleVoice(v)
  );
  if (nonFemaleEnIn) return {voice: nonFemaleEnIn, isExplicitMale: false};

  const nonFemale = pool.find((v) => !isFemaleVoice(v));
  if (nonFemale) return {voice: nonFemale, isExplicitMale: false};

  return {voice: pool[0] || null, isExplicitMale: false};
}

function base64ToWavUrl(base64Audio: string): string {
  const binary = window.atob(base64Audio);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], {type: 'audio/wav'});
  return URL.createObjectURL(blob);
}

export function AvatarController({ready}: AvatarControllerProps) {
  const {activeSection, reaction, clearReaction} = useAvatarGuide();

  const [visible, setVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [isBubbleOpen, setIsBubbleOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth >= 1024;
  });
  const [animationState, setAnimationState] = useState<AvatarAnimationState>('greeting');
  const [replayCount, setReplayCount] = useState(0);
  const [clickPulseCount, setClickPulseCount] = useState(0);

  // Opt-in voice narration (never auto-plays without visitor interaction)
  const [voiceSupported] = useState<boolean>(
    () =>
      typeof window !== 'undefined' &&
      (typeof Audio !== 'undefined' || 'speechSynthesis' in window)
  );
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ttsBlobCacheRef = useRef<Map<string, string>>(new Map());
  const speechRequestIdRef = useRef(0);
  const idleTimerRef = useRef<number | null>(null);
  const reactionResetTimerRef = useRef<number | null>(null);
  const voiceEnabledRef = useRef(false);
  const isDismissedRef = useRef(false);
  const isBubbleOpenRef = useRef(isBubbleOpen);
  voiceEnabledRef.current = voiceEnabled;
  isDismissedRef.current = isDismissed;
  isBubbleOpenRef.current = isBubbleOpen;

  // Populate browser speech synthesis voices for offline/fallback mode
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length) {
        voicesRef.current = list;
      }
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, []);

  const sectionConfig = AVATAR_SECTION_CONFIGS[activeSection];
  const currentSpeech = reaction ? reaction.message : sectionConfig.speech;
  const currentLabel = reaction ? reaction.label : sectionConfig.sectionLabel;
  const currentMessageKey = reaction
    ? `reaction-${reaction.id}-${replayCount}`
    : `section-${activeSection}-${replayCount}`;

  const stopSpeech = useCallback(() => {
    speechRequestIdRef.current += 1;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const scheduleReturnToIdle = useCallback((durationMs = 4600) => {
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
    }
    idleTimerRef.current = window.setTimeout(() => {
      setAnimationState('idle');
      idleTimerRef.current = null;
    }, durationMs);
  }, []);

  const speakFallbackWebSpeech = useCallback(
    (text: string, requestId: number) => {
      if (
        typeof window === 'undefined' ||
        !('speechSynthesis' in window) ||
        requestId !== speechRequestIdRef.current
      ) {
        setIsSpeaking(false);
        return;
      }

      window.speechSynthesis.cancel();
      const {voice, isExplicitMale} = getPreferredMaleEnglishVoice(voicesRef.current);
      const utterance = new SpeechSynthesisUtterance(text);

      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      } else {
        utterance.lang = 'en-IN';
      }

      // Heavier male register fallback if browser doesn't expose an explicit male voice
      utterance.pitch = isExplicitMale ? 0.8 : 0.56;
      utterance.rate = isExplicitMale ? 0.96 : 0.94;

      utterance.onstart = () => {
        if (requestId === speechRequestIdRef.current) {
          setIsSpeaking(true);
        }
      };
      utterance.onend = () => {
        if (requestId === speechRequestIdRef.current) {
          setIsSpeaking(false);
          scheduleReturnToIdle(1200);
        }
      };
      utterance.onerror = () => {
        if (requestId === speechRequestIdRef.current) {
          setIsSpeaking(false);
        }
      };

      window.speechSynthesis.speak(utterance);
    },
    [scheduleReturnToIdle]
  );

  const playAudioUrl = useCallback(
    (url: string, requestId: number): Promise<void> => {
      return new Promise((resolve, reject) => {
        if (requestId !== speechRequestIdRef.current) {
          resolve();
          return;
        }

        const audio = new Audio(url);
        audioRef.current = audio;
        audio.preload = 'auto';

        audio.onplay = () => {
          if (requestId === speechRequestIdRef.current) {
            setIsSpeaking(true);
          }
        };
        audio.onended = () => {
          if (audioRef.current === audio) {
            audioRef.current = null;
          }
          if (requestId === speechRequestIdRef.current) {
            setIsSpeaking(false);
            scheduleReturnToIdle(1200);
          }
          resolve();
        };
        audio.onerror = () => {
          if (audioRef.current === audio) {
            audioRef.current = null;
          }
          reject(new Error('Audio playback failed'));
        };

        const playPromise = audio.play();
        if (playPromise) {
          playPromise.catch((err) => {
            if (audioRef.current === audio) {
              audioRef.current = null;
            }
            reject(err);
          });
        }
      });
    },
    [scheduleReturnToIdle]
  );

  const speakText = useCallback(
    async (text: string) => {
      if (!voiceSupported || typeof window === 'undefined') return;

      stopSpeech();
      const requestId = speechRequestIdRef.current;

      const cachedUrl = ttsBlobCacheRef.current.get(text);
      if (cachedUrl) {
        try {
          await playAudioUrl(cachedUrl, requestId);
          return;
        } catch {
          // Fall through to re-fetch or fallback
        }
      }

      try {
        setIsSpeaking(true);
        const res = await fetch('/api/avatar/tts', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({text}),
        });

        if (requestId !== speechRequestIdRef.current) return;

        if (!res.ok) {
          throw new Error(`TTS HTTP ${res.status}`);
        }

        const payload = (await res.json()) as {
          ok?: boolean;
          audioBase64?: string;
        };
        if (!payload?.ok || !payload.audioBase64) {
          throw new Error('Missing audio payload');
        }

        if (requestId !== speechRequestIdRef.current) return;

        const wavUrl = base64ToWavUrl(payload.audioBase64);
        ttsBlobCacheRef.current.set(text, wavUrl);
        await playAudioUrl(wavUrl, requestId);
      } catch {
        if (requestId !== speechRequestIdRef.current) return;
        speakFallbackWebSpeech(text, requestId);
      }
    },
    [voiceSupported, stopSpeech, playAudioUrl, speakFallbackWebSpeech]
  );

  // Reveal avatar smoothly after the branded intro + hero entrance settle
  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => {
      setVisible(true);
      setAnimationState(AVATAR_SECTION_CONFIGS[activeSection].animationState);
      scheduleReturnToIdle(5200);
    }, 650);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  // Respond when active section changes
  useEffect(() => {
    if (!visible || isDismissedRef.current) return;
    const config = AVATAR_SECTION_CONFIGS[activeSection];
    setAnimationState(config.animationState);
    scheduleReturnToIdle(4800);

    if (voiceEnabledRef.current && isBubbleOpenRef.current) {
      void speakText(config.speech);
    } else {
      stopSpeech();
    }
  }, [activeSection, visible, scheduleReturnToIdle, speakText, stopSpeech]);

  // Respond subtly to interactive events (e.g., selecting a hobby or opening a project)
  useEffect(() => {
    if (!visible || !reaction || isDismissedRef.current) return;
    setAnimationState(reaction.animationState);
    scheduleReturnToIdle(4500);

    if (voiceEnabledRef.current && isBubbleOpenRef.current) {
      void speakText(reaction.message);
    }

    if (reactionResetTimerRef.current !== null) {
      window.clearTimeout(reactionResetTimerRef.current);
    }
    reactionResetTimerRef.current = window.setTimeout(() => {
      clearReaction();
      reactionResetTimerRef.current = null;
    }, 8500);

    return () => {
      if (reactionResetTimerRef.current !== null) {
        window.clearTimeout(reactionResetTimerRef.current);
      }
    };
  }, [reaction, visible, scheduleReturnToIdle, speakText, clearReaction]);

  // Cleanup timers, audio, and cached Blob URLs on unmount
  useEffect(() => {
    const cache = ttsBlobCacheRef.current;
    return () => {
      if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
      if (reactionResetTimerRef.current !== null) window.clearTimeout(reactionResetTimerRef.current);
      stopSpeech();
      for (const url of cache.values()) {
        URL.revokeObjectURL(url);
      }
      cache.clear();
    };
  }, [stopSpeech]);

  const handleReplay = useCallback(() => {
    clearReaction();
    const config = AVATAR_SECTION_CONFIGS[activeSection];
    setIsBubbleOpen(true);
    setReplayCount((prev) => prev + 1);
    setClickPulseCount((prev) => prev + 1);
    setAnimationState(config.animationState);
    scheduleReturnToIdle(4800);

    if (voiceEnabledRef.current) {
      void speakText(config.speech);
    }
  }, [activeSection, clearReaction, scheduleReturnToIdle, speakText]);

  const handleAvatarClick = useCallback(() => {
    setClickPulseCount((prev) => prev + 1);
    if (!isBubbleOpen) {
      setIsBubbleOpen(true);
      const config = AVATAR_SECTION_CONFIGS[activeSection];
      setAnimationState(config.animationState);
      scheduleReturnToIdle(4800);
      if (voiceEnabledRef.current) {
        void speakText(currentSpeech);
      }
      return;
    }
    handleReplay();
  }, [isBubbleOpen, activeSection, currentSpeech, handleReplay, scheduleReturnToIdle, speakText]);

  const handleToggleVoice = useCallback(() => {
    if (!voiceSupported) return;
    setVoiceEnabled((prev) => {
      const next = !prev;
      if (next) {
        setAnimationState('talking');
        void speakText(currentSpeech);
      } else {
        stopSpeech();
        scheduleReturnToIdle(800);
      }
      return next;
    });
  }, [voiceSupported, currentSpeech, speakText, stopSpeech, scheduleReturnToIdle]);

  const handleToggleBubble = useCallback(() => {
    setIsBubbleOpen((prev) => {
      const next = !prev;
      if (!next) {
        stopSpeech();
        setAnimationState('idle');
      } else {
        const config = AVATAR_SECTION_CONFIGS[activeSection];
        setAnimationState(config.animationState);
        scheduleReturnToIdle(4500);
      }
      return next;
    });
  }, [activeSection, stopSpeech, scheduleReturnToIdle]);

  const handleDismiss = useCallback(() => {
    stopSpeech();
    setIsDismissed(true);
    setAnimationState('idle');
  }, [stopSpeech]);

  const handleRestore = useCallback(() => {
    setIsDismissed(false);
    setIsBubbleOpen(true);
    const config = AVATAR_SECTION_CONFIGS[activeSection];
    setAnimationState(config.animationState);
    scheduleReturnToIdle(4800);
  }, [activeSection, scheduleReturnToIdle]);

  const handleActionClick = useCallback(() => {
    const targetId: PortfolioSectionId | undefined = sectionConfig.action?.targetId;
    if (!targetId) return;
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  }, [sectionConfig.action]);

  return (
    <PersonalAvatar
      visible={visible}
      isDismissed={isDismissed}
      isBubbleOpen={isBubbleOpen}
      animationState={animationState}
      messageKey={currentMessageKey}
      sectionLabel={currentLabel}
      speech={currentSpeech}
      actionLabel={reaction ? undefined : sectionConfig.action?.label}
      onActionClick={reaction ? undefined : handleActionClick}
      voiceSupported={voiceSupported}
      voiceEnabled={voiceEnabled}
      isSpeaking={isSpeaking}
      clickPulseCount={clickPulseCount}
      onAvatarClick={handleAvatarClick}
      onReplay={handleReplay}
      onToggleVoice={handleToggleVoice}
      onToggleBubble={handleToggleBubble}
      onDismiss={handleDismiss}
      onRestore={handleRestore}
    />
  );
}
