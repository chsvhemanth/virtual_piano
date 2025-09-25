import { useEffect, useState, useCallback } from "react";
import * as Tone from "tone";
import PianoKey from "./PianoKey";
import InstrumentDisplay from "@/components/InstrumentDisplay";
import MixerPanel, { MixerSettings } from "@/components/MixerPanel";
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
type InstrumentType = "piano" | "guitar" | "electric-guitar" | "violin" | "tabla" | "synth" | "organ" | "veena" | "harmonium" | "sitar" | "bansuri" | "sarod" | "flute" | "drums";
type HandMode = "single" | "double";
type TransposeKey = "C" | "C#" | "D" | "D#" | "E" | "F" | "F#" | "G" | "G#" | "A" | "A#" | "B";

const Piano = () => {
  const [pressedKeys, setPressedKeys] = useState<Set<string>>(new Set());
  const [synths, setSynths] = useState<Record<InstrumentType, Tone.Synth | null>>({
    piano: null, guitar: null, "electric-guitar": null, violin: null, tabla: null,
    veena: null, harmonium: null, sitar: null, bansuri: null, sarod: null,
    flute: null, drums: null, synth: null, organ: null
  });
  const [isAudioContextStarted, setIsAudioContextStarted] = useState(false);
  const [namingConvention, setNamingConvention] = useState<NamingConvention>("keyboard");
  const [octaves, setOctaves] = useState<OctaveOption>(2);
  const [instrument, setInstrument] = useState<InstrumentType>("piano");
  const [activeInstruments, setActiveInstruments] = useState<InstrumentType[]>(["piano"]);
  const [showKeyChart, setShowKeyChart] = useState(false);
  const [handMode, setHandMode] = useState<HandMode>("single");
  const [autoplaySequence, setAutoplaySequence] = useState("");
  const [leftHandSequence, setLeftHandSequence] = useState("");
  const [rightHandSequence, setRightHandSequence] = useState("");
  const [autoplayInputType, setAutoplayInputType] = useState<"keyboard" | "notes">("keyboard");
  const [isAutoplayRunning, setIsAutoplayRunning] = useState(false);
  const [autoplayTimeoutRef, setAutoplayTimeoutRef] = useState<NodeJS.Timeout | null>(null);
  const [showMixer, setShowMixer] = useState(false);
  const [mixerSettings, setMixerSettings] = useState<MixerSettings>({
    masterVolume: 0.7,
    instrumentVolumes: { piano: 0.7 },
    tempo: 120
  });
  
  // Phase 2 features
  const [transposeKey, setTransposeKey] = useState<TransposeKey>("C");
  const [dynamicExpression, setDynamicExpression] = useState(true);
  const [isLooping, setIsLooping] = useState(false);
  const [loopCount, setLoopCount] = useState(0);
  const [maxLoops, setMaxLoops] = useState(3);
  
  // Generate piano notes based on current octave selection
  const PIANO_NOTES = generatePianoNotes(octaves);

  // Transpose a note to a different key
  const transposeNote = useCallback((note: string, targetKey: TransposeKey) => {
    const noteNames = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
    const noteRegex = /^([A-G]#?)(\d+)$/;
    const match = note.match(noteRegex);
    
    if (!match) return note;
    
    const [, noteName, octave] = match;
    const currentIndex = noteNames.indexOf(noteName);
    const targetIndex = noteNames.indexOf(targetKey);
    
    if (currentIndex === -1 || targetIndex === -1) return note;
    
    const semitoneShift = targetIndex - noteNames.indexOf("C");
    const newNoteIndex = (currentIndex + semitoneShift + 12) % 12;
    let newOctave = parseInt(octave);
    
    // Adjust octave if we wrapped around
    if (currentIndex + semitoneShift >= 12) {
      newOctave += Math.floor((currentIndex + semitoneShift) / 12);
    } else if (currentIndex + semitoneShift < 0) {
      newOctave -= Math.ceil(Math.abs(currentIndex + semitoneShift) / 12);
    }
    
    return `${noteNames[newNoteIndex]}${newOctave}`;
  }, []);

  // Create synthesizer for a specific instrument
  const createSynthForInstrument = useCallback((instrumentType: InstrumentType) => {
    console.log("Creating synthesizer for instrument:", instrumentType);
    
    let synthInstance;
    
    switch (instrumentType) {
      case "piano":
        synthInstance = new Tone.Synth({
          oscillator: { type: "triangle" },
          envelope: { attack: 0.02, decay: 0.1, sustain: 0.3, release: 1 }
        }).toDestination();
        break;
      case "guitar":
        synthInstance = new Tone.PluckSynth({
          attackNoise: 1,
          dampening: 4000,
          resonance: 0.7,
          release: 1.5
        }).toDestination();
        break;
      case "electric-guitar":
        synthInstance = new Tone.MonoSynth({
          oscillator: { type: "sawtooth" },
          filter: { Q: 6, type: "lowpass", rolloff: -24 },
          envelope: { attack: 0.01, decay: 0.4, sustain: 0.5, release: 1.2 },
          filterEnvelope: { attack: 0.01, decay: 0.1, sustain: 0.9, release: 1.2, baseFrequency: 200, octaves: 5 }
        }).toDestination();
        break;
      case "violin":
        synthInstance = new Tone.Synth({
          oscillator: { type: "sawtooth" },
          envelope: { attack: 0.4, decay: 0.3, sustain: 0.9, release: 2 }
        }).toDestination();
        break;
      case "tabla":
        synthInstance = new Tone.MembraneSynth({
          pitchDecay: 0.08,
          octaves: 8,
          oscillator: { type: "sine" },
          envelope: { attack: 0.001, decay: 0.3, sustain: 0.1, release: 1.2 }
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
          harmonicity: 2.5,
          modulationIndex: 12,
          detune: 0,
          oscillator: { type: "sine" },
          envelope: { attack: 0.2, decay: 0.1, sustain: 0.9, release: 0.3 }
        }).toDestination();
        break;
      case "veena":
        synthInstance = new Tone.PluckSynth({
          attackNoise: 0.2,
          dampening: 2500,
          resonance: 0.9,
          release: 3
        }).toDestination();
        break;
      case "harmonium":
        synthInstance = new Tone.Synth({
          oscillator: { type: "square" },
          envelope: { attack: 0.3, decay: 0.1, sustain: 0.9, release: 1.5 }
        }).toDestination();
        break;
      case "sitar":
        synthInstance = new Tone.PluckSynth({
          attackNoise: 0.3,
          dampening: 1500,
          resonance: 0.95,
          release: 4
        }).toDestination();
        break;
      case "bansuri":
        synthInstance = new Tone.Synth({
          oscillator: { type: "sine" },
          envelope: { attack: 0.2, decay: 0.1, sustain: 0.8, release: 2 }
        }).toDestination();
        break;
      case "sarod":
        synthInstance = new Tone.PluckSynth({
          attackNoise: 0.4,
          dampening: 3500,
          resonance: 0.8,
          release: 2.5
        }).toDestination();
        break;
      case "flute":
        synthInstance = new Tone.Synth({
          oscillator: { type: "sine" },
          envelope: { attack: 0.3, decay: 0.1, sustain: 0.8, release: 2.5 }
        }).toDestination();
        break;
      case "drums":
        synthInstance = new Tone.MembraneSynth({
          pitchDecay: 0.05,
          octaves: 10,
          oscillator: { type: "sine" },
          envelope: { attack: 0.001, decay: 0.4, sustain: 0.01, release: 1.4 }
        }).toDestination();
        break;
      default:
        synthInstance = new Tone.Synth().toDestination();
    }

    // Apply mixer volume settings with dynamic expression
    const masterVolume = mixerSettings.masterVolume;
    const instrumentVolume = mixerSettings.instrumentVolumes[instrumentType] || 0.7;
    let combinedVolume = masterVolume * instrumentVolume;
    
    // Apply dynamic expression variation (±20% volume variation)
    if (dynamicExpression) {
      const variation = (Math.random() - 0.5) * 0.4; // -0.2 to +0.2
      combinedVolume *= (1 + variation);
      combinedVolume = Math.max(0.1, Math.min(1.0, combinedVolume));
    }
    
    if (synthInstance.volume) {
      synthInstance.volume.value = Tone.gainToDb(combinedVolume);
    }

    return synthInstance;
  }, [mixerSettings.masterVolume, mixerSettings.instrumentVolumes, dynamicExpression]);

  // Initialize all synthesizers for active instruments
  useEffect(() => {
    console.log("Initializing synthesizers for active instruments:", activeInstruments);
    
    const newSynths = { ...synths };
    
    // Create synths for active instruments
    activeInstruments.forEach(inst => {
      if (newSynths[inst]) {
        newSynths[inst]?.dispose();
      }
      newSynths[inst] = createSynthForInstrument(inst);
    });
    
    // Dispose unused synths
    Object.keys(newSynths).forEach(inst => {
      if (!activeInstruments.includes(inst as InstrumentType) && newSynths[inst as InstrumentType]) {
        newSynths[inst as InstrumentType]?.dispose();
        newSynths[inst as InstrumentType] = null;
      }
    });
    
    setSynths(newSynths);
    console.log("Synthesizers updated:", newSynths);

    return () => {
      Object.values(newSynths).forEach(synth => synth?.dispose());
    };
  }, [activeInstruments, createSynthForInstrument]);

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

  // Play note function with multi-instrument support and transposition
  const playNote = useCallback((note: string, specificInstrument?: InstrumentType) => {
    const transposedNote = transposeKey !== "C" ? transposeNote(note, transposeKey) : note;
    console.log("Playing note:", note, "->", transposedNote, { activeInstruments, isAudioContextStarted });
    
    if (isAudioContextStarted) {
      try {
        const instrumentsToPlay = specificInstrument ? [specificInstrument] : activeInstruments;
        
        instrumentsToPlay.forEach(inst => {
          const synthForInstrument = synths[inst];
          if (synthForInstrument) {
            // Dynamic expression: vary note duration based on instrument
            let noteDuration = "8n";
            if (dynamicExpression) {
              const durations = ["16n", "8n", "4n"];
              noteDuration = durations[Math.floor(Math.random() * durations.length)];
            }
            
            synthForInstrument.triggerAttackRelease(transposedNote, noteDuration);
            console.log(`Note played on ${inst}:`, transposedNote);
          }
        });
      } catch (error) {
        console.error("Error playing note:", error);
      }
    } else {
      console.warn("Cannot play note - audio context not ready");
    }
  }, [synths, activeInstruments, isAudioContextStarted, transposeKey, transposeNote, dynamicExpression]);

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

  // Enhanced autoplay with looping functionality
  const playAutoplaySequence = useCallback(async () => {
    const currentSequence = handMode === "single" ? autoplaySequence : "";
    const leftSequence = handMode === "double" ? leftHandSequence : "";
    const rightSequence = handMode === "double" ? rightHandSequence : "";
    
    if (handMode === "single" && (!currentSequence.trim() || isAutoplayRunning)) {
      console.log("Single hand autoplay blocked:", { sequence: currentSequence.trim(), isRunning: isAutoplayRunning });
      return;
    }
    
    if (handMode === "double" && ((!leftSequence.trim() && !rightSequence.trim()) || isAutoplayRunning)) {
      console.log("Double hand autoplay blocked:", { leftSequence: leftSequence.trim(), rightSequence: rightSequence.trim(), isRunning: isAutoplayRunning });
      return;
    }
    
    console.log("Starting autoplay sequence:", { handMode, currentSequence, leftSequence, rightSequence, isLooping, maxLoops });
    setIsAutoplayRunning(true);
    setLoopCount(0);
    await startAudioContext();
    
    if (handMode === "single") {
      const sequence = currentSequence.split(',').map(item => item.trim()).filter(Boolean);
      console.log("Parsed single sequence:", sequence);
      
      // Create a promise-based sequence player that can be interrupted
      let shouldContinue = true;
      
      const playSequence = async () => {
        for (let i = 0; i < sequence.length && shouldContinue; i++) {
          console.log(`Playing note ${i + 1}/${sequence.length}:`, sequence[i]);
          
          let noteToPlay = "";
          
          if (autoplayInputType === "keyboard") {
            // Find the note corresponding to the keyboard key
            const keyToNote = new Map(
              PIANO_NOTES.map(({ note, keyBinding }) => [keyBinding.toLowerCase(), note])
            );
            noteToPlay = keyToNote.get(sequence[i].toLowerCase()) || "";
            console.log(`Keyboard key "${sequence[i]}" mapped to note:`, noteToPlay);
          } else {
            // Direct note input (like C4, F#4, etc.)
            noteToPlay = sequence[i];
            console.log("Using direct note:", noteToPlay);
          }
          
          if (noteToPlay) {
            console.log("Playing note:", noteToPlay);
            // Simulate key press visually
            setPressedKeys(prev => new Set(prev).add(noteToPlay));
            // Play the actual sound
            playNote(noteToPlay);
            
            // Calculate timing based on tempo (BPM to milliseconds)
            const beatDuration = (60 / mixerSettings.tempo) * 1000; // milliseconds per beat
            const noteDuration = beatDuration * 0.8; // note duration (80% of beat)
            const pauseDuration = beatDuration * 0.2; // pause duration (20% of beat)
            
            // Wait for note duration
            await new Promise(resolve => setTimeout(resolve, noteDuration));
            
            // Release the key visually
            setPressedKeys(prev => {
              const newSet = new Set(prev);
              newSet.delete(noteToPlay);
              return newSet;
            });
            
            // Short pause between notes
            await new Promise(resolve => setTimeout(resolve, pauseDuration));
          } else {
            console.log("Warning: No note found for sequence item:", sequence[i]);
          }
        }
        
        console.log("Single hand sequence completed");
        
        // Handle looping
        if (isLooping && loopCount < maxLoops - 1) {
          setLoopCount(prev => prev + 1);
          console.log(`Looping: ${loopCount + 1}/${maxLoops}`);
          // Wait a bit before next loop
          await new Promise(resolve => setTimeout(resolve, 500));
          // Recursively call the sequence again
          if (shouldContinue) {
            await playSequence();
          }
        } else {
          setIsAutoplayRunning(false);
          setLoopCount(0);
        }
      };
      
      // Store the stop function to be used by stopAutoplay
      setAutoplayTimeoutRef(playSequence as any);
      
      try {
        await playSequence();
      } catch (error) {
        console.error("Error during autoplay:", error);
        setIsAutoplayRunning(false);
      }
    } else {
      // Double hand mode - play both sequences simultaneously
      const leftSeq = leftSequence.split(',').map(item => item.trim()).filter(Boolean);
      const rightSeq = rightSequence.split(',').map(item => item.trim()).filter(Boolean);
      console.log("Parsed double sequences:", { leftSeq, rightSeq });
      
      let shouldContinue = true;
      
      const playDoubleSequence = async () => {
        const maxLength = Math.max(leftSeq.length, rightSeq.length);
        
        for (let i = 0; i < maxLength && shouldContinue; i++) {
          console.log(`Playing simultaneous notes ${i + 1}/${maxLength}`);
          
          const notesToPlay = [];
          
          // Process left hand note
          if (i < leftSeq.length && leftSeq[i]) {
            let leftNote = "";
            if (autoplayInputType === "keyboard") {
              const keyToNote = new Map(
                PIANO_NOTES.map(({ note, keyBinding }) => [keyBinding.toLowerCase(), note])
              );
              leftNote = keyToNote.get(leftSeq[i].toLowerCase()) || "";
            } else {
              leftNote = leftSeq[i];
            }
            if (leftNote) notesToPlay.push(leftNote);
          }
          
          // Process right hand note
          if (i < rightSeq.length && rightSeq[i]) {
            let rightNote = "";
            if (autoplayInputType === "keyboard") {
              const keyToNote = new Map(
                PIANO_NOTES.map(({ note, keyBinding }) => [keyBinding.toLowerCase(), note])
              );
              rightNote = keyToNote.get(rightSeq[i].toLowerCase()) || "";
            } else {
              rightNote = rightSeq[i];
            }
            if (rightNote) notesToPlay.push(rightNote);
          }
          
          // Play all notes simultaneously
          if (notesToPlay.length > 0) {
            console.log("Playing simultaneous notes:", notesToPlay);
            
            // Visual press for all notes
            setPressedKeys(prev => {
              const newSet = new Set(prev);
              notesToPlay.forEach(note => newSet.add(note));
              return newSet;
            });
            
            // Play all notes at once
            notesToPlay.forEach(note => playNote(note));
            
            // Calculate timing based on tempo
            const beatDuration = (60 / mixerSettings.tempo) * 1000;
            const noteDuration = beatDuration * 0.8;
            const pauseDuration = beatDuration * 0.2;
            
            // Wait for note duration
            await new Promise(resolve => setTimeout(resolve, noteDuration));
            
            // Release all keys visually
            setPressedKeys(prev => {
              const newSet = new Set(prev);
              notesToPlay.forEach(note => newSet.delete(note));
              return newSet;
            });
            
            // Short pause between chords
            await new Promise(resolve => setTimeout(resolve, pauseDuration));
          }
        }
        
        console.log("Double hand sequence completed");
        
        // Handle looping
        if (isLooping && loopCount < maxLoops - 1) {
          setLoopCount(prev => prev + 1);
          console.log(`Looping: ${loopCount + 1}/${maxLoops}`);
          // Wait a bit before next loop
          await new Promise(resolve => setTimeout(resolve, 500));
          // Recursively call the sequence again
          if (shouldContinue) {
            await playDoubleSequence();
          }
        } else {
          setIsAutoplayRunning(false);
          setLoopCount(0);
        }
      };
      
      // Store the stop function
      setAutoplayTimeoutRef(playDoubleSequence as any);
      
      try {
        await playDoubleSequence();
      } catch (error) {
        console.error("Error during double hand autoplay:", error);
        setIsAutoplayRunning(false);
      }
    }
  }, [autoplaySequence, leftHandSequence, rightHandSequence, handMode, autoplayInputType, startAudioContext, playNote, PIANO_NOTES, mixerSettings.tempo, isLooping, maxLoops, loopCount]);

  const stopAutoplay = useCallback(() => {
    console.log("Stopping autoplay");
    setIsAutoplayRunning(false);
    setLoopCount(0);
    setPressedKeys(new Set());
  }, []);

  // Keyboard event handlers
  useEffect(() => {
    const keyToNote = new Map(
      PIANO_NOTES.map(({ note, keyBinding }) => [keyBinding.toLowerCase(), note])
    );

    const handleKeyDown = async (event: KeyboardEvent) => {
      // Don't trigger piano keys when typing in input fields
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }
      
      const key = event.key.toLowerCase();
      const note = keyToNote.get(key);
      
      if (note && !pressedKeys.has(note)) {
        event.preventDefault();
        await handleKeyPress(note);
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      // Don't trigger piano keys when typing in input fields
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }
      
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
            {["piano", "guitar", "electric-guitar", "violin", "tabla", "veena", "harmonium", "sitar", "bansuri", "sarod", "flute", "drums", "synth", "organ"].map((inst) => (
              <Button
                key={inst}
                variant={instrument === inst ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setInstrument(inst as InstrumentType);
                  setActiveInstruments(prev =>
                    prev.includes(inst as InstrumentType)
                      ? prev
                      : [inst as InstrumentType, ...prev]
                  );
                }}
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

        {/* Hand Mode Selection */}
        <div className="flex items-center gap-4 bg-card border border-border rounded-lg p-4">
          <span className="text-sm font-medium">Hand Mode:</span>
          <div className="flex gap-2">
            <Button
              variant={handMode === "single" ? "default" : "outline"}
              size="sm"
              onClick={() => setHandMode("single")}
            >
              Single Hand
            </Button>
            <Button
              variant={handMode === "double" ? "default" : "outline"}
              size="sm"
              onClick={() => setHandMode("double")}
            >
              Two Hands
            </Button>
          </div>
        </div>

        {/* Key Chart Toggle */}
        <div className="flex items-center gap-4 bg-card border border-border rounded-lg p-4">
          <Button
            variant={showKeyChart ? "default" : "outline"}
            size="sm"
            onClick={() => setShowKeyChart(!showKeyChart)}
          >
            {showKeyChart ? "Hide" : "Show"} Key Chart
          </Button>
        </div>

        {/* Mixer Panel Toggle */}
        <div className="flex items-center gap-4 bg-card border border-border rounded-lg p-4">
          <Button
            variant={showMixer ? "default" : "outline"}
            size="sm"
            onClick={() => setShowMixer(!showMixer)}
          >
            {showMixer ? "Hide" : "Show"} Mixer
          </Button>
        </div>

        {/* Phase 2 Controls */}
        <div className="flex items-center gap-4 bg-card border border-border rounded-lg p-4">
          <span className="text-sm font-medium">Key:</span>
          <select 
            value={transposeKey} 
            onChange={(e) => setTransposeKey(e.target.value as TransposeKey)}
            className="px-2 py-1 border border-border rounded bg-background text-foreground"
          >
            {["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"].map(key => (
              <option key={key} value={key}>{key} Major</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-4 bg-card border border-border rounded-lg p-4">
          <Button
            variant={dynamicExpression ? "default" : "outline"}
            size="sm"
            onClick={() => setDynamicExpression(!dynamicExpression)}
          >
            Dynamic Expression
          </Button>
        </div>
      </div>

      {/* Instrument Display */}
      <InstrumentDisplay instrument={instrument} />

      {/* Autoplay Section */}
      <div className="w-full max-w-4xl bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4 text-center">Autoplay Sequence</h3>
        
        {/* Input Type Selection */}
        <div className="flex items-center justify-center gap-4 mb-4">
          <span className="text-sm font-medium">Input Type:</span>
          <div className="flex gap-2">
            <Button
              variant={autoplayInputType === "keyboard" ? "default" : "outline"}
              size="sm"
              onClick={() => setAutoplayInputType("keyboard")}
            >
              Keyboard Keys
            </Button>
            <Button
              variant={autoplayInputType === "notes" ? "default" : "outline"}
              size="sm"
              onClick={() => setAutoplayInputType("notes")}
            >
              Note Names
            </Button>
          </div>
        </div>

        {/* Sequence Input */}
        {handMode === "single" ? (
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">
              Enter sequence (comma-separated):
            </label>
            <input
              type="text"
              value={autoplaySequence}
              onChange={(e) => setAutoplaySequence(e.target.value)}
              placeholder={
                autoplayInputType === "keyboard" 
                  ? "e.g., f,f,e,f,g,a,e,u,g,f,e,u,g,f,e"
                  : "e.g., C4,F4,F4,G4,A4,B4,C5"
              }
              className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
              disabled={isAutoplayRunning}
            />
            <p className="text-xs text-muted-foreground mt-1">
              {autoplayInputType === "keyboard" 
                ? "Use keyboard keys shown in the key chart above"
                : "Use note names like C4, D#4, F5, etc."
              }
            </p>
          </div>
        ) : (
          <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Left Hand Sequence (comma-separated):
              </label>
              <input
                type="text"
                value={leftHandSequence}
                onChange={(e) => setLeftHandSequence(e.target.value)}
                placeholder={
                  autoplayInputType === "keyboard" 
                    ? "e.g., f,f,e,f"
                    : "e.g., C3,D3,E3,F3"
                }
                className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                disabled={isAutoplayRunning}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                Right Hand Sequence (comma-separated):
              </label>
              <input
                type="text"
                value={rightHandSequence}
                onChange={(e) => setRightHandSequence(e.target.value)}
                placeholder={
                  autoplayInputType === "keyboard" 
                    ? "e.g., g,a,e,u"
                    : "e.g., G4,A4,B4,C5"
                }
                className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                disabled={isAutoplayRunning}
              />
            </div>
            <div className="md:col-span-2">
              <p className="text-xs text-muted-foreground">
                {autoplayInputType === "keyboard" 
                  ? "Use keyboard keys shown in the key chart above. Both hands will play simultaneously."
                  : "Use note names like C4, D#4, F5, etc. Both hands will play simultaneously."
                }
              </p>
            </div>
          </div>
        )}

        {/* Loop Controls */}
        <div className="flex items-center justify-center gap-4 mb-4">
          <div className="flex items-center gap-2">
            <Button
              variant={isLooping ? "default" : "outline"}
              size="sm"
              onClick={() => setIsLooping(!isLooping)}
            >
              Loop
            </Button>
            {isLooping && (
              <div className="flex items-center gap-2">
                <span className="text-sm">Loops:</span>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={maxLoops}
                  onChange={(e) => setMaxLoops(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-16 px-2 py-1 border border-border rounded bg-background text-foreground text-sm"
                />
              </div>
            )}
          </div>
          {isAutoplayRunning && isLooping && (
            <span className="text-sm text-muted-foreground">
              Loop {loopCount + 1}/{maxLoops}
            </span>
          )}
        </div>

        {/* Playback Controls */}
        <div className="flex items-center justify-center gap-4">
          <Button
            onClick={playAutoplaySequence}
            disabled={
              (handMode === "single" && (!autoplaySequence.trim() || isAutoplayRunning)) ||
              (handMode === "double" && ((!leftHandSequence.trim() && !rightHandSequence.trim()) || isAutoplayRunning))
            }
            variant="default"
          >
            {isAutoplayRunning ? "Playing..." : `Play ${handMode === "double" ? "Both Hands" : "Sequence"}`}
          </Button>
          <Button
            onClick={stopAutoplay}
            disabled={!isAutoplayRunning}
            variant="outline"
          >
            Stop
          </Button>
        </div>
      </div>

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

        {/* Multi-Instrument Selection */}
        <div className="mt-8 bg-card border border-border rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4 text-center">Multi-Instrument Layer</h3>
          <div className="flex flex-wrap gap-2 justify-center">
            {(["piano", "guitar", "electric-guitar", "violin", "tabla", "veena", "harmonium", "sitar", "bansuri", "sarod", "flute", "drums", "synth", "organ"] as InstrumentType[]).map((inst) => (
              <Button
                key={inst}
                variant={activeInstruments.includes(inst) ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  if (activeInstruments.includes(inst)) {
                    setActiveInstruments(prev => prev.filter(i => i !== inst));
                  } else {
                    setActiveInstruments(prev => [...prev, inst]);
                  }
                }}
                className="capitalize"
              >
                {inst === "electric-guitar" ? "Electric Guitar" : inst}
              </Button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground text-center mt-2">
            Select multiple instruments to layer sounds together
          </p>
        </div>

        {/* Mixer Panel */}
        <MixerPanel 
          isOpen={showMixer}
          onClose={() => setShowMixer(false)}
          settings={mixerSettings}
          onSettingsChange={setMixerSettings}
          activeInstruments={activeInstruments}
        />
      </div>
    </div>
  );
};

export default Piano;