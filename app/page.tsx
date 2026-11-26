"use client";

import React, { useState } from "react";
import {
  Course,
  BlockedSlot,
  Preferences,
  MetricPriority,
  SchedulePayload,
} from "@/lib/types";
import { SAMPLE_COURSES } from "@/lib/sample-data";
import { WizardStep1Upload } from "@/components/WizardStep1Upload";
import { WizardStep2Unmovable } from "@/components/WizardStep2Unmovable";
import { WizardStep3Preferences } from "@/components/WizardStep3Preferences";
import { WizardStep4Priorities } from "@/components/WizardStep4Priorities";
import { WizardStep5Results } from "@/components/WizardStep5Results";
import {
  GraduationCap,
  Sparkles,
  Upload,
  Lock,
  Sliders,
  Layers,
  Trophy,
  CheckCircle2,
  RefreshCw,
  BookOpen,
} from "lucide-react";

const WIZARD_STEPS = [
  { id: 1, title: "1. Carga OCR", icon: Upload, desc: "Cursos y Secciones" },
  { id: 2, title: "2. Bloqueos", icon: Lock, desc: "Horarios Inamovibles" },
  { id: 3, title: "3. Preferencias", icon: Sliders, desc: "Profesores y Turnos" },
  { id: 4, title: "4. Trade-offs", icon: Layers, desc: "Prioridades CSP" },
  { id: 5, title: "5. Resultados", icon: Trophy, desc: "Horarios Óptimos" },
];

export default function HomePage() {
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Global Session State (Stateless client store)
  const [cursos, setCursos] = useState<Course[]>(SAMPLE_COURSES);
  const [horariosInamoviblesActivo, setHorariosInamoviblesActivo] = useState<boolean>(false);
  const [horariosInamovibles, setHorariosInamovibles] = useState<BlockedSlot[]>([]);
  const [preferencias, setPreferencias] = useState<Preferences>({
    profesoresFavoritos: ["García", "Mendoza"],
    nivelOrden: "Ordenado",
    menosVirtualidad: false,
    diaVirtualRestringido: "Viernes",
    turno: "Mañana",
  });
  const [prioridades, setPrioridades] = useState<MetricPriority[]>([
    "Profesores",
    "Orden",
    "Turno",
    "Virtualidad",
  ]);

  const schedulePayload: SchedulePayload = {
    cursos,
    horariosInamoviblesActivo,
    horariosInamovibles,
    preferencias,
    prioridades,
  };

  const handleReset = () => {
    setCursos(SAMPLE_COURSES);
    setHorariosInamoviblesActivo(false);
    setHorariosInamovibles([]);
    setPreferencias({
      profesoresFavoritos: ["García", "Mendoza"],
      nivelOrden: "Ordenado",
      menosVirtualidad: false,
      diaVirtualRestringido: "Viernes",
      turno: "Mañana",
    });
    setPrioridades(["Profesores", "Orden", "Turno", "Virtualidad"]);
    setCurrentStep(1);
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col font-sans antialiased">
      {/* Top Header Navigation - Sleek Glass */}
      <header className="no-print sticky top-0 z-40 header-glass">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-xs">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-sm font-extrabold tracking-wider uppercase text-slate-800 flex items-center gap-2">
                Simulador de Horarios de Matrícula
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                  <Sparkles className="w-3 h-3 text-indigo-500" /> CSP Engine + Gemini
                </span>
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">
                Optimizador multi-captura e inteligencia algorítmica
              </p>
            </div>
          </div>

          <button
            onClick={handleReset}
            className="px-3 py-1.5 border border-slate-200 hover:bg-slate-100 rounded-xl text-xs font-semibold text-slate-600 transition-colors flex items-center gap-1.5 shadow-2xs"
            title="Reiniciar sesión y volver a cargar ejemplo"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-400" /> Resetear Sesión
          </button>
        </div>
      </header>

      {/* Main Wizard Container */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 space-y-8">
        {/* Wizard Stepper Navigation Header */}
        <div className="no-print stepper-nav bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs overflow-x-auto">
          <div className="min-w-[650px] flex items-center justify-between relative">
            {WIZARD_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isActive = currentStep === step.id;
              const isCompleted = currentStep > step.id;

              return (
                <React.Fragment key={step.id}>
                  <button
                    onClick={() => {
                      if (step.id <= currentStep) {
                        setCurrentStep(step.id);
                      }
                    }}
                    disabled={step.id > currentStep}
                    className={`flex items-center gap-3 p-2 rounded-xl transition-all ${
                      isActive
                        ? "bg-indigo-50 text-indigo-700 font-bold"
                        : isCompleted
                        ? "text-slate-700 hover:bg-slate-50 cursor-pointer"
                        : "text-slate-400 opacity-60 cursor-not-allowed"
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs transition-colors shadow-2xs ${
                        isActive
                          ? "bg-indigo-600 text-white"
                          : isCompleted
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-4 h-4" />}
                    </div>

                    <div className="text-left">
                      <div className="text-xs font-bold leading-tight uppercase tracking-wider">{step.title}</div>
                      <div className="text-[10px] text-slate-400 font-normal">{step.desc}</div>
                    </div>
                  </button>

                  {idx < WIZARD_STEPS.length - 1 && (
                    <div className="flex-1 h-0.5 mx-2 bg-slate-200 hidden md:block" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Step Views */}
        <div className="transition-all duration-200">
          {currentStep === 1 && (
            <WizardStep1Upload
              cursos={cursos}
              setCursos={setCursos}
              onNext={() => setCurrentStep(2)}
            />
          )}

          {currentStep === 2 && (
            <WizardStep2Unmovable
              activo={horariosInamoviblesActivo}
              setActivo={setHorariosInamoviblesActivo}
              horariosInamovibles={horariosInamovibles}
              setHorariosInamovibles={setHorariosInamovibles}
              onNext={() => setCurrentStep(3)}
              onPrev={() => setCurrentStep(1)}
            />
          )}

          {currentStep === 3 && (
            <WizardStep3Preferences
              cursos={cursos}
              preferencias={preferencias}
              setPreferencias={setPreferencias}
              onNext={() => setCurrentStep(4)}
              onPrev={() => setCurrentStep(2)}
            />
          )}

          {currentStep === 4 && (
            <WizardStep4Priorities
              prioridades={prioridades}
              setPrioridades={setPrioridades}
              onNext={() => setCurrentStep(5)}
              onPrev={() => setCurrentStep(3)}
            />
          )}

          {currentStep === 5 && (
            <WizardStep5Results
              payload={schedulePayload}
              onPrev={() => setCurrentStep(4)}
              onReset={handleReset}
            />
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="no-print mt-auto border-t border-slate-200 py-6 bg-white text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>
            © {new Date().getFullYear()} Simulador de Horarios de Matrícula - Algoritmo CSP + Gemini OCR
          </p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-slate-400">
              <BookOpen className="w-3.5 h-3.5" /> Backtracking CSP
            </span>
            <span className="flex items-center gap-1 text-indigo-600 font-bold">
              <Sparkles className="w-3.5 h-3.5" /> Multicaptura Acumulativa
            </span>
          </div>
        </div>
      </footer>
    </main>
  );
}
