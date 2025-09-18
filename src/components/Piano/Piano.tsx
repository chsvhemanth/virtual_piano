import { useEffect, useState, useCallback } from "react";
import * as Tone from "tone";
import PianoKey from "./PianoKey";
import InstrumentDisplay from "@/components/InstrumentDisplay";
import { Button } from "@/components/ui/button";

// Generate piano notes based on octave count
const generatePianoNotes = (octaves: number, startOctave: number = 4) => {
  const notes = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const keyBindings = [
    // First octave: a-j row + w-p row
    "a", "w", "s", "e", "d", "f", "t", "g", "y", "h", "u", "j",
    // Second octave: k-; row + o-] row  
    "k", "o", "l", "p", ";", "'", "]", "Enter", "\\", "z", "x", "c",
    // Third octave and beyond: numbers and symbols
    "1", "!", "2", "@", "3", "4", "$", "5", "%", "6", "^", "7",
    "8", "*", "9", "(", "0", "-", "+", "=", "[", "q", "r", "v",
    "b", "n", "m", ",", ".", "/", "`", "~", "<", ">", "?", ":"
  ];
  
  const pianoNotes = [];
  
  for (let octave = 0; octave < octaves; octave++) {
    for (let noteIndex = 0; noteIndex < notes.length; noteIndex++) {
      const currentOctave = startOctave + octave;
      const note = notes[noteIndex];
      const fullNote = `${note}${currentOctave}`;
      const keyBindingIndex = octave * 12 + noteIndex;
      const keyBinding = keyBindings[keyBindingIndex] || `Key${keyBindingIndex}`;
      const isBlackKey = note.includes("#");
      
      pianoNotes.push({
        note: fullNote,
        keyBinding,
        isBlackKey
      });
    }
  }
  
  return pianoNotes;
};

type NamingConvention = "keyboard" | "notes";
type OctaveOption = 1 | 2 | 3 | 4 | 8;
type InstrumentType = "piano" | "guitar" | "electric-guitar" | "violin" | "tabla" | "synth" | "organ" | "veena" | "harmonium";

const Piano = () => {
  const [pressedKeys, setPressedKeys] = useState<Set<string>>(new Set());
  const [synth, setSynth] = useState<Tone.Synth | null>(null);
  const [isAudioContextStarted, setIsAudioContextStarted] = useState(false);
  const [namingConvention, setNamingConvention] = useState<NamingConvention>("keyboard");
  const [octaves, setOctaves] = useState<OctaveOption>(2);
  const [instrument, setInstrument] = useState<InstrumentType>("piano");
  const [showKeyChart, setShowKeyChart] = useState(false);
  
  // Generate piano notes based on current octave selection
  const PIANO_NOTES = generatePianoNotes(octaves);

  // Initialize Tone.js synthesizer based on instrument
  useEffect(() => {
    console.log("Initializing synthesizer for instrument:", instrument);
    
    let synthInstance;
    
    switch (instrument) {
      case "piano":
        synthInstance = new Tone.Synth({
          oscillator: { type: "triangle" },
          envelope: { attack: 0.02, decay: 0.1, sustain: 0.3, release: 1 }
        }).toDestination();
        break;
      case "guitar":
        synthInstance = new Tone.PluckSynth({
          attackNoise: 0.5,
          dampening: 3000,
          resonance: 0.9,
          release: 2
        }).toDestination();
        break;
      case "electric-guitar":
        synthInstance = new Tone.MonoSynth({
          oscillator: { type: "sawtooth" },
          filter: { Q: 3, type: "lowpass", rolloff: -24 },
          envelope: { attack: 0.01, decay: 0.3, sustain: 0.4, release: 1.5 },
          filterEnvelope: { attack: 0.01, decay: 0.1, sustain: 0.8, release: 1.5, baseFrequency: 300, octaves: 4 }
        }).toDestination();
        break;
      case "violin":
        synthInstance = new Tone.Synth({
          oscillator: { type: "sawtooth" },
          envelope: { attack: 0.3, decay: 0.2, sustain: 0.8, release: 1.5 }
        }).toDestination();
        break;
      case "tabla":
        synthInstance = new Tone.MembraneSynth({
          pitchDecay: 0.05,
          octaves: 10,
          oscillator: { type: "sine" },
          envelope: { attack: 0.001, decay: 0.4, sustain: 0.01, release: 1.4 }
        }).toDestination();
        break;
      case "synth":
        synthInstance = new Tone.Synth({
          oscillator: { type: "square" },
          envelope: { attack: 0.01, decay: 0.3, sustain: 0.4, release: 0.8 }
        }).toDestination();
        break;
      case "organ":
        synthInstance = new Tone.FMSynth({
          harmonicity: 3,
          modulationIndex: 10,
          detune: 0,
          oscillator: { type: "sine" },
          envelope: { attack: 0.2, decay: 0.2, sustain: 0.9, release: 0.2 }
        }).toDestination();
        break;
      case "veena":
        synthInstance = new Tone.PluckSynth({
          attackNoise: 0.1,
          dampening: 2000,
          resonance: 0.95,
          release: 4
        }).toDestination();
        break;
      case "harmonium":
        synthInstance = new Tone.Synth({
          oscillator: { type: "square" },
          envelope: { attack: 0.3, decay: 0.1, sustain: 0.9, release: 1.5 }
        }).toDestination();
        break;
      default:
        synthInstance = new Tone.Synth().toDestination();
    }

    setSynth(synthInstance);
    console.log("Synthesizer created for", instrument, ":", synthInstance);

    return () => {
      synthInstance.dispose();
    };
  }, [instrument]);

  // Start audio context on first user interaction
  const startAudioContext = useCallback(async () => {
    console.log("Starting audio context...", { 
      isAudioContextStarted, 
      contextState: Tone.context.state 
    });
    
    if (!isAudioContextStarted) {
      try {
        await Tone.start();
        console.log("Audio context started successfully");
        setIsAudioContextStarted(true);
      } catch (error) {
        console.error("Failed to start audio context:", error);
      }
    }
  }, [isAudioContextStarted]);

  // Play note function
  const playNote = useCallback((note: string) => {
    console.log("Attempting to play note:", note, { synth: !!synth, isAudioContextStarted });
    
    if (synth && isAudioContextStarted) {
      try {
        // Use triggerAttackRelease for a more natural piano sound
        synth.triggerAttackRelease(note, "8n");
        console.log("Note played successfully:", note);
      } catch (error) {
        console.error("Error playing note:", error);
      }
    } else {
      console.warn("Cannot play note - synth or audio context not ready");
    }
  }, [synth, isAudioContextStarted]);

  // Stop note function (not needed with triggerAttackRelease, but keeping for compatibility)
  const stopNote = useCallback((note: string) => {
    // Not needed with triggerAttackRelease, but keeping the function for future use
    console.log("Note release triggered for:", note);
  }, []);

  // Handle key press
  const handleKeyPress = useCallback(async (note: string) => {
    console.log("Key pressed:", note);
    await startAudioContext();
    setPressedKeys(prev => new Set(prev).add(note));
    playNote(note);
  }, [playNote, startAudioContext]);

  // Handle key release
  const handleKeyRelease = useCallback((note: string) => {
    setPressedKeys(prev => {
      const newSet = new Set(prev);
      newSet.delete(note);
      return newSet;
    });
    stopNote(note);
  }, [stopNote]);

  // Keyboard event handlers
  useEffect(() => {
    const keyToNote = new Map(
      PIANO_NOTES.map(({ note, keyBinding }) => [keyBinding.toLowerCase(), note])
    );

    const handleKeyDown = async (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const note = keyToNote.get(key);
      
      if (note && !pressedKeys.has(note)) {
        event.preventDefault();
        await handleKeyPress(note);
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const note = keyToNote.get(key);
      
      if (note) {
        event.preventDefault();
        handleKeyRelease(note);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [pressedKeys, handleKeyPress, handleKeyRelease]);

  // Separate white and black keys for proper rendering
  const whiteKeys = PIANO_NOTES.filter(key => !key.isBlackKey);
  const blackKeys = PIANO_NOTES.filter(key => key.isBlackKey);

  // Get display text based on naming convention
  const getDisplayText = (note: string, keyBinding: string) => {
    return namingConvention === "keyboard" ? keyBinding.toUpperCase() : note;
  };

  // Group notes by octaves for key chart display
  const notesByOctave: Record<string, Array<{ note: string; keyBinding: string; isBlackKey: boolean }>> = PIANO_NOTES.reduce((acc, noteItem) => {
    const octave = noteItem.note.slice(-1);
    if (!acc[octave]) acc[octave] = [];
    acc[octave].push(noteItem);
    return acc;
  }, {} as Record<string, Array<{ note: string; keyBinding: string; isBlackKey: boolean }>>);

  return (
    <div className="flex flex-col items-center gap-6 p-8">
      {/* Controls */}
      <div className="flex flex-col lg:flex-row gap-4 items-center flex-wrap">
        {/* Instrument Selection */}
        <div className="flex items-center gap-4 bg-card border border-border rounded-lg p-4">
          <span className="text-sm font-medium">Instrument:</span>
          <div className="flex gap-1 flex-wrap">
            {["piano", "guitar", "electric-guitar", "violin", "tabla", "veena", "harmonium", "synth", "organ"].map((inst) => (
              <Button
                key={inst}
                variant={instrument === inst ? "default" : "outline"}
                size="sm"
                onClick={() => setInstrument(inst as InstrumentType)}
                className="capitalize"
              >
                {inst === "electric-guitar" ? "Electric Guitar" : inst}
              </Button>
            ))}
          </div>
        </div>

        {/* Octave Selection */}
        <div className="flex items-center gap-4 bg-card border border-border rounded-lg p-4">
          <span className="text-sm font-medium">Octaves:</span>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 8].map((octave) => (
              <Button
                key={octave}
                variant={octaves === octave ? "default" : "outline"}
                size="sm"
                onClick={() => setOctaves(octave as OctaveOption)}
              >
                {octave === 8 ? "Full" : `${octave}`}
              </Button>
            ))}
          </div>
        </div>

        {/* Naming Convention Toggle */}
        <div className="flex items-center gap-4 bg-card border border-border rounded-lg p-4">
          <span className="text-sm font-medium">Labels:</span>
          <div className="flex gap-2">
            <Button
              variant={namingConvention === "keyboard" ? "default" : "outline"}
              size="sm"
              onClick={() => setNamingConvention("keyboard")}
            >
              Keys
            </Button>
            <Button
              variant={namingConvention === "notes" ? "default" : "outline"}
              size="sm"
              onClick={() => setNamingConvention("notes")}
            >
              Notes
            </Button>
          </div>
        </div>
      </div>

      {/* Instrument Display */}
      <InstrumentDisplay instrument={instrument} />

      {/* Key Chart */}
      {showKeyChart && (
        <div className="w-full max-w-6xl bg-card border border-border rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4 text-center">Keyboard to Note Mapping</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Object.entries(notesByOctave).map(([octave, notes]) => (
              <div key={octave} className="bg-background border border-border rounded-lg p-4">
                <h4 className="font-medium mb-3 text-center text-primary">Octave {octave}</h4>
                <div className="space-y-2">
                  {notes.map(({ note, keyBinding, isBlackKey }) => (
                    <div 
                      key={note} 
                      className={`flex justify-between items-center p-2 rounded text-sm ${
                        isBlackKey 
                          ? "bg-secondary text-secondary-foreground" 
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      <span className="font-mono font-semibold">
                        {keyBinding.toUpperCase()}
                      </span>
                      <span className="font-medium">
                        {note}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 text-center text-sm text-muted-foreground">
            <p className="mb-1">
              <span className="inline-block w-4 h-4 bg-muted rounded mr-2"></span>
              White keys (natural notes)
              <span className="inline-block w-4 h-4 bg-secondary rounded mx-2 ml-4"></span>
              Black keys (sharp/flat notes)
            </p>
            <p>Press any keyboard key shown above to play the corresponding note</p>
          </div>
        </div>
      )}

      {!isAudioContextStarted && (
        <div className="bg-card border border-border rounded-lg p-4 text-center">
          <p className="text-muted-foreground mb-2">
            Click any piano key or press a keyboard key to start playing!
          </p>
          <p className="text-sm text-muted-foreground">
            Audio Context State: {Tone.context.state}
          </p>
        </div>
      )}
      
      <div className="relative">
        {/* White keys */}
        <div className="flex">
          {whiteKeys.map(({ note, keyBinding }) => (
            <PianoKey
              key={note}
              note={note}
              keyBinding={getDisplayText(note, keyBinding)}
              isPressed={pressedKeys.has(note)}
              isBlackKey={false}
              onPress={handleKeyPress}
              onRelease={handleKeyRelease}
            />
          ))}
        </div>
        
        {/* Black keys positioned above white keys */}
        <div className="absolute top-0 left-0 flex">
          {blackKeys.map(({ note, keyBinding }, index) => {
            // Calculate position based on the black key's position in the octave
            const blackKeyPositions = [1, 2, 4, 5, 6]; // Positions relative to white keys
            const octave = Math.floor(index / 5);
            const positionInOctave = index % 5;
            const whiteKeyWidth = 48; // w-12 = 48px
            const offset = (octave * 7 + blackKeyPositions[positionInOctave]) * whiteKeyWidth - 16; // -16px for centering
            
            return (
              <div
                key={note}
                className="absolute"
                style={{ left: `${offset}px` }}
              >
                <PianoKey
                  note={note}
                  keyBinding={getDisplayText(note, keyBinding)}
                  isPressed={pressedKeys.has(note)}
                  isBlackKey={true}
                  onPress={handleKeyPress}
                  onRelease={handleKeyRelease}
                />
              </div>
            );
          })}
        </div>
      </div>
      
      <div className="text-center text-muted-foreground max-w-4xl">
        <p className="mb-2">
          Use your computer keyboard to play! More octaves = more keys available.
        </p>
        <p className="text-sm mb-2">
          {octaves <= 2 ? 
            "White keys: A S D F G H J K L ; ' | Black keys: W E T Y U O P ]" :
            "Start with A-J keys, then K-; keys for more octaves. Numbers 1-9 for additional octaves."
          }
        </p>
        {isAudioContextStarted && (
          <p className="text-xs text-primary">
            🎵 Playing {instrument} • {PIANO_NOTES.length} keys • {octaves} octave{octaves > 1 ? 's' : ''}
          </p>
        )}
      </div>
    </div>
  );
};

export default Piano;