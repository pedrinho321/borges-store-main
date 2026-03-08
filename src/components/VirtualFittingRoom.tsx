import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { Ruler, Weight, Sparkles, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface VirtualFittingRoomProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sizeOptions: string[];
  category: string;
  productName: string;
}

type FitPreference = "slim" | "regular" | "oversized";

const fitLabels: Record<FitPreference, { label: string; desc: string }> = {
  slim: { label: "Justo", desc: "Mais rente ao corpo" },
  regular: { label: "Regular", desc: "Caimento padrão" },
  oversized: { label: "Oversized", desc: "Largo e confortável" },
};

function recommendSize(
  height: number,
  weight: number,
  sizeOptions: string[],
  category: string,
  fit: FitPreference
): string {
  if (!sizeOptions.length) return "Único";

  const bmi = weight / ((height / 100) ** 2);
  const fitOffset = fit === "slim" ? -1 : fit === "oversized" ? 1 : 0;

  const clothingSizes = ["PP", "P", "M", "G", "GG", "XGG"];
  const shoeSizes = ["38", "39", "40", "41", "42", "43", "44"];

  const findClosest = (target: string, pool: string[], options: string[]): string => {
    const available = options.find((s) => s === target);
    if (available) return available;
    const targetIdx = pool.indexOf(target);
    for (let d = 1; d <= pool.length; d++) {
      if (targetIdx - d >= 0) {
        const match = options.find((s) => s === pool[targetIdx - d]);
        if (match) return match;
      }
      if (targetIdx + d < pool.length) {
        const match = options.find((s) => s === pool[targetIdx + d]);
        if (match) return match;
      }
    }
    return options[Math.floor(options.length / 2)];
  };

  if (
    category === "roupas" ||
    category === "vestuario" ||
    category === "bones" ||
    category === "acessorios" ||
    category === "itens-utilitarios"
  ) {
    let idx: number;
    if (bmi < 20 && height < 170) idx = 0;
    else if (bmi < 22 && height < 175) idx = 1;
    else if (bmi < 25) idx = 2;
    else if (bmi < 28) idx = 3;
    else if (bmi < 32) idx = 4;
    else idx = 5;

    idx = Math.max(0, Math.min(clothingSizes.length - 1, idx + fitOffset));
    return findClosest(clothingSizes[idx], clothingSizes, sizeOptions);
  }

  if (
    category === "tenis" ||
    category === "chinelos" ||
    category === "calcados"
  ) {
    let shoeIdx: number;
    if (height < 165) shoeIdx = 0;
    else if (height < 170) shoeIdx = 1;
    else if (height < 175) shoeIdx = 2;
    else if (height < 180) shoeIdx = 3;
    else if (height < 185) shoeIdx = 4;
    else if (height < 190) shoeIdx = 5;
    else shoeIdx = 6;

    shoeIdx = Math.max(0, Math.min(shoeSizes.length - 1, shoeIdx + fitOffset));
    return findClosest(shoeSizes[shoeIdx], shoeSizes, sizeOptions);
  }

  if (category === "perfumaria") {
    const volumes = ["50ml", "100ml", "200ml"];
    const mid = Math.floor(sizeOptions.length / 2);
    return sizeOptions[Math.max(0, Math.min(sizeOptions.length - 1, mid + fitOffset))];
  }

  const mid = Math.floor(sizeOptions.length / 2);
  if (bmi < 22 && height < 170) return sizeOptions[Math.max(0, mid - 1 + fitOffset)];
  if (bmi > 28 || height > 185)
    return sizeOptions[Math.min(sizeOptions.length - 1, mid + 1 + fitOffset)];
  return sizeOptions[Math.max(0, Math.min(sizeOptions.length - 1, mid + fitOffset))];
}

/* ---------- SVG Avatar ---------- */
function DynamicAvatar({
  height,
  weight,
  category,
}: {
  height: number;
  weight: number;
  category: string;
}) {
  const bmi = weight / ((height / 100) ** 2);

  // Normalize values for visual scaling
  const widthFactor = Math.min(1.55, Math.max(0.7, bmi / 23));
  const heightFactor = Math.min(1.2, Math.max(0.82, height / 178));

  // Body part dimensions derived from factors
  const headR = 18;
  const neckW = 6 * widthFactor;
  const shoulderW = 44 * widthFactor;
  const chestW = 40 * widthFactor;
  const waistW = 34 * widthFactor;
  const hipW = 38 * widthFactor;
  const torsoH = 58 * heightFactor;
  const legH = 72 * heightFactor;
  const armW = 7 * widthFactor;

  const cx = 120;
  const headY = 32;
  const neckY = headY + headR + 2;
  const shoulderY = neckY + 10;
  const waistY = shoulderY + torsoH * 0.55;
  const hipY = shoulderY + torsoH;
  const kneeY = hipY + legH * 0.5;
  const ankleY = hipY + legH;

  const legGap = hipW * 0.18;

  // Clothing overlay (hoodie/tshirt)
  const isClothing =
    category === "roupas" ||
    category === "vestuario" ||
    !["tenis", "chinelos", "calcados", "relogios", "perfumaria"].includes(category);

  const clothingPadding = 4;

  return (
    <svg
      viewBox="0 0 240 280"
      className="w-full h-full"
      style={{ filter: "drop-shadow(0 4px 24px hsl(38 75% 55% / 0.08))" }}
    >
      <defs>
        <linearGradient id="skin-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="hsl(0 0% 45%)" />
          <stop offset="100%" stopColor="hsl(0 0% 32%)" />
        </linearGradient>
        <linearGradient id="clothing-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="hsl(0 0% 22%)" />
          <stop offset="100%" stopColor="hsl(0 0% 14%)" />
        </linearGradient>
        <linearGradient id="pants-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="hsl(0 0% 16%)" />
          <stop offset="100%" stopColor="hsl(0 0% 10%)" />
        </linearGradient>
        <linearGradient id="gold-glow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="hsl(38 75% 55% / 0.15)" />
          <stop offset="100%" stopColor="hsl(38 75% 55% / 0.02)" />
        </linearGradient>
      </defs>

      {/* Subtle glow behind avatar */}
      <ellipse cx={cx} cy={ankleY - 20} rx={shoulderW + 20} ry={ankleY * 0.45} fill="url(#gold-glow)" />

      {/* --- BODY --- */}
      <g style={{ transition: "all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)" }}>
        {/* Head */}
        <circle cx={cx} cy={headY} r={headR} fill="url(#skin-grad)" />
        {/* Neck */}
        <rect
          x={cx - neckW / 2}
          y={neckY}
          width={neckW}
          height={10}
          rx={neckW / 3}
          fill="url(#skin-grad)"
          style={{ transition: "all 0.5s ease" }}
        />

        {/* Torso (skin layer) */}
        <path
          d={`
            M ${cx - shoulderW / 2} ${shoulderY}
            Q ${cx - chestW / 2} ${shoulderY + torsoH * 0.25} ${cx - waistW / 2} ${waistY}
            Q ${cx - hipW / 2 - 2} ${hipY - 4} ${cx - hipW / 2} ${hipY}
            L ${cx + hipW / 2} ${hipY}
            Q ${cx + hipW / 2 + 2} ${hipY - 4} ${cx + waistW / 2} ${waistY}
            Q ${cx + chestW / 2} ${shoulderY + torsoH * 0.25} ${cx + shoulderW / 2} ${shoulderY}
            Z
          `}
          fill="url(#skin-grad)"
          style={{ transition: "all 0.5s ease" }}
        />

        {/* Arms */}
        {[-1, 1].map((side) => (
          <path
            key={side}
            d={`
              M ${cx + side * (shoulderW / 2)} ${shoulderY + 2}
              Q ${cx + side * (shoulderW / 2 + armW + 6)} ${shoulderY + torsoH * 0.4}
                ${cx + side * (shoulderW / 2 + armW * 0.6)} ${hipY + 8}
              Q ${cx + side * (shoulderW / 2 + armW * 0.6 - 2)} ${hipY + 12}
                ${cx + side * (shoulderW / 2 + armW * 0.1)} ${hipY + 8}
              Q ${cx + side * (shoulderW / 2 - armW + 4)} ${shoulderY + torsoH * 0.4}
                ${cx + side * (shoulderW / 2 - 2)} ${shoulderY + 4}
              Z
            `}
            fill="url(#skin-grad)"
            style={{ transition: "all 0.5s ease" }}
          />
        ))}

        {/* --- CLOTHING OVERLAY --- */}
        {isClothing && (
          <path
            d={`
              M ${cx - shoulderW / 2 - clothingPadding} ${shoulderY - 2}
              Q ${cx - chestW / 2 - clothingPadding} ${shoulderY + torsoH * 0.25} ${cx - waistW / 2 - clothingPadding * 0.8} ${waistY}
              Q ${cx - hipW / 2 - clothingPadding - 1} ${hipY - 2} ${cx - hipW / 2 - clothingPadding * 0.5} ${hipY + 6}
              L ${cx + hipW / 2 + clothingPadding * 0.5} ${hipY + 6}
              Q ${cx + hipW / 2 + clothingPadding + 1} ${hipY - 2} ${cx + waistW / 2 + clothingPadding * 0.8} ${waistY}
              Q ${cx + chestW / 2 + clothingPadding} ${shoulderY + torsoH * 0.25} ${cx + shoulderW / 2 + clothingPadding} ${shoulderY - 2}
              Z
            `}
            fill="url(#clothing-grad)"
            stroke="hsl(38 75% 55% / 0.25)"
            strokeWidth={0.8}
            opacity={0.88}
            style={{ transition: "all 0.5s ease" }}
          />
        )}
        {/* Clothing sleeve hints */}
        {isClothing &&
          [-1, 1].map((side) => (
            <path
              key={`sleeve-${side}`}
              d={`
                M ${cx + side * (shoulderW / 2 + clothingPadding)} ${shoulderY}
                Q ${cx + side * (shoulderW / 2 + armW + 8)} ${shoulderY + torsoH * 0.2}
                  ${cx + side * (shoulderW / 2 + armW + 2)} ${shoulderY + torsoH * 0.35}
                Q ${cx + side * (shoulderW / 2 + armW - 4)} ${shoulderY + torsoH * 0.28}
                  ${cx + side * (shoulderW / 2 - 4)} ${shoulderY + 3}
                Z
              `}
              fill="url(#clothing-grad)"
              stroke="hsl(38 75% 55% / 0.15)"
              strokeWidth={0.5}
              opacity={0.85}
              style={{ transition: "all 0.5s ease" }}
            />
          ))}

        {/* Collar detail */}
        {isClothing && (
          <ellipse
            cx={cx}
            cy={shoulderY - 1}
            rx={neckW + 4}
            ry={5}
            fill="none"
            stroke="hsl(38 75% 55% / 0.3)"
            strokeWidth={1}
            style={{ transition: "all 0.5s ease" }}
          />
        )}

        {/* Legs */}
        {[-1, 1].map((side) => (
          <path
            key={`leg-${side}`}
            d={`
              M ${cx + side * legGap} ${hipY}
              L ${cx + side * (hipW / 2)} ${hipY}
              Q ${cx + side * (hipW / 2 - 2)} ${kneeY} ${cx + side * (hipW / 2 - 4)} ${ankleY}
              L ${cx + side * (legGap + 2)} ${ankleY}
              Q ${cx + side * (legGap + 4)} ${kneeY} ${cx + side * legGap} ${hipY}
              Z
            `}
            fill="url(#pants-grad)"
            stroke="hsl(0 0% 20%)"
            strokeWidth={0.3}
            style={{ transition: "all 0.5s ease" }}
          />
        ))}

        {/* Shoes */}
        {[-1, 1].map((side) => (
          <ellipse
            key={`shoe-${side}`}
            cx={cx + side * ((hipW / 2 - 4 + legGap + 2) / 2)}
            cy={ankleY + 4}
            rx={(hipW / 2 - 4 - legGap - 2) / 2 + 4}
            ry={5}
            fill="hsl(0 0% 12%)"
            stroke="hsl(0 0% 18%)"
            strokeWidth={0.5}
            style={{ transition: "all 0.5s ease" }}
          />
        ))}
      </g>

      {/* Height reference lines */}
      <line x1={218} y1={headY - headR} x2={218} y2={ankleY + 9} stroke="hsl(38 75% 55% / 0.2)" strokeWidth={0.5} strokeDasharray="2 2" />
      <line x1={214} y1={headY - headR} x2={222} y2={headY - headR} stroke="hsl(38 75% 55% / 0.3)" strokeWidth={0.5} />
      <line x1={214} y1={ankleY + 9} x2={222} y2={ankleY + 9} stroke="hsl(38 75% 55% / 0.3)" strokeWidth={0.5} />
    </svg>
  );
}

/* ---------- Main Component ---------- */
export default function VirtualFittingRoom({
  open,
  onOpenChange,
  sizeOptions,
  category,
  productName,
}: VirtualFittingRoomProps) {
  const { user } = useAuth();
  const [height, setHeight] = useState(170);
  const [weight, setWeight] = useState(70);
  const [fit, setFit] = useState<FitPreference>("regular");
  const [loaded, setLoaded] = useState(false);
  const saveTimeout = useRef<ReturnType<typeof setTimeout>>();

  // Load saved measurements
  useEffect(() => {
    if (!user || loaded) return;
    (async () => {
      const { data } = await supabase
        .from("user_measurements")
        .select("height, weight, fit_preference")
        .eq("user_id", user.id)
        .maybeSingle();
      if (data) {
        setHeight(data.height);
        setWeight(data.weight);
        setFit((data.fit_preference as FitPreference) || "regular");
      }
      setLoaded(true);
    })();
  }, [user, loaded]);

  // Auto-save with debounce
  const saveMeasurements = useCallback(
    (h: number, w: number, f: FitPreference) => {
      if (!user) return;
      if (saveTimeout.current) clearTimeout(saveTimeout.current);
      saveTimeout.current = setTimeout(async () => {
        await supabase.from("user_measurements").upsert(
          { user_id: user.id, height: h, weight: w, fit_preference: f },
          { onConflict: "user_id" }
        );
      }, 800);
    },
    [user]
  );

  const updateHeight = useCallback((v: number[]) => {
    setHeight(v[0]);
    saveMeasurements(v[0], weight, fit);
  }, [weight, fit, saveMeasurements]);

  const updateWeight = useCallback((v: number[]) => {
    setWeight(v[0]);
    saveMeasurements(height, v[0], fit);
  }, [height, fit, saveMeasurements]);

  const updateFit = useCallback((f: FitPreference) => {
    setFit(f);
    saveMeasurements(height, weight, f);
  }, [height, weight, saveMeasurements]);

  const recommended = useMemo(
    () => recommendSize(height, weight, sizeOptions, category, fit),
    [height, weight, sizeOptions, category, fit]
  );

  const handleSelect = useCallback(() => {
    onOpenChange(false);
  }, [onOpenChange]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl p-0 overflow-hidden border-border/50 bg-card shadow-2xl shadow-primary/5">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.1fr]">
          {/* LEFT: Avatar Panel */}
          <div className="relative bg-gradient-to-b from-secondary/80 to-card flex flex-col items-center justify-center p-6 min-h-[320px] md:min-h-[480px] border-b md:border-b-0 md:border-r border-border/30">
            {/* Top badge */}
            <div className="absolute top-4 left-4 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20">
              <Sparkles className="w-3 h-3 text-primary" />
              <span className="text-[10px] font-display uppercase tracking-widest text-primary">
                Provador Virtual
              </span>
            </div>

            {/* Dynamic Avatar */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="w-52 h-64 md:w-60 md:h-72"
            >
              <DynamicAvatar height={height} weight={weight} category={category} />
            </motion.div>

            {/* Measurements display */}
            <div className="flex gap-6 mt-4">
              <div className="text-center">
                <span className="block font-mono text-lg font-bold text-foreground">
                  {(height / 100).toFixed(2)}
                </span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
                  metros
                </span>
              </div>
              <div className="w-px bg-border/40" />
              <div className="text-center">
                <span className="block font-mono text-lg font-bold text-foreground">
                  {weight}
                </span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
                  kg
                </span>
              </div>
              <div className="w-px bg-border/40" />
              <div className="text-center">
                <span className="block font-mono text-lg font-bold text-primary">
                  {recommended}
                </span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
                  tamanho
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT: Controls Panel */}
          <div className="p-6 flex flex-col">
            <DialogHeader className="mb-6">
              <DialogTitle className="font-display text-lg uppercase tracking-wider">
                Encontre seu tamanho
              </DialogTitle>
              <DialogDescription className="text-muted-foreground text-xs leading-relaxed">
                Ajuste suas medidas e preferência de caimento para{" "}
                <span className="text-foreground font-medium">{productName}</span>.
              </DialogDescription>
            </DialogHeader>

            {/* Sliders */}
            <div className="space-y-6 flex-1">
              {/* Height slider */}
              <div>
                <div className="flex justify-between items-center mb-2.5">
                  <label className="font-display text-[11px] uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
                    <Ruler className="w-3.5 h-3.5 text-primary/70" />
                    Altura
                  </label>
                  <span className="font-mono text-sm text-foreground font-bold tabular-nums">
                    {(height / 100).toFixed(2)}m
                  </span>
                </div>
                <Slider
                  value={[height]}
                  onValueChange={updateHeight}
                  min={140}
                  max={220}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between mt-1.5">
                  <span className="text-[9px] text-muted-foreground/60 font-mono">1.40m</span>
                  <span className="text-[9px] text-muted-foreground/60 font-mono">2.20m</span>
                </div>
              </div>

              {/* Weight slider */}
              <div>
                <div className="flex justify-between items-center mb-2.5">
                  <label className="font-display text-[11px] uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
                    <Weight className="w-3.5 h-3.5 text-primary/70" />
                    Peso
                  </label>
                  <span className="font-mono text-sm text-foreground font-bold tabular-nums">
                    {weight}kg
                  </span>
                </div>
                <Slider
                  value={[weight]}
                  onValueChange={updateWeight}
                  min={40}
                  max={150}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between mt-1.5">
                  <span className="text-[9px] text-muted-foreground/60 font-mono">40kg</span>
                  <span className="text-[9px] text-muted-foreground/60 font-mono">150kg</span>
                </div>
              </div>

              {/* Fit Preference */}
              <div>
                <label className="font-display text-[11px] uppercase tracking-widest text-muted-foreground mb-2.5 block">
                  Preferência de Caimento
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(Object.entries(fitLabels) as [FitPreference, { label: string; desc: string }][]).map(
                    ([key, { label, desc }]) => (
                      <button
                        key={key}
                        onClick={() => updateFit(key)}
                        className={`relative rounded-lg border p-3 text-left transition-all duration-200 ${
                          fit === key
                            ? "border-primary bg-primary/8 shadow-sm shadow-primary/10"
                            : "border-border/50 bg-secondary/30 hover:border-border hover:bg-secondary/50"
                        }`}
                      >
                        {fit === key && (
                          <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                            <Check className="w-2.5 h-2.5 text-primary-foreground" />
                          </div>
                        )}
                        <span
                          className={`block text-xs font-semibold mb-0.5 ${
                            fit === key ? "text-primary" : "text-foreground"
                          }`}
                        >
                          {label}
                        </span>
                        <span className="block text-[10px] text-muted-foreground leading-tight">
                          {desc}
                        </span>
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>

            {/* Result */}
            <AnimatePresence mode="wait">
              <motion.div
                key={recommended}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="mt-6 rounded-lg bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border border-primary/20 p-4"
              >
                <p className="text-xs text-muted-foreground mb-1">
                  Tamanho recomendado para você:
                </p>
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-3xl font-bold text-primary tracking-wider">
                    {recommended}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    • Caimento {fitLabels[fit].label.toLowerCase()}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* CTA */}
            <button
              onClick={handleSelect}
              className="mt-4 w-full bg-primary text-primary-foreground font-display uppercase tracking-widest py-3.5 rounded-lg text-sm font-semibold hover:opacity-90 transition-all duration-200 shadow-lg shadow-primary/15"
            >
              Selecionar {recommended}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
