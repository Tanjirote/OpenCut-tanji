import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { useTimelineStore } from "@/stores/timeline-store";
import { MediaElement } from "@/types/timeline";
import { SparklesIcon, WandSparklesIcon } from "lucide-react";
import { PropertyGroup, PropertyItem, PropertyItemLabel } from "./property-item";

const DEFAULT_EFFECTS = {
  sharpen: 0,
  blur: 0,
  size: 20,
  speed: 20,
  strength: 14,
  twist: 100,
  feather: 0,
  roundness: 0,
};

const EFFECT_CONFIG = [
  { key: "sharpen", label: "Sharpen", min: 0, max: 100, step: 1 },
  { key: "blur", label: "Blur", min: 0, max: 100, step: 1 },
  { key: "size", label: "Size", min: 0, max: 100, step: 1 },
  { key: "speed", label: "Speed", min: 0, max: 100, step: 1 },
  { key: "strength", label: "Strength", min: 0, max: 100, step: 1 },
  { key: "twist", label: "Twist", min: 0, max: 360, step: 1 },
  { key: "feather", label: "Feather", min: 0, max: 100, step: 1 },
  { key: "roundness", label: "Roundness", min: 0, max: 100, step: 1 },
] as const;

const EFFECT_PRESETS = [
  { name: "Basic", values: DEFAULT_EFFECTS },
  {
    name: "Ripple",
    values: {
      sharpen: 0,
      blur: 4,
      size: 32,
      speed: 42,
      strength: 76,
      twist: 150,
      feather: 12,
      roundness: 10,
    },
  },
  {
    name: "Mask",
    values: {
      sharpen: 12,
      blur: 18,
      size: 25,
      speed: 20,
      strength: 35,
      twist: 95,
      feather: 68,
      roundness: 72,
    },
  },
] as const;

type EffectKey = (typeof EFFECT_CONFIG)[number]["key"];

export function MediaProperties({ element }: { element: MediaElement }) {
  const { selectedElements, updateMediaElement } = useTimelineStore();
  const selection = selectedElements.find((item) => item.elementId === element.id);
  const effects = { ...DEFAULT_EFFECTS, ...(element.effects ?? {}) };

  const updateEffect = (key: EffectKey, value: number) => {
    if (!selection) {
      return;
    }

    updateMediaElement(selection.trackId, element.id, {
      effects: {
        ...effects,
        [key]: value,
      },
    });
  };

  const applyPreset = (presetName: (typeof EFFECT_PRESETS)[number]["name"]) => {
    if (!selection) {
      return;
    }

    const preset = EFFECT_PRESETS.find((item) => item.name === presetName);
    if (!preset) {
      return;
    }

    updateMediaElement(selection.trackId, element.id, {
      effects: {
        ...preset.values,
      },
    });
  };

  return (
    <div className="space-y-5 p-5">
      <div className="space-y-1">
        <p className="text-sm font-medium text-primary">Special effects</p>
        <p className="text-xs text-muted-foreground">
          Ajustez les effets en temps réel pour ce clip sélectionné.
        </p>
      </div>

      <PropertyGroup title="Presets" className="gap-2">
        <div className="grid grid-cols-3 gap-2">
          {EFFECT_PRESETS.map((preset) => (
            <Button
              key={preset.name}
              variant="outline"
              size="sm"
              className="text-xs"
              onClick={() => applyPreset(preset.name)}
            >
              {preset.name}
            </Button>
          ))}
        </div>
      </PropertyGroup>

      <PropertyGroup title="Details" className="gap-3">
        <div className="space-y-3">
          {EFFECT_CONFIG.map((effect) => (
            <PropertyItem key={effect.key} direction="column" className="gap-2">
              <div className="flex items-center justify-between">
                <PropertyItemLabel>{effect.label}</PropertyItemLabel>
                <Input
                  type="number"
                  value={effects[effect.key]}
                  min={effect.min}
                  max={effect.max}
                  step={effect.step}
                  onChange={(event) => {
                    const nextValue = Number(event.target.value);
                    if (Number.isNaN(nextValue)) {
                      return;
                    }

                    updateEffect(
                      effect.key,
                      Math.max(effect.min, Math.min(effect.max, nextValue))
                    );
                  }}
                  className="h-7 w-16 text-xs"
                />
              </div>
              <Slider
                value={[effects[effect.key]]}
                min={effect.min}
                max={effect.max}
                step={effect.step}
                onValueChange={([value]) => updateEffect(effect.key, value)}
              />
            </PropertyItem>
          ))}
        </div>
      </PropertyGroup>

      <div className="rounded-sm border border-border/60 bg-panel-accent/40 p-3 text-xs text-muted-foreground">
        <div className="mb-1 flex items-center gap-2 text-foreground">
          <WandSparklesIcon className="size-3.5" />
          Rendu créatif
        </div>
        Combine <SparklesIcon className="inline size-3" /> ripple + feather pour un rendu type anime edit.
      </div>
    </div>
  );
}
