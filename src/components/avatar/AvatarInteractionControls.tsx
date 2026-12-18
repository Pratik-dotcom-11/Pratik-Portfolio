import {memo} from 'react';
import {ChevronDown, Loader2, RotateCcw, Volume2, VolumeX, X} from 'lucide-react';

interface AvatarInteractionControlsProps {
  voiceSupported: boolean;
  voiceEnabled: boolean;
  isLoadingVoice: boolean;
  isSpeaking: boolean;
  onReplay: () => void;
  onToggleVoice: () => void;
  onHideBubble: () => void;
  onDismiss: () => void;
}

export const AvatarInteractionControls = memo(function AvatarInteractionControls({
  voiceSupported,
  voiceEnabled,
  isLoadingVoice,
  isSpeaking,
  onReplay,
  onToggleVoice,
  onHideBubble,
  onDismiss,
}: AvatarInteractionControlsProps) {
  return (
    <div
      className="flex items-center gap-1 shrink-0"
      role="group"
      aria-label="Avatar guide controls"
    >
      <button
        type="button"
        onClick={onReplay}
        aria-label="Replay section introduction"
        title="Replay introduction"
        className="inline-flex h-11 w-11 lg:h-8 lg:w-8 items-center justify-center rounded-xl lg:rounded-lg text-[#64748B] hover:text-[#6455E8] hover:bg-[#F1EEFF] active:scale-90 active:bg-[#F1EEFF] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
      >
        <RotateCcw className="h-4 w-4 lg:h-3.5 lg:w-3.5" aria-hidden="true" />
      </button>

      {voiceSupported && (
        <button
          type="button"
          onClick={onToggleVoice}
          aria-pressed={voiceEnabled}
          aria-label={voiceEnabled ? 'Mute voice guide' : 'Enable voice guide'}
          title={
            isLoadingVoice
              ? 'Loading voice...'
              : voiceEnabled
                ? 'Mute voice'
                : 'Read aloud'
          }
          className={`inline-flex h-11 w-11 lg:h-8 lg:w-8 items-center justify-center rounded-xl lg:rounded-lg active:scale-90 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8] ${
            voiceEnabled || isSpeaking || isLoadingVoice
              ? 'text-[#6455E8] bg-[#F1EEFF]'
              : 'text-[#64748B] hover:text-[#6455E8] hover:bg-[#F1EEFF]'
          }`}
        >
          {isLoadingVoice ? (
            <Loader2 className="h-4 w-4 lg:h-3.5 lg:w-3.5 animate-spin" aria-hidden="true" />
          ) : voiceEnabled ? (
            <Volume2 className="h-4 w-4 lg:h-3.5 lg:w-3.5" aria-hidden="true" />
          ) : (
            <VolumeX className="h-4 w-4 lg:h-3.5 lg:w-3.5" aria-hidden="true" />
          )}
        </button>
      )}

      <button
        type="button"
        onClick={onHideBubble}
        aria-label="Hide speech bubble"
        title="Hide message"
        className="inline-flex h-11 w-11 lg:h-8 lg:w-8 items-center justify-center rounded-xl lg:rounded-lg text-[#64748B] hover:text-[#15172C] hover:bg-[#E7E9F1]/70 active:scale-90 active:bg-[#E7E9F1]/80 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
      >
        <ChevronDown className="h-4 w-4 lg:h-3.5 lg:w-3.5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Minimize portfolio guide"
        title="Dismiss guide"
        className="inline-flex h-11 w-11 lg:h-8 lg:w-8 items-center justify-center rounded-xl lg:rounded-lg text-[#64748B] hover:text-[#D6336C] hover:bg-[#FDF0F5] active:scale-90 active:bg-[#FDF0F5] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
      >
        <X className="h-4 w-4 lg:h-3.5 lg:w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
});
