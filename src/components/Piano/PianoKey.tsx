import { cn } from "@/lib/utils";

interface PianoKeyProps {
  note: string;
  keyBinding: string;
  isPressed: boolean;
  isBlackKey: boolean;
  onPress: (note: string) => void;
  onRelease: (note: string) => void;
}

const PianoKey = ({ 
  note, 
  keyBinding, 
  isPressed, 
  isBlackKey, 
  onPress, 
  onRelease 
}: PianoKeyProps) => {
  const handleMouseDown = () => {
    onPress(note);
  };

  const handleMouseUp = () => {
    onRelease(note);
  };

  const handleMouseLeave = () => {
    onRelease(note);
  };

  return (
    <button
      className={cn(
        "relative select-none transition-all duration-75 font-medium text-sm",
        "focus:outline-none focus:ring-2 focus:ring-primary/50",
        isBlackKey
          ? cn(
              // Black key styling
              "bg-piano-black-key text-piano-white-key",
              "border border-border/50",
              "w-8 h-32 -mx-2 z-10 rounded-b-md",
              "shadow-piano-key",
              isPressed
                ? "bg-piano-black-key-active shadow-piano-key-active transform translate-y-0.5 shadow-glow"
                : "hover:bg-piano-black-key-active/80"
            )
          : cn(
              // White key styling
              "bg-gradient-piano-key text-piano-black-key",
              "border border-piano-white-key-border",
              "w-12 h-48 rounded-b-lg",
              "shadow-piano-key",
              isPressed
                ? "bg-gradient-piano-key-active shadow-piano-key-active transform translate-y-1 shadow-glow"
                : "hover:bg-gradient-piano-key-active/50"
            )
      )}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      style={{
        // Prevent text selection and dragging
        WebkitUserSelect: 'none',
        userSelect: 'none',
        WebkitTouchCallout: 'none',
        WebkitTapHighlightColor: 'transparent'
      }}
    >
      <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 text-xs opacity-60">
        {keyBinding}
      </div>
    </button>
  );
};

export default PianoKey;