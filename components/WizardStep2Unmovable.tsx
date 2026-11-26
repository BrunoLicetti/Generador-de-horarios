"use client";

import React, { useState } from "react";
import { BlockedSlot, DayOfWeek } from "@/lib/types";
import {
  CalendarX,
  Clock,
  ArrowRight,
  ArrowLeft,
  Trash2,
  Lock,
  Sparkles,
  CheckCircle,
} from "lucide-react";

interface WizardStep2UnmovableProps {
  activo: boolean;
  setActivo: (act: boolean) => void;
  horariosInamovibles: BlockedSlot[];
  setHorariosInamovibles: (slots: BlockedSlot[]) => void;
  onNext: () => void;
  onPrev: () => void;
}

const DAYS: DayOfWeek[] = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const HOURS = Array.from({ length: 15 }, (_, i) => i + 7); // 7:00 to 21:00

export const WizardStep2Unmovable: React.FC<WizardStep2UnmovableProps> = ({
  activo,
  setActivo,
  horariosInamovibles,
  setHorariosInamovibles,
  onNext,
  onPrev,
}) => {
  const [isMouseDown, setIsMouseDown] = useState(false);
  const [paintMode, setPaintMode] = useState<"block" | "unblock">("block");

  // Key format: `${dia}-${hora}`
  const isBlocked = (dia: DayOfWeek, hora: number): boolean => {
    return horariosInamovibles.some((s) => s.dia === dia && s.hora === hora);
  };

  const toggleSlot = (dia: DayOfWeek, hora: number) => {
    if (!activo) return;
    if (isBlocked(dia, hora)) {
      setHorariosInamovibles(
        horariosInamovibles.filter((s) => !(s.dia === dia && s.hora === hora))
      );
    } else {
      setHorariosInamovibles([...horariosInamovibles, { dia, hora }]);
    }
  };

  const handleCellMouseDown = (dia: DayOfWeek, hora: number) => {
    if (!activo) return;
    setIsMouseDown(true);
    const currentlyBlocked = isBlocked(dia, hora);
    const mode = currentlyBlocked ? "unblock" : "block";
    setPaintMode(mode);
    toggleSlot(dia, hora);
  };

  const handleCellMouseEnter = (dia: DayOfWeek, hora: number) => {
    if (!activo || !isMouseDown) return;
    const currentlyBlocked = isBlocked(dia, hora);
    if (paintMode === "block" && !currentlyBlocked) {
      setHorariosInamovibles([...horariosInamovibles, { dia, hora }]);
    } else if (paintMode === "unblock" && currentlyBlocked) {
      setHorariosInamovibles(
        horariosInamovibles.filter((s) => !(s.dia === dia && s.hora === hora))
      );
    }
  };

  // Presets
  const applyPresetLunch = () => {
    const lunchSlots: BlockedSlot[] = [];
    DAYS.forEach((d) => {
      lunchSlots.push({ dia: d, hora: 12 });
      lunchSlots.push({ dia: d, hora: 13 });
    });
    // Merge without duplicates
    const combined = [...horariosInamovibles];
    lunchSlots.forEach((ls) => {
      if (!combined.some((s) => s.dia === ls.dia && s.hora === ls.hora)) {
        combined.push(ls);
      }
    });
    setHorariosInamovibles(combined);
    setActivo(true);
  };

  const applyPresetNights = () => {
    const nightSlots: BlockedSlot[] = [];
    DAYS.forEach((d) => {
      nightSlots.push({ dia: d, hora: 20 });
      nightSlots.push({ dia: d, hora: 21 });
    });
    const combined = [...horariosInamovibles];
    nightSlots.forEach((ls) => {
      if (!combined.some((s) => s.dia === ls.dia && s.hora === ls.hora)) {
        combined.push(ls);
      }
    });
    setHorariosInamovibles(combined);
    setActivo(true);
  };

  const clearAll = () => {
    setHorariosInamovibles([]);
  };

  return (
    <div
      className="space-y-6 select-none"
      onMouseUp={() => setIsMouseDown(false)}
      onMouseLeave={() => setIsMouseDown(false)}
    >
      {/* Banner */}
      <div className="bg-gradient-to-r from-rose-50 via-white to-amber-50 dark:from-slate-900 dark:via-slate-900 dark:to-rose-950/40 border border-rose-100 dark:border-rose-900/50 rounded-2xl p-6 shadow-xs flex items-center justify-between">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-rose-600 text-white rounded-xl shadow-sm">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Paso 2: Horarios Inamovibles (Bloqueos)
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
              &quot;Pinta&quot; o selecciona las horas del calendario en las que NO puedes o NO deseas asistir a clase
              (ej. horario de trabajo, almuerzo, deporte). El algoritmo eliminará automáticamente cualquier propuesta con clases en esas horas.
            </p>
          </div>
        </div>

        {/* Toggle Switch */}
        <div className="flex items-center gap-3 bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xs">
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
            {activo ? "Bloqueos Activos" : "Desactivados"}
          </span>
          <button
            onClick={() => setActivo(!activo)}
            className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
              activo ? "bg-rose-600" : "bg-slate-300 dark:bg-slate-700"
            }`}
          >
            <div
              className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                activo ? "translate-x-6" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Quick Presets Bar */}
      {activo && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-slate-900/60 p-4 border border-slate-200 dark:border-slate-800 rounded-xl">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Atajos Rápidos de Bloqueo:
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={applyPresetLunch}
              className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-rose-50 hover:border-rose-300 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5"
            >
              <Clock className="w-3.5 h-3.5 text-rose-500" /> Almuerzo (12:00 - 14:00)
            </button>
            <button
              onClick={applyPresetNights}
              className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-rose-50 hover:border-rose-300 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5 text-rose-500" /> Noches (20:00 - 22:00)
            </button>

            {horariosInamovibles.length > 0 && (
              <button
                onClick={clearAll}
                className="px-3 py-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Limpiar Todo ({horariosInamovibles.length}h)
              </button>
            )}
          </div>
        </div>
      )}

      {/* Interactive Grid */}
      <div
        className={`bg-white dark:bg-slate-900 border rounded-2xl shadow-xs overflow-hidden transition-opacity ${
          activo
            ? "border-slate-200 dark:border-slate-800 opacity-100"
            : "border-slate-200 dark:border-slate-800 opacity-50 pointer-events-none"
        }`}
      >
        <div className="p-3 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
          <span>Haz clic y arrastra para pintar/despintar celdas bloqueadas:</span>
          <span className="font-bold text-rose-600 dark:text-rose-400">
            {horariosInamovibles.length} horas bloqueadas en total
          </span>
        </div>

        <div className="overflow-x-auto">
          <div className="min-w-[650px] grid grid-cols-7 divide-x divide-y divide-slate-200 dark:divide-slate-800 text-xs">
            {/* Header */}
            <div className="bg-slate-100 dark:bg-slate-800 p-2.5 font-bold text-slate-600 dark:text-slate-400 text-center">
              Hora
            </div>
            {DAYS.map((day) => (
              <div
                key={day}
                className="bg-slate-100 dark:bg-slate-800 p-2.5 font-bold text-slate-700 dark:text-slate-300 text-center uppercase tracking-wider"
              >
                {day}
              </div>
            ))}

            {/* Grid rows */}
            {HOURS.map((hour) => (
              <React.Fragment key={hour}>
                <div className="bg-slate-50 dark:bg-slate-900/50 p-2 text-center text-slate-500 font-mono text-[11px] font-medium flex items-center justify-center">
                  {hour.toString().padStart(2, "0")}:00
                </div>

                {DAYS.map((day) => {
                  const blocked = isBlocked(day, hour);
                  return (
                    <div
                      key={`${day}-${hour}`}
                      onMouseDown={() => handleCellMouseDown(day, hour)}
                      onMouseEnter={() => handleCellMouseEnter(day, hour)}
                      className={`h-10 cursor-pointer transition-colors p-1 flex items-center justify-center ${
                        blocked
                          ? "bg-rose-500/20 text-rose-700 dark:text-rose-300 font-bold border-l-2 border-rose-500"
                          : "hover:bg-slate-100 dark:hover:bg-slate-800/50"
                      }`}
                    >
                      {blocked && (
                        <span className="text-[10px] font-mono tracking-tight flex items-center gap-0.5">
                          <CalendarX className="w-3 h-3 text-rose-500" />
                          BLOQUEADO
                        </span>
                      )}
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
        <button
          onClick={onPrev}
          className="px-5 py-2.5 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold rounded-xl text-sm transition-colors flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Atrás (Cursos)
        </button>

        <button
          onClick={onNext}
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-sm shadow-sm transition-all flex items-center gap-2"
        >
          Continuar a Preferencias
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
