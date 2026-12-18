import {memo, useCallback, useEffect, useRef, useState} from 'react';
import {
  AVATAR_SECTION_CONFIGS,
  UNIQUE_AVATAR_PRELOAD_URLS,
  type AvatarAnimationState,
  type PortfolioSectionId,
} from '../../data/avatarConfig';
import {useAvatarGuide} from './SectionContextManager';
import {PersonalAvatar} from './PersonalAvatar';
import {getCachedVoiceUrl, synthesizeVoiceClip} from '../../lib/voicePlayer';

interface AvatarControllerProps {
  ready: boolean;
}

export const AvatarController = memo(function AvatarController({
  ready,
}: AvatarControllerProps) {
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
    () => typeof window !== 'undefined' && typeof Audio !== 'undefined'
  );
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [isLoadingVoice, setIsLoadingVoice] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const speechRequestIdRef = useRef(0);
  const idleTimerRef = useRef<number | null>(null);
  const reactionResetTimerRef = useRef<number | null>(null);

  const voiceEnabledRef = useRef(false);
  const isDismissedRef = useRef(false);
  const isBubbleOpenRef = useRef(isBubbleOpen);
  voiceEnabledRef.current = voiceEnabled;
  isDismissedRef.current = isDismissed;
  isBubbleOpenRef.current = isBubbleOpen;

  const sectionConfig = AVATAR_SECTION_CONFIGS[activeSection];
  const currentSpeech = reaction ? reaction.message : sectionConfig.speech;
  const currentLabel = reaction ? reaction.label : sectionConfig.sectionLabel;
  const currentMessageKey = reaction
    ? `reaction-${reaction.id}-${replayCount}`
    : `section-${activeSection}-${replayCount}`;

  const scheduleReturnToIdle = useCallback((durationMs = 4600) => {
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
    }
    idleTimerRef.current = window.setTimeout(() => {
      setAnimationState('idle');
      idleTimerRef.current = null;
    }, durationMs);
  }, []);

  const stopSpeech = useCallback(() => {
    speechRequestIdRef.current += 1;
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.onplay = null;
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsLoadingVoice(false);
    setIsSpeaking(false);
  }, []);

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
            setIsLoadingVoice(false);
            setIsSpeaking(true);
            setAnimationState('talking');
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
          reject(new Error('Audio playback failed.'));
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
    async (text: string, sectionId: PortfolioSectionId) => {
      if (!voiceSupported || typeof window === 'undefined') return;

      stopSpeech();
      setVoiceError(null);

      const requestId = speechRequestIdRef.current;
      const controller = new AbortController();
      abortRef.current = controller;

      const cachedUrl = getCachedVoiceUrl(text, sectionId, 'conversational');
      if (!cachedUrl) {
        setIsLoadingVoice(true);
      }

      try {
        const wavUrl =
          cachedUrl ||
          (await synthesizeVoiceClip({
            text,
            sectionId,
            presetId: 'conversational',
            signal: controller.signal,
          }));

        if (requestId !== speechRequestIdRef.current) return;
        await playAudioUrl(wavUrl, requestId);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (requestId !== speechRequestIdRef.current) return;
        setIsLoadingVoice(false);
        setIsSpeaking(false);
        setVoiceError(
          err instanceof Error && err.message
            ? err.message
            : 'Unable to play voice right now.'
        );
        scheduleReturnToIdle(600);
      }
    },
    [voiceSupported, stopSpeech, playAudioUrl, scheduleReturnToIdle]
  );

  // Warm-cache all 6 avatar poses immediately on mount so the first reveal is never blank
  useEffect(() => {
    for (const url of UNIQUE_AVATAR_PRELOAD_URLS) {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
    }
  }, []);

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
    setVoiceError(null);
    setAnimationState(config.animationState);
    scheduleReturnToIdle(4800);

    if (voiceEnabledRef.current && isBubbleOpenRef.current) {
      void speakText(config.speech, activeSection);
    } else {
      stopSpeech();
    }
  }, [activeSection, visible, scheduleReturnToIdle, speakText, stopSpeech]);

  // Respond subtly to interactive events (e.g., selecting a hobby or opening a project)
  useEffect(() => {
    if (!visible || !reaction || isDismissedRef.current) return;
    setVoiceError(null);
    setAnimationState(reaction.animationState);
    scheduleReturnToIdle(4500);

    if (voiceEnabledRef.current && isBubbleOpenRef.current) {
      void speakText(reaction.message, activeSection);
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
  }, [reaction, visible, activeSection, scheduleReturnToIdle, speakText, clearReaction]);

  // Cleanup timers and audio on unmount
  useEffect(() => {
    return () => {
      if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
      if (reactionResetTimerRef.current !== null) window.clearTimeout(reactionResetTimerRef.current);
      stopSpeech();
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
      void speakText(config.speech, activeSection);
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
        void speakText(currentSpeech, activeSection);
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
        void speakText(currentSpeech, activeSection);
      } else {
        stopSpeech();
        setVoiceError(null);
        scheduleReturnToIdle(800);
      }
      return next;
    });
  }, [voiceSupported, currentSpeech, activeSection, speakText, stopSpeech, scheduleReturnToIdle]);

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
      isLoadingVoice={isLoadingVoice}
      isSpeaking={isSpeaking}
      voiceError={voiceError}
      clickPulseCount={clickPulseCount}
      onAvatarClick={handleAvatarClick}
      onReplay={handleReplay}
      onToggleVoice={handleToggleVoice}
      onToggleBubble={handleToggleBubble}
      onDismiss={handleDismiss}
      onRestore={handleRestore}
    />
  );
});
