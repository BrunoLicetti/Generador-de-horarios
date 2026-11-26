"use client";

import React, { useState, useEffect } from "react";
import { SchedulePayload, ScheduleProposal } from "@/lib/types";
import { ScheduleCalendar } from "./ScheduleCalendar";
import {
  Trophy,
  Sparkles,
  CheckCircle2,
  Calendar,
  Layers,
  UserCheck,
  Sun,
  Laptop,
  Download,
  Printer,
  RefreshCw,
  AlertTriangle,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  FileText,
  Clock,
  BookOpen,
} from "lucide-react";

interface WizardStep5ResultsProps {
  payload: SchedulePayload;
  onPrev: () => void;
  onReset: () => void;
}

export const WizardStep5Results: React.FC<WizardStep5ResultsProps> = ({
  payload,
  onPrev,
  onReset,
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [proposals, setProposals] = useState<ScheduleProposal[]>([]);
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const [showBreakdown, setShowBreakdown] = useState(false);

  useEffect(() => {
    const fetchSchedules = async () => {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch("/api/generate-schedule", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || "Error al calcular horarios con CSP.");
        }

        const data = await res.json();
        if (data.proposals && data.proposals.length > 0) {
          setProposals(data.proposals);
        } else {
          setError(
            "No se encontró ningún horario válido sin cruces entre asignaturas u horarios inamovibles. Desactiva o libera algunos bloqueos para encontrar propuestas."
          );
        }
      } catch (err: any) {
        console.error(err);
        setError(err.message || "Error al generar los horarios óptimos.");
      } finally {
        setLoading(false);
      }
    };

    fetchSchedules();
  }, [payload]);

  const activeProposal = proposals[activeTabIdx];

  const handlePrint = () => {
    if (activeProposal) {
      const origTitle = document.title;
      document.title = `Horario_Sugerido_Opcion_${activeProposal.rank}_${activeProposal.totalCreditos}creditos`;
      window.print();
      document.title = origTitle;
    } else {
      window.print();
    }
  };

  if (loading) {
    return (
      <div className="py-16 text-center space-y-4 max-w-md mx-auto">
        <div className="w-16 h-16 mx-auto bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 border border-indigo-100 shadow-2xs">
          <RefreshCw className="w-8 h-8 animate-spin" />
        </div>
        <h3 className="text-base font-bold text-slate-800 uppercase tracking-wider">
          Ejecutando Algoritmo CSP Backtracking...
        </h3>
        <p className="text-xs text-slate-500 leading-relaxed">
          Evaluando todas las combinaciones de secciones, descartando cruces de hora y aplicando las ponderaciones de tus prioridades...
        </p>
      </div>
    );
  }

  if (error || proposals.length === 0) {
    return (
      <div className="py-12 px-6 max-w-xl mx-auto bg-white border border-slate-200 rounded-2xl shadow-xs text-center space-y-5">
        <div className="w-12 h-12 mx-auto bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-800 uppercase tracking-wider">
            Sin Propuestas Compatibles
          </h3>
          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
            {error ||
              "No se encontraron combinaciones de secciones libres de cruces de horario. Por favor, modifica tus bloqueos inamovibles o agrega más secciones."}
          </p>
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={onPrev}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-xs transition-colors flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" /> Modificar Parámetros
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Print-only Header Sheet */}
      {activeProposal && (
        <div className="hidden print:block p-6 bg-white border border-slate-300 rounded-xl space-y-4 mb-4">
          <div className="flex justify-between items-start border-b pb-3 border-slate-200">
            <div>
              <h1 className="text-xl font-bold text-slate-900 uppercase tracking-wider">
                Horario de Matrícula Sugerido - Opción #{activeProposal.rank}
              </h1>
              <p className="text-xs text-slate-600 mt-1">
                Generado por el Simulador Inteligente de Horarios CSP • Puntaje de Optimización: {activeProposal.scoreTotal} pts
              </p>
            </div>
            <div className="text-right text-xs font-mono">
              <div><strong>Créditos Totales:</strong> {activeProposal.totalCreditos}</div>
              <div><strong>Turno Preferido:</strong> {payload.preferencias.turno}</div>
            </div>
          </div>

          <div className="text-xs space-y-2">
            <div className="font-bold uppercase tracking-wider text-slate-700">Cursos Seleccionados:</div>
            <table className="w-full text-left border-collapse border border-slate-300 text-[11px]">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300">
                  <th className="p-1.5 border-r border-slate-300">Código</th>
                  <th className="p-1.5 border-r border-slate-300">Asignatura</th>
                  <th className="p-1.5 border-r border-slate-300">Sección</th>
                  <th className="p-1.5 border-r border-slate-300">Profesor</th>
                  <th className="p-1.5 border-r border-slate-300">Créditos</th>
                  <th className="p-1.5">Horarios</th>
                </tr>
              </thead>
              <tbody>
                {activeProposal.secciones.map((secItem, idx) => (
                  <tr key={idx} className="border-b border-slate-200">
                    <td className="p-1.5 font-bold border-r border-slate-200">{secItem.codigo}</td>
                    <td className="p-1.5 border-r border-slate-200">{secItem.nombre}</td>
                    <td className="p-1.5 font-mono font-bold border-r border-slate-200">{secItem.seccion.numero_seccion}</td>
                    <td className="p-1.5 border-r border-slate-200">Prof. {secItem.seccion.profesor}</td>
                    <td className="p-1.5 border-r border-slate-200">{secItem.creditos}</td>
                    <td className="p-1.5 font-mono text-[10px]">
                      {secItem.seccion.horarios.map((h) => `${h.dia} ${h.hora_inicio}:00-${h.hora_fin}:00`).join(" | ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Screen Header Banner */}
      <div className="no-print bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-emerald-600 text-white rounded-xl shadow-xs">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Resultados de la Optimización
            </span>
            <h2 className="text-xl font-bold text-slate-800 tracking-tight mt-0.5">
              Paso 5: Propuestas de Horario Generadas
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Se encontraron {proposals.length} propuesta(s) óptima(s) clasificadas por tu puntaje de satisfacción personal.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-md shadow-indigo-100 transition-all flex items-center gap-2"
          >
            <Printer className="w-4 h-4" /> Descargar PDF / Imprimir
          </button>
          <button
            onClick={onReset}
            className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold uppercase tracking-wider rounded-xl transition-colors flex items-center gap-1.5"
          >
            <RefreshCw className="w-4 h-4" /> Nueva Simulación
          </button>
        </div>
      </div>

      {/* Tabs selector */}
      <div className="no-print flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        {proposals.map((prop, idx) => {
          const isActive = activeTabIdx === idx;
          return (
            <button
              key={prop.id}
              onClick={() => setActiveTabIdx(idx)}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 shrink-0 ${
                isActive
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              Opción #{prop.rank}{" "}
              {idx === 0 ? "(Recomendada)" : idx === 1 ? "(Alternativa A)" : "(Alternativa B)"}
              <span className="ml-1 px-1.5 py-0.5 rounded bg-white/20 text-[10px] font-mono">
                {prop.scoreTotal} pts
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Proposal Overview Header */}
      {activeProposal && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold rounded-full uppercase tracking-wider">
                  Propuesta #{activeProposal.rank}
                </span>
                <span className="text-xs text-slate-500 font-mono font-bold">
                  {activeProposal.totalCreditos} Créditos Totales
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-800 mt-1">
                Puntaje Global de Optimización: {activeProposal.scoreTotal.toLocaleString()} pts
              </h3>
            </div>

            <button
              onClick={() => setShowBreakdown(!showBreakdown)}
              className="no-print text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1 uppercase tracking-wider"
            >
              {showBreakdown ? "Ocultar Detalle de Métricas" : "Ver Desglose de Puntuación"}
              {showBreakdown ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>

          {/* Metric details breakdown toggle */}
          {showBreakdown && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs animate-in fade-in">
              <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-100">
                <div className="text-slate-500 font-medium flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-indigo-500" /> Profesores
                </div>
                <div className="text-sm font-bold text-slate-800 mt-1">
                  {Math.round(activeProposal.scoreBreakdown.profesores * 100)}% Match
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  {activeProposal.scoreBreakdown.matchingFavProfessorsCount} prof. favorito(s)
                </div>
              </div>

              <div className="p-3 bg-purple-50/60 rounded-xl border border-purple-100">
                <div className="text-slate-500 font-medium flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-purple-500" /> Compacidad
                </div>
                <div className="text-sm font-bold text-slate-800 mt-1">
                  {Math.round(activeProposal.scoreBreakdown.orden * 100)}%
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  {activeProposal.scoreBreakdown.gapHours}h ventanas libres
                </div>
              </div>

              <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-100">
                <div className="text-slate-500 font-medium flex items-center gap-1">
                  <Sun className="w-3.5 h-3.5 text-amber-500" /> Turno
                </div>
                <div className="text-sm font-bold text-slate-800 mt-1">
                  {Math.round(activeProposal.scoreBreakdown.turno * 100)}%
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  Turno {payload.preferencias.turno}
                </div>
              </div>

              <div className="p-3 bg-sky-50/60 rounded-xl border border-sky-100">
                <div className="text-slate-500 font-medium flex items-center gap-1">
                  <Laptop className="w-3.5 h-3.5 text-sky-500" /> Virtualidad
                </div>
                <div className="text-sm font-bold text-slate-800 mt-1">
                  {Math.round(activeProposal.scoreBreakdown.virtualidad * 100)}%
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  {activeProposal.scoreBreakdown.restrictedDayHours}h en día restringido
                </div>
              </div>
            </div>
          )}

          {/* Course Legend */}
          <div className="space-y-2 pt-2">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Cursos Seleccionados en esta propuesta ({activeProposal.secciones.length}):
            </div>
            <div className="flex flex-wrap gap-2">
              {activeProposal.secciones.map((secItem) => (
                <div
                  key={secItem.courseId}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-2 ${secItem.color}`}
                >
                  <span>
                    <strong>{secItem.codigo}</strong> (SEC {secItem.seccion.numero_seccion}): {secItem.nombre}
                  </span>
                  <span className="text-[10px] opacity-80">| Prof. {secItem.seccion.profesor}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Interactive Calendar Component */}
      {activeProposal && (
        <div className="printable-area bg-white p-2 rounded-2xl border border-slate-200 shadow-xs">
          <ScheduleCalendar
            secciones={activeProposal.secciones}
            totalCreditos={activeProposal.totalCreditos}
          />
        </div>
      )}

      {/* Navigation Footer */}
      <div className="no-print flex items-center justify-between pt-4 border-t border-slate-200">
        <button
          onClick={onPrev}
          className="px-5 py-2.5 border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold uppercase tracking-wider rounded-xl text-xs transition-colors flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Atrás (Ajustar Prioridades)
        </button>

        <button
          onClick={onReset}
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold uppercase tracking-wider rounded-xl text-xs shadow-md shadow-indigo-100 transition-all flex items-center gap-2"
        >
          Reiniciar Simulador
        </button>
      </div>
    </div>
  );
};
