import pianoImg from "@/assets/piano.png";
import guitarImg from "@/assets/guitar.png";
import electricGuitarImg from "@/assets/electric-guitar.png";
import violinImg from "@/assets/violin.png";
import tablaImg from "@/assets/tabla.png";
import veenaImg from "@/assets/veena.png";
import harmoniumImg from "@/assets/harmonium.png";
import sitarImg from "@/assets/sitar.png";
import bansuriImg from "@/assets/bansuri.png";
import sarodImg from "@/assets/sarod.png";
import fluteImg from "@/assets/flute.png";
import drumsImg from "@/assets/drums.png";
import synthImg from "@/assets/synth.png";
import organImg from "@/assets/organ.png";

type InstrumentType = "piano" | "guitar" | "electric-guitar" | "violin" | "tabla" | "veena" | "harmonium" | "sitar" | "bansuri" | "sarod" | "flute" | "drums" | "synth" | "organ";

interface InstrumentDisplayProps {
  instrument: InstrumentType;
}

const instrumentImages = {
  piano: pianoImg,
  guitar: guitarImg,
  "electric-guitar": electricGuitarImg,
  violin: violinImg,
  tabla: tablaImg,
  veena: veenaImg,
  harmonium: harmoniumImg,
  sitar: sitarImg,
  bansuri: bansuriImg,
  sarod: sarodImg,
  flute: fluteImg,
  drums: drumsImg,
  synth: synthImg,
  organ: organImg
};

const instrumentNames = {
  piano: "Piano",
  guitar: "Acoustic Guitar",
  "electric-guitar": "Electric Guitar",
  violin: "Violin",
  tabla: "Tabla",
  veena: "Veena",
  harmonium: "Harmonium",
  sitar: "Sitar",
  bansuri: "Bansuri (Flute)",
  sarod: "Sarod",
  flute: "Flute",
  drums: "Drums",
  synth: "Synthesizer",
  organ: "Organ"
};

const InstrumentDisplay = ({ instrument }: InstrumentDisplayProps) => {
  return (
    <div className="flex flex-col items-center gap-4 bg-card border border-border rounded-lg p-6">
      <div className="w-32 h-32 flex items-center justify-center bg-background rounded-lg overflow-hidden">
        <img 
          src={instrumentImages[instrument]} 
          alt={instrumentNames[instrument]}
          className="w-full h-full object-contain"
        />
      </div>
      <h3 className="text-lg font-semibold text-center">
        {instrumentNames[instrument]}
      </h3>
    </div>
  );
};

export default InstrumentDisplay;