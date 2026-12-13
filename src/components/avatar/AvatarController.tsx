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

function getPreferredEnglishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const preferredOrder = [
    (v: SpeechSynthesisVoice) => /en-IN/i.test(v.lang),
    (v: SpeechSynthesisVoice) => /en/i.test(v.lang) && /natural|google|samantha|daniel|aria/i.test(v.name),
    (v: SpeechSynthesisVoice) => /en-US|en-GB/i.test(v.lang),
    (v: SpeechSynthesisVoice) => /en/i.test(v.lang),
  ];

  for (const matcher of preferredOrder) {
    const match = voices.find(matcher);
    if (match) return match;
  }

  return voices[0] || null;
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
    () => typeof window !== 'undefined' && 'speechSynthesis' in window
  );
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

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

  const stopSpeech = useCallback(() => {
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

  const speakText = useCallback(
    (text: string) => {
      if (!voiceSupported || typeof window === 'undefined') return;
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-IN';
      utterance.rate = 1.02;
      utterance.pitch = 1.0;
      const preferredVoice = getPreferredEnglishVoice();
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
      };
      utterance.onend = () => {
        setIsSpeaking(false);
        scheduleReturnToIdle(1200);
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
      };

      window.speechSynthesis.speak(utterance);
    },
    [voiceSupported, scheduleReturnToIdle]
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
      speakText(config.speech);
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
      speakText(reaction.message);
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

  // Cleanup timers and speech synthesis on unmount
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
      speakText(config.speech);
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
        speakText(currentSpeech);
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
        speakText(currentSpeech);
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
