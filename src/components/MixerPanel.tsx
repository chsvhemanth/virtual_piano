import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export interface MixerSettings {
  masterVolume: number;
  instrumentVolumes: Record<string, number>;
  tempo: number;
}

interface MixerPanelProps {
  isOpen: boolean;
  onClose: () => void;
  settings: MixerSettings;
  onSettingsChange: (settings: MixerSettings) => void;
  activeInstruments: string[];
}

const MixerPanel = ({ isOpen, onClose, settings, onSettingsChange, activeInstruments }: MixerPanelProps) => {
  if (!isOpen) return null;

  const handleMasterVolumeChange = (value: number[]) => {
    onSettingsChange({
      ...settings,
      masterVolume: value[0]
    });
  };

  const handleInstrumentVolumeChange = (instrument: string, value: number[]) => {
    onSettingsChange({
      ...settings,
      instrumentVolumes: {
        ...settings.instrumentVolumes,
        [instrument]: value[0]
      }
    });
  };

  const handleTempoChange = (value: number[]) => {
    onSettingsChange({
      ...settings,
      tempo: value[0]
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md max-h-[80vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <CardTitle>Mixer & Controls</CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>✕</Button>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Master Volume */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium">Master Volume</label>
              <span className="text-xs text-muted-foreground">{Math.round(settings.masterVolume * 100)}%</span>
            </div>
            <Slider
              value={[settings.masterVolume]}
              onValueChange={handleMasterVolumeChange}
              min={0}
              max={1}
              step={0.01}
              className="w-full"
            />
          </div>

          {/* Tempo Control */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium">Tempo (BPM)</label>
              <span className="text-xs text-muted-foreground">{settings.tempo}</span>
            </div>
            <Slider
              value={[settings.tempo]}
              onValueChange={handleTempoChange}
              min={60}
              max={200}
              step={5}
              className="w-full"
            />
          </div>

          {/* Individual Instrument Volumes */}
          {activeInstruments.length > 0 && (
            <div className="space-y-4">
              <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Instrument Levels
              </h4>
              {activeInstruments.map((instrument) => (
                <div key={instrument} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-sm capitalize">{instrument.replace('-', ' ')}</label>
                    <span className="text-xs text-muted-foreground">
                      {Math.round((settings.instrumentVolumes[instrument] || 0.7) * 100)}%
                    </span>
                  </div>
                  <Slider
                    value={[settings.instrumentVolumes[instrument] || 0.7]}
                    onValueChange={(value) => handleInstrumentVolumeChange(instrument, value)}
                    min={0}
                    max={1}
                    step={0.01}
                    className="w-full"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Quick Presets */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
              Quick Presets
            </h4>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => onSettingsChange({
                  ...settings,
                  masterVolume: 0.5,
                  tempo: 120
                })}
              >
                Classical
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => onSettingsChange({
                  ...settings,
                  masterVolume: 0.8,
                  tempo: 140
                })}
              >
                Jazz
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => onSettingsChange({
                  ...settings,
                  masterVolume: 0.9,
                  tempo: 160
                })}
              >
                Rock
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MixerPanel;