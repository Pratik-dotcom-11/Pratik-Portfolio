import {useCallback, useEffect, useRef, useState} from 'react';
import {
  AVATAR_SECTION_CONFIGS,
  type AvatarAnimationState,
  type PortfolioSectionId,
} from '../../data/avatarConfig';
import type {VoiceStylePresetId} from '../../data/voiceConfig';
import {useAvatarGuide} from './SectionContextManager';
import {PersonalAvatar} from './PersonalAvatar';
import {VoiceStudioModal} from './VoiceStudioModal';
import {
  getCachedVoiceUrl,
  synthesizeVoiceClip,
  type VoicePlaybackStatus,
} from '../../lib/voicePlayer';

interface AvatarControllerProps {
  ready: boolean;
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

  const [voiceSupported] = useState<boolean>(
    () => typeof window !== 'undefined' && typeof Audio !== 'undefined'
  );
  const [playbackStatus, setPlaybackStatus] = useState<VoicePlaybackStatus>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<VoiceStylePresetId>('conversational');
  const [voiceStudioOpen, setVoiceStudioOpen] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const speechRequestIdRef = useRef(0);
  const activeClipKeyRef = useRef<string | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const reactionResetTimerRef = useRef<number | null>(null);

  const isDismissedRef = useRef(isDismissed);
  const isMutedRef = useRef(isMuted);
  isDismissedRef.current = isDismissed;
  isMutedRef.current = isMuted;

  const sectionConfig = AVATAR_SECTION_CONFIGS[activeSection];
  const currentSpeech = reaction ? reaction.message : sectionConfig.speech;
  const currentLabel = reaction ? reaction.label : sectionConfig.sectionLabel;
  const currentMessageKey = reaction
    ? `reaction-${reaction.id}-${replayCount}`
    : `section-${activeSection}-${replayCount}`;

  const isSpeaking = playbackStatus === 'playing' && !isMuted;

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
      audioRef.current.onpause = null;
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    activeClipKeyRef.current = null;
    setPlaybackStatus('idle');
  }, []);

  const playSpeechClip = useCallback(
    async (
      text: string,
      sectionId: PortfolioSectionId,
      presetId: VoiceStylePresetId,
      options?: {restart?: boolean}
    ) => {
      if (!voiceSupported || typeof window === 'undefined') return;

      const restart = Boolean(options?.restart);
      const clipKey = `${sectionId}|${presetId}|${text.trim()}`;

      // Resume seamlessly if paused on the exact same speech clip
      if (
        !restart &&
        playbackStatus === 'paused' &&
        audioRef.current &&
        activeClipKeyRef.current === clipKey
      ) {
        if (isMutedRef.current) {
          setIsMuted(false);
          audioRef.current.muted = false;
        }
        try {
          setVoiceError(null);
          await audioRef.current.play();
        } catch {
          setPlaybackStatus('error');
          setVoiceError('Playback could not resume. Please tap Play again.');
        }
        return;
      }

      stopSpeech();
      setVoiceError(null);

      if (isMutedRef.current) {
        setIsMuted(false);
      }

      const controller = new AbortController();
      abortRef.current = controller;
      const requestId = speechRequestIdRef.current;

      const cachedUrl = getCachedVoiceUrl(text, sectionId, presetId);
      if (!cachedUrl) {
        setPlaybackStatus('loading');
      }

      try {
        const wavUrl =
          cachedUrl ||
          (await synthesizeVoiceClip({
            text,
            sectionId,
            presetId,
            signal: controller.signal,
          }));

        if (requestId !== speechRequestIdRef.current) return;

        const audio = new Audio(wavUrl);
        audio.preload = 'auto';
        audio.muted = false;
        audioRef.current = audio;
        activeClipKeyRef.current = clipKey;

        audio.onplay = () => {
          if (requestId === speechRequestIdRef.current) {
            if (idleTimerRef.current !== null) {
              window.clearTimeout(idleTimerRef.current);
              idleTimerRef.current = null;
            }
            setPlaybackStatus('playing');
            setAnimationState('talking');
          }
        };

        audio.onpause = () => {
          if (requestId === speechRequestIdRef.current && !audio.ended) {
            setPlaybackStatus('paused');
            scheduleReturnToIdle(700);
          }
        };

        audio.onended = () => {
          if (audioRef.current === audio) {
            audioRef.current = null;
            activeClipKeyRef.current = null;
          }
          if (requestId === speechRequestIdRef.current) {
            setPlaybackStatus('idle');
            scheduleReturnToIdle(1000);
          }
        };

        audio.onerror = () => {
          if (audioRef.current === audio) {
            audioRef.current = null;
            activeClipKeyRef.current = null;
          }
          if (requestId === speechRequestIdRef.current) {
            setPlaybackStatus('error');
            setVoiceError('Unable to play generated audio.');
            setAnimationState('idle');
          }
        };

        await audio.play();
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (requestId !== speechRequestIdRef.current) return;
        const message =
          err instanceof Error && err.message
            ? err.message
            : 'Unable to prepare Pratik’s voice right now.';
        setPlaybackStatus('error');
        setVoiceError(message);
        setAnimationState('idle');
      }
    },
    [playbackStatus, scheduleReturnToIdle, stopSpeech, voiceSupported]
  );

  // Reveal avatar smoothly after the branded intro + hero entrance settle (never auto-plays audio)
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

  // Update visual pose & captions on section change and stop any active audio cleanly
  useEffect(() => {
    if (!visible || isDismissedRef.current) return;
    stopSpeech();
    setVoiceError(null);
    const config = AVATAR_SECTION_CONFIGS[activeSection];
    setAnimationState(config.animationState);
    scheduleReturnToIdle(4800);
  }, [activeSection, visible, scheduleReturnToIdle, stopSpeech]);

  // Update visual pose & captions subtly on interactive reactions without auto-playing audio
  useEffect(() => {
    if (!visible || !reaction || isDismissedRef.current) return;
    stopSpeech();
    setVoiceError(null);
    setAnimationState(reaction.animationState);
    scheduleReturnToIdle(4500);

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
  }, [reaction, visible, scheduleReturnToIdle, stopSpeech, clearReaction]);

  // Cleanup timers and audio on unmount
  useEffect(() => {
    return () => {
      if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
      if (reactionResetTimerRef.current !== null) {
        window.clearTimeout(reactionResetTimerRef.current);
      }
      stopSpeech();
    };
  }, [stopSpeech]);

  const handlePlayPause = useCallback(() => {
    if (playbackStatus === 'playing' && audioRef.current) {
      audioRef.current.pause();
      return;
    }
    if (playbackStatus === 'loading') {
      stopSpeech();
      scheduleReturnToIdle(400);
      return;
    }
    void playSpeechClip(currentSpeech, activeSection, activePreset, {restart: false});
  }, [
    activePreset,
    activeSection,
    currentSpeech,
    playbackStatus,
    playSpeechClip,
    scheduleReturnToIdle,
    stopSpeech,
  ]);

  const handleReplay = useCallback(() => {
    clearReaction();
    const config = AVATAR_SECTION_CONFIGS[activeSection];
    setIsBubbleOpen(true);
    setReplayCount((prev) => prev + 1);
    setClickPulseCount((prev) => prev + 1);
    setAnimationState(config.animationState);
    void playSpeechClip(config.speech, activeSection, activePreset, {restart: true});
  }, [activePreset, activeSection, clearReaction, playSpeechClip]);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (audioRef.current) {
        audioRef.current.muted = next;
      }
      return next;
    });
  }, []);

  const handleAvatarClick = useCallback(() => {
    setClickPulseCount((prev) => prev + 1);
    const config = AVATAR_SECTION_CONFIGS[activeSection];
    if (!isBubbleOpen) {
      setIsBubbleOpen(true);
      setAnimationState(config.animationState);
      scheduleReturnToIdle(4800);
      return;
    }
    clearReaction();
    setReplayCount((prev) => prev + 1);
    setAnimationState(config.animationState);
    scheduleReturnToIdle(4800);
  }, [activeSection, clearReaction, isBubbleOpen, scheduleReturnToIdle]);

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

  const handleOpenVoiceStudio = useCallback(() => {
    stopSpeech();
    setVoiceStudioOpen(true);
  }, [stopSpeech]);

  const handleSelectPreset = useCallback(
    (presetId: VoiceStylePresetId) => {
      stopSpeech();
      setActivePreset(presetId);
    },
    [stopSpeech]
  );

  return (
    <>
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
        playbackStatus={playbackStatus}
        isMuted={isMuted}
        voiceError={voiceError}
        isSpeaking={isSpeaking}
        clickPulseCount={clickPulseCount}
        onAvatarClick={handleAvatarClick}
        onPlayPause={handlePlayPause}
        onReplay={handleReplay}
        onToggleMute={handleToggleMute}
        onOpenVoiceStudio={handleOpenVoiceStudio}
        onToggleBubble={handleToggleBubble}
        onDismiss={handleDismiss}
        onRestore={handleRestore}
      />

      <VoiceStudioModal
        open={voiceStudioOpen}
        activePreset={activePreset}
        onSelectPreset={handleSelectPreset}
        onClose={() => setVoiceStudioOpen(false)}
      />
    </>
  );
}
