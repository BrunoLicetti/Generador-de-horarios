"use client";

import React, { useState } from "react";
import { Course, Preferences, OrderLevel, TurnoType, DayOfWeek } from "@/lib/types";
import {
  Sliders,
  UserCheck,
  Sun,
  Moon,
  Sunrise,
  Laptop,
  Layers,
  ArrowRight,
  ArrowLeft,
  X,
  Check,
} from "lucide-react";

interface WizardStep3PreferencesProps {
  cursos: Course[];
  preferencias: Preferences;
  setPreferencias: (p: Preferences) => void;
  onNext: () => void;
  onPrev: () => void;
}

const DAYS: DayOfWeek[] = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

export const WizardStep3Preferences: React.FC<WizardStep3PreferencesProps> = ({
  cursos,
  preferencias,
  setPreferencias,
  onNext,
  onPrev,
}) => {
  const [profSearchInput, setProfSearchInput] = useState("");

  // Gather unique teacher surnames from all courses
  const allProfessors = Array.from(
    new Set(
      cursos.flatMap((c) =>
        c.secciones.map((s) => s.profesor).filter((p) => p && p !== "Por Asignar")
      )
    )
  );

  const filteredProfs = allProfessors.filter(
    (p) =>
      p.toLowerCase().includes(profSearchInput.toLowerCase()) &&
      !preferencias.profesoresFavoritos.includes(p)
  );

  const addFavoriteProfessor = (prof: string) => {
    if (!preferencias.profesoresFavoritos.includes(prof)) {
      setPreferencias({
        ...preferencias,
        profesoresFavoritos: [...preferencias.profesoresFavoritos, prof],
      });
    }
    setProfSearchInput("");
  };

  const removeFavoriteProfessor = (prof: string) => {
    setPreferencias({
      ...preferencias,
      profesoresFavoritos: preferencias.profesoresFavoritos.filter((p) => p !== prof),
    });
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-blue-50 via-white to-indigo-50 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/40 border border-blue-100 dark:border-blue-900/50 rounded-2xl p-6 shadow-xs">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-blue-600 text-white rounded-xl shadow-sm">
            <Sliders className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Paso 3: Preferencias Personales
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Selecciona tus profesores favoritos, nivel de compacidad/orden en tus días, turno preferido y restricciones de virtualidad.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 1. Profesores Favoritos Autocomplete */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-2xs space-y-4">
          <div className="flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Profesores Favoritos
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            El simulador otorgará la máxima prioridad a las secciones dictadas por tus docentes seleccionados.
          </p>

          <div className="relative">
            <input
              type="text"
              value={profSearchInput}
              onChange={(e) => setProfSearchInput(e.target.value)}
              placeholder="Buscar docente por primer apellido..."
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />

            {profSearchInput.length > 0 && filteredProfs.length > 0 && (
              <div className="absolute z-20 left-0 right-0 mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg max-h-40 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700 text-xs">
                {filteredProfs.map((prof) => (
                  <div
                    key={prof}
                    onClick={() => addFavoriteProfessor(prof)}
                    className="p-2.5 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 cursor-pointer font-medium text-slate-800 dark:text-slate-200 flex items-center justify-between"
                  >
                    <span>Prof. {prof}</span>
                    <span className="text-indigo-600 font-bold">+ Seleccionar</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Selected chips */}
          <div className="flex flex-wrap gap-2 pt-1">
            {preferencias.profesoresFavoritos.map((prof) => (
              <span
                key={prof}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-100 text-indigo-900 dark:bg-indigo-950 dark:text-indigo-200 font-semibold text-xs rounded-full border border-indigo-200 dark:border-indigo-800"
              >
                Prof. {prof}
                <button
                  onClick={() => removeFavoriteProfessor(prof)}
                  className="hover:text-rose-600 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
            {preferencias.profesoresFavoritos.length === 0 && (
              <span className="text-xs text-slate-400 italic">
                Ningún profesor seleccionado como favorito.
              </span>
            )}
          </div>
        </div>

        {/* 2. Turno de Preferencia */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-2xs space-y-4">
          <div className="flex items-center gap-2">
            <Sun className="w-5 h-5 text-amber-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Turno de Asignatura Preferido
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Elije en qué rango del día prefieres concentrar tus horas de clase.
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            {[
              { id: "Mañana", label: "Mañana", range: "07:00 - 13:00", icon: Sunrise },
              { id: "Tarde", label: "Tarde", range: "13:00 - 18:00", icon: Sun },
              { id: "Noche", label: "Noche", range: "18:00 - 22:00", icon: Moon },
              { id: "Cualquiera", label: "Indiferente", range: "Sin restricción", icon: Sliders },
            ].map((t) => {
              const Icon = t.icon;
              const isSelected = preferencias.turno === t.id;
              return (
                <div
                  key={t.id}
                  onClick={() =>
                    setPreferencias({ ...preferencias, turno: t.id as TurnoType })
                  }
                  className={`p-3 rounded-xl border cursor-pointer transition-all flex flex-col justify-between gap-1.5 ${
                    isSelected
                      ? "border-indigo-600 bg-indigo-50/60 dark:bg-indigo-950/50 text-indigo-900 dark:text-indigo-200 font-bold"
                      : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-800/40"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Icon className="w-4 h-4 text-indigo-500" />
                    {isSelected && <Check className="w-4 h-4 text-indigo-600" />}
                  </div>
                  <div>
                    <div className="text-xs font-bold">{t.label}</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">
                      {t.range}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. Nivel de Orden (Compacidad) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-2xs space-y-4">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Nivel de Orden (Huecos Libres)
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Controla cómo evalúa el algoritmo los &quot;huecos o ventanas libres&quot; entre clases del mismo día.
          </p>

          <div className="space-y-2.5">
            {[
              {
                id: "Ordenado",
                title: "Ordenado (Sin Huecos)",
                desc: "Penalización máxima a horas libres entre clases del mismo día. Busca clases continuas.",
              },
              {
                id: "Regular",
                title: "Regular (Equilibrado)",
                desc: "Tolerancia moderada a ventanas breves de descanso o almuerzo.",
              },
              {
                id: "Flexible",
                title: "Flexible (Mayor tolerancia)",
                desc: "Acepta amplias ventanas libres si permite acomodar mejores profesores o turnos.",
              },
            ].map((o) => {
              const isSelected = preferencias.nivelOrden === o.id;
              return (
                <div
                  key={o.id}
                  onClick={() =>
                    setPreferencias({ ...preferencias, nivelOrden: o.id as OrderLevel })
                  }
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-start gap-3 ${
                    isSelected
                      ? "border-purple-600 bg-purple-50/60 dark:bg-purple-950/40 text-purple-950 dark:text-purple-200"
                      : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full border mt-0.5 flex items-center justify-center ${
                      isSelected
                        ? "border-purple-600 bg-purple-600 text-white"
                        : "border-slate-400"
                    }`}
                  >
                    {isSelected && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {o.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal mt-0.5">
                      {o.desc}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. Virtualidad */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-2xs space-y-4">
          <div className="flex items-center gap-2">
            <Laptop className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Preferencia de Virtualidad
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Si deseas minimizar las clases virtuales o evitar tener clases virtuales ciertos días específicos.
          </p>

          <div className="space-y-4 pt-1">
            <label className="flex items-center gap-3 cursor-pointer p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700">
              <input
                type="checkbox"
                checked={preferencias.menosVirtualidad}
                onChange={(e) =>
                  setPreferencias({
                    ...preferencias,
                    menosVirtualidad: e.target.checked,
                  })
                }
                className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
              />
              <div>
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Deseo Menos Virtualidad
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Aplica penalización a asignaturas dictadas en modalidad virtual en días restringidos.
                </div>
              </div>
            </label>

            {preferencias.menosVirtualidad && (
              <div className="p-3 bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 rounded-xl space-y-2 animate-in fade-in">
                <label className="block text-xs font-bold text-sky-900 dark:text-sky-200">
                  Selecciona el Día con Menos/Cero Virtualidad:
                </label>
                <select
                  value={preferencias.diaVirtualRestringido || ""}
                  onChange={(e) =>
                    setPreferencias({
                      ...preferencias,
                      diaVirtualRestringido: e.target.value as DayOfWeek,
                    })
                  }
                  className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-sky-300 dark:border-sky-700 rounded-lg text-xs font-medium text-slate-800 dark:text-slate-200"
                >
                  <option value="">Selecciona un día...</option>
                  {DAYS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            )}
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
          Atrás (Bloqueos)
        </button>

        <button
          onClick={onNext}
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-sm shadow-sm transition-all flex items-center gap-2"
        >
          Continuar a Prioridades (Trade-offs)
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
