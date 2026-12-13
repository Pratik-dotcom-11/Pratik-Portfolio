import {ChevronDown, X} from 'lucide-react';

interface AvatarInteractionControlsProps {
  onHideBubble: () => void;
  onDismiss: () => void;
}

export function AvatarInteractionControls({
  onHideBubble,
  onDismiss,
}: AvatarInteractionControlsProps) {
  return (
    <div
      className="flex items-center gap-1 shrink-0"
      role="group"
      aria-label="Avatar window controls"
    >
      <button
        type="button"
        onClick={onHideBubble}
        aria-label="Hide speech bubble"
        title="Hide message"
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:text-[#15172C] hover:bg-[#E7E9F1]/70 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
      >
        <ChevronDown className="h-4 w-4" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Minimize portfolio guide"
        title="Dismiss guide"
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:text-[#D6336C] hover:bg-[#FDF0F5] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6455E8]"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
