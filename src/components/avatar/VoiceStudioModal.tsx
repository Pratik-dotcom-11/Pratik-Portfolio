import {useCallback, useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {
  AlertCircle,
  AudioLines,
  Check,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {AVATAR_SECTION_CONFIGS, PORTFOLIO_SECTION_ORDER} from '../../data/avatarConfig';
import {
  PRATIK_VOICE_IDENTITY,
  VOICE_EVALUATION_SCRIPT,
  VOICE_SECTION_EXPRESSIONS,
  VOICE_STYLE_PRESETS,
  type VoiceDeliveryContextId,
  type VoiceStylePresetId,
} from '../../data/voiceConfig';
import {
  formatAudioTime,
  getCachedVoiceUrl,
  synthesizeVoiceClip,
  type VoicePlaybackStatus,
} from '../../lib/voicePlayer';

interface VoiceStudioModalProps {
  open: boolean;
  activePreset: VoiceStylePresetId;
  onSelectPreset: (presetId: VoiceStylePresetId) => void;
  onClose: () => void;
}

interface ActiveTrack {
  id: string;
  label: string;
  contextId: VoiceDeliveryContextId;
  presetId: VoiceStylePresetId;
  text: string;
}

const SAMPLE_TRACK_ID = 'evaluation-sample';

export function VoiceStudioModal({
  open,
  activePreset,
  onSelectPreset,
  onClose,
}: VoiceStudioModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  const [auditionPreset, setAuditionPreset] = useState<VoiceStylePresetId>(activePreset);
  const [activeTrack, setActiveTrack] = useState<ActiveTrack>({
    id: SAMPLE_TRACK_ID,
    label: 'Complete Evaluation Script',
    contextId: 'sample',
    presetId: activePreset,
    text: VOICE_EVALUATION_SCRIPT,
  });
  const [status, setStatus] = useState<VoicePlaybackStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;

  const stopStudioAudio = useCallback(() => {
    requestIdRef.current += 1;
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.onplay = null;
      audioRef.current.onpause = null;
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.ontimeupdate = null;
      audioRef.current.onloadedmetadata = null;
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setStatus('idle');
    setCurrentTime(0);
  }, []);

  // Sync preset selection when modal opens & manage focus/scroll lock
  useEffect(() => {
    if (!open) return;

    setAuditionPreset(activePreset);
    setErrorMessage(null);
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const raf = requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      stopStudioAudio();
      lastFocusedRef.current?.focus();
    };
  }, [open, activePreset, onClose, stopStudioAudio]);

  const playTrack = useCallback(
    async (track: ActiveTrack, options?: {restart?: boolean}) => {
      const restart = Boolean(options?.restart);
      const isSameTrack =
        activeTrack.id === track.id &&
        activeTrack.contextId === track.contextId &&
        activeTrack.presetId === track.presetId &&
        activeTrack.text === track.text;

      if (!restart && isSameTrack && audioRef.current) {
        if (status === 'playing') {
          audioRef.current.pause();
          return;
        }
        if (status === 'paused') {
          if (isMutedRef.current) {
            setIsMuted(false);
            audioRef.current.muted = false;
          }
          try {
            await audioRef.current.play();
          } catch {
            setStatus('error');
            setErrorMessage('Browser blocked audio playback. Please try again.');
          }
          return;
        }
      }

      stopStudioAudio();
      setActiveTrack(track);
      setErrorMessage(null);
      setDuration(0);
      setCurrentTime(0);

      if (isMutedRef.current) {
        setIsMuted(false);
      }

      const controller = new AbortController();
      abortRef.current = controller;
      const requestId = requestIdRef.current;

      const cached = getCachedVoiceUrl(track.text, track.contextId, track.presetId);
      if (!cached) {
        setStatus('loading');
      }

      try {
        const wavUrl =
          cached ||
          (await synthesizeVoiceClip({
            text: track.text,
            sectionId: track.contextId,
            presetId: track.presetId,
            signal: controller.signal,
          }));

        if (requestId !== requestIdRef.current) return;

        const audio = new Audio(wavUrl);
        audio.preload = 'auto';
        audio.muted = false;
        audioRef.current = audio;

        audio.onloadedmetadata = () => {
          if (requestId === requestIdRef.current && Number.isFinite(audio.duration)) {
            setDuration(audio.duration);
          }
        };
        audio.ontimeupdate = () => {
          if (requestId === requestIdRef.current) {
            setCurrentTime(audio.currentTime);
            if (Number.isFinite(audio.duration) && audio.duration > 0) {
              setDuration(audio.duration);
            }
          }
        };
        audio.onplay = () => {
          if (requestId === requestIdRef.current) {
            setStatus('playing');
          }
        };
        audio.onpause = () => {
          if (requestId === requestIdRef.current && !audio.ended) {
            setStatus('paused');
          }
        };
        audio.onended = () => {
          if (requestId === requestIdRef.current) {
            setCurrentTime(audio.duration || 0);
            setStatus('idle');
            audioRef.current = null;
          }
        };
        audio.onerror = () => {
          if (requestId === requestIdRef.current) {
            setStatus('error');
            setErrorMessage('Unable to decode generated WAV audio.');
            audioRef.current = null;
          }
        };

        await audio.play();
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (requestId !== requestIdRef.current) return;
        const message =
          err instanceof Error && err.message
            ? err.message
            : 'Unable to synthesize sample audio right now.';
        setStatus('error');
        setErrorMessage(message);
      }
    },
    [activeTrack, status, stopStudioAudio]
  );

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (audioRef.current) {
        audioRef.current.muted = next;
      }
      return next;
    });
  }, []);

  const handleSeek = useCallback((nextTime: number) => {
    if (!audioRef.current || !Number.isFinite(nextTime)) return;
    audioRef.current.currentTime = nextTime;
    setCurrentTime(nextTime);
  }, []);

  const handlePlaySample = useCallback(() => {
    void playTrack({
      id: SAMPLE_TRACK_ID,
      label: 'Complete Evaluation Script',
      contextId: 'sample',
      presetId: auditionPreset,
      text: VOICE_EVALUATION_SCRIPT,
    });
  }, [auditionPreset, playTrack]);

  const handleReplayActive = useCallback(() => {
    void playTrack(
      {
        ...activeTrack,
        presetId: auditionPreset,
      },
      {restart: true}
    );
  }, [activeTrack, auditionPreset, playTrack]);

  const handlePresetSwitch = useCallback(
    (presetId: VoiceStylePresetId) => {
      setAuditionPreset(presetId);
      onSelectPreset(presetId);
      if (status === 'playing' || status === 'paused' || status === 'loading') {
        stopStudioAudio();
      }
    },
    [onSelectPreset, status, stopStudioAudio]
  );

  const isSampleSelected = activeTrack.id === SAMPLE_TRACK_ID;
  const isSamplePlaying = isSampleSelected && status === 'playing';
  const isSamplePaused = isSampleSelected && status === 'paused';
  const isSampleLoading = isSampleSelected && status === 'loading';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.16}}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171626]/65 backdrop-blur-xs p-2.5 sm:p-5"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="voice-studio-title"
            initial={{opacity: 0, scale: 0.96, y: 12}}
            animate={{opacity: 1, scale: 1, y: 0}}
            exit={{opacity: 0, scale: 0.96, y: 12}}
            transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
            onClick={(e) => e.stopPropagation()}
            className="relative flex w-full max-w-4xl max-h-[90dvh] flex-col overflow-hidden rounded-2xl border border-[#E8E5EE] bg-white shadow-[0_36px_90px_-18px_rgba(23,22,38,0.42)]"
          >
            {/* Header Bar */}
            <div className="flex items-center justify-between gap-3 border-b border-[#E8E5EE] bg-white px-4 py-3.5 sm:px-6 sm:py-4 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#B6A7FF]/45 bg-gradient-to-br from-[#F1EEFF] to-[#FDF0F5] text-[#6455E8]">
                  <AudioLines className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3
                    id="voice-studio-title"
                    className="font-display text-base sm:text-lg font-semibold text-[#171626] truncate"
                  >
                    {PRATIK_VOICE_IDENTITY.speakerName} — Voice Studio
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[#5F5D73] truncate">
                    {PRATIK_VOICE_IDENTITY.voiceTypeLabel} · {PRATIK_VOICE_IDENTITY.accentLabel}
                  </p>
                </div>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close Voice Studio"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E8E5EE] bg-[#F8F7FA] text-[#5F5D73] hover:text-[#171626] hover:border-[#6455E8]/45 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto bg-[#F8F7FA] p-4 sm:p-6 space-y-6">
              {/* Primary Evaluation Script Card */}
              <section
                aria-labelledby="evaluation-script-heading"
                className="rounded-2xl border border-[#E8E5EE] bg-white p-4 sm:p-6 shadow-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[#E8E5EE]">
                  <div>
                    <h4
                      id="evaluation-script-heading"
                      className="font-display text-base sm:text-lg font-semibold text-[#171626]"
                    >
                      Portfolio Voice Sample Script
                    </h4>
                    <p className="mt-0.5 text-xs text-[#5F5D73]">
                      Audition the complete 5-paragraph introduction to check tone, pacing, and pronunciation of Pratik Ghosh.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handlePlaySample}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6455E8] to-[#D6336C] hover:brightness-105 active:scale-[0.98] px-4 py-2.5 min-h-[42px] text-xs sm:text-sm font-semibold text-white transition-all cursor-pointer whitespace-nowrap shadow-[0_10px_22px_-6px_rgba(100,85,232,0.34)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
                    >
                      {isSampleLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          <span>Generating Sample...</span>
                        </>
                      ) : isSamplePlaying ? (
                        <>
                          <Pause className="h-4 w-4" aria-hidden="true" />
                          <span>Pause Sample</span>
                        </>
                      ) : isSamplePaused ? (
                        <>
                          <Play className="h-4 w-4" aria-hidden="true" />
                          <span>Resume Sample</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4" aria-hidden="true" />
                          <span>Generate &amp; Play Sample</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleReplayActive}
                      disabled={status === 'loading'}
                      aria-label="Replay active clip"
                      title="Replay"
                      className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-xl border border-[#E8E5EE] bg-[#F8F7FA] text-[#5F5D73] hover:text-[#6455E8] hover:border-[#6455E8]/45 disabled:opacity-45 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleMute}
                      aria-pressed={isMuted}
                      aria-label={isMuted ? 'Unmute studio audio' : 'Mute studio audio'}
                      title={isMuted ? 'Unmute' : 'Mute'}
                      className={`inline-flex h-[42px] w-[42px] items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                        isMuted
                          ? 'border-[#D6336C]/40 bg-[#FDF0F5] text-[#D6336C]'
                          : 'border-[#E8E5EE] bg-[#F8F7FA] text-[#5F5D73] hover:text-[#6455E8] hover:border-[#6455E8]/45'
                      }`}
                    >
                      {isMuted ? (
                        <VolumeX className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Verbatim 5-paragraph evaluation script */}
                <div className="mt-4 rounded-xl border border-[#E8E5EE] bg-[#F8F7FA] p-4 sm:p-5 space-y-3 text-sm sm:text-[15px] leading-[1.68] text-[#171626]">
                  {VOICE_EVALUATION_SCRIPT.split('\n\n').map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>

                {/* Audio Scrubber & Active Status */}
                <div className="mt-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-3 text-xs text-[#5F5D73]">
                    <span className="truncate font-medium text-[#171626]">
                      {status === 'loading'
                        ? `Preparing "${activeTrack.label}"...`
                        : status === 'playing'
                          ? `Playing: ${activeTrack.label}`
                          : status === 'paused'
                            ? `Paused: ${activeTrack.label}`
                            : `Ready: ${activeTrack.label}`}
                    </span>
                    <span className="tabular-nums shrink-0 font-medium">
                      {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
                    </span>
                  </div>

                  <input
                    type="range"
                    min={0}
                    max={duration > 0 ? duration : 1}
                    step={0.1}
                    value={Math.min(currentTime, duration > 0 ? duration : 1)}
                    disabled={duration <= 0}
                    onChange={(e) => handleSeek(Number(e.target.value))}
                    aria-label="Audio playback progress"
                    className="w-full accent-[#6455E8] cursor-pointer disabled:cursor-default disabled:opacity-50"
                  />

                  {errorMessage && (
                    <div
                      role="alert"
                      className="mt-1 flex items-center justify-between gap-3 rounded-xl border border-[#D6336C]/25 bg-[#FDF0F5] px-3.5 py-2.5 text-xs text-[#9E1C4B]"
                    >
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{errorMessage}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => void playTrack(activeTrack, {restart: true})}
                        className="font-semibold underline underline-offset-2 hover:text-[#171626] cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Retry
                      </button>
                    </div>
                  )}
                </div>
              </section>

              {/* Compare Delivery Cadence Presets (Same Speaker Identity) */}
              <section
                aria-labelledby="delivery-compare-heading"
                className="rounded-2xl border border-[#E8E5EE] bg-white p-4 sm:p-6 shadow-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-[#E8E5EE]">
                  <div>
                    <h4
                      id="delivery-compare-heading"
                      className="font-display text-base font-semibold text-[#171626]"
                    >
                      Compare Delivery Cadence
                    </h4>
                    <p className="mt-0.5 text-xs text-[#5F5D73]">
                      Both presets preserve the exact same adult male Indian English speaker; select your preferred live pacing.
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(Object.keys(VOICE_STYLE_PRESETS) as VoiceStylePresetId[]).map((presetKey) => {
                    const preset = VOICE_STYLE_PRESETS[presetKey];
                    const isSelected = auditionPreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handlePresetSwitch(preset.id)}
                        className={`text-left rounded-xl border p-4 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8] ${
                          isSelected
                            ? 'border-[#6455E8] bg-[#F1EEFF]/55'
                            : 'border-[#E8E5EE] bg-[#F8F7FA] hover:border-[#6455E8]/45 hover:bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#171626]">
                            {preset.label}
                          </span>
                          {isSelected && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6455E8]">
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              Active
                            </span>
                          )}
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#5F5D73]">
                          {preset.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Section-Specific Expression Consistency Tester */}
              <section
                aria-labelledby="section-expressions-heading"
                className="rounded-2xl border border-[#E8E5EE] bg-white p-4 sm:p-6 shadow-xs"
              >
                <div className="pb-4 border-b border-[#E8E5EE]">
                  <h4
                    id="section-expressions-heading"
                    className="font-display text-base font-semibold text-[#171626]"
                  >
                    Section Expressions Audition
                  </h4>
                  <p className="mt-0.5 text-xs text-[#5F5D73]">
                    Preview how Pratik adapts subtle vocal expression across every portfolio section without changing speaker identity.
                  </p>
                </div>

                <div className="mt-4 divide-y divide-[#E8E5EE]">
                  {PORTFOLIO_SECTION_ORDER.map((sectionId) => {
                    const section = AVATAR_SECTION_CONFIGS[sectionId];
                    const expression = VOICE_SECTION_EXPRESSIONS[sectionId];
                    const trackId = `section-${sectionId}`;
                    const isThisTrack =
                      activeTrack.id === trackId && activeTrack.presetId === auditionPreset;
                    const isThisLoading = isThisTrack && status === 'loading';
                    const isThisPlaying = isThisTrack && status === 'playing';
                    const isThisPaused = isThisTrack && status === 'paused';

                    return (
                      <div
                        key={sectionId}
                        className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 text-xs">
                            <span className="font-semibold text-[#171626]">
                              {expression.label}
                            </span>
                            <span aria-hidden="true" className="text-[#5F5D73]">
                              ·
                            </span>
                            <span className="font-medium text-[#6455E8]">
                              {expression.toneSummary}
                            </span>
                          </div>
                          <p className="mt-1 text-xs sm:text-[13px] leading-relaxed text-[#5F5D73]">
                            “{section.speech}”
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            void playTrack({
                              id: trackId,
                              label: `${expression.label} Intro`,
                              contextId: sectionId,
                              presetId: auditionPreset,
                              text: section.speech,
                            })
                          }
                          className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 min-h-[40px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8] ${
                            isThisPlaying || isThisLoading
                              ? 'bg-[#6455E8] text-white hover:bg-[#5344D6]'
                              : 'border border-[#E8E5EE] bg-[#F8F7FA] text-[#171626] hover:border-[#6455E8]/55 hover:text-[#6455E8]'
                          }`}
                        >
                          {isThisLoading ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              <span>Loading</span>
                            </>
                          ) : isThisPlaying ? (
                            <>
                              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Pause</span>
                            </>
                          ) : isThisPaused ? (
                            <>
                              <Play className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Resume</span>
                            </>
                          ) : (
                            <>
                              <Play className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Audition</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Footer Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E8E5EE] bg-white px-4 py-3 sm:px-6 shrink-0">
              <p className="text-xs text-[#5F5D73]">
                Captions always visible · Portfolio voice plays only when clicked
              </p>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center rounded-xl border border-[#E8E5EE] bg-[#F8F7FA] hover:bg-white hover:border-[#6455E8]/45 px-4 py-2 min-h-[40px] text-xs font-semibold text-[#171626] transition-colors cursor-pointer"
              >
                Close Studio
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
