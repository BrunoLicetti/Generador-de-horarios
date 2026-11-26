"use client";

import React, { useState } from "react";
import { SelectedCourseSection, DayOfWeek } from "@/lib/types";
import { Clock, MapPin, User, Laptop, Building2, Info, ChevronDown, ChevronUp } from "lucide-react";

interface ScheduleCalendarProps {
  secciones: SelectedCourseSection[];
  totalCreditos?: number;
  readOnly?: boolean;
  highlightedCourseId?: string | null;
}

const DAYS: DayOfWeek[] = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const HOURS = Array.from({ length: 16 }, (_, i) => i + 7); // 7:00 to 22:00

export const ScheduleCalendar: React.FC<ScheduleCalendarProps> = ({
  secciones,
  totalCreditos,
  highlightedCourseId,
}) => {
  const [activeSlotModal, setActiveSlotModal] = useState<{
    course: SelectedCourseSection;
    slot: any;
  } | null>(null);

  // Map slots to calendar cells
  // cellKey: `${day}-${hour}`
  const gridMap: Record<
    string,
    { course: SelectedCourseSection; slot: any; isStart: boolean; duration: number }[]
  > = {};

  secciones.forEach((item) => {
    item.seccion.horarios.forEach((slot) => {
      const day = slot.dia;
      const start = slot.hora_inicio;
      const end = slot.hora_fin;
      const duration = Math.max(1, end - start);

      for (let h = start; h < end; h++) {
        const key = `${day}-${h}`;
        if (!gridMap[key]) gridMap[key] = [];
        gridMap[key].push({
          course: item,
          slot,
          isStart: h === start,
          duration,
        });
      }
    });
  });

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Calendar Grid Container */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <div className="min-w-[720px] grid grid-cols-7 divide-x divide-y divide-slate-200 text-xs">
            {/* Header row */}
            <div className="bg-slate-100 p-3 font-bold text-slate-500 uppercase tracking-wider text-center flex items-center justify-center">
              Hora
            </div>
            {DAYS.map((day) => (
              <div
                key={day}
                className="bg-slate-100 p-3 font-bold text-slate-700 uppercase tracking-wider text-center"
              >
                {day}
              </div>
            ))}

            {/* Hour Rows */}
            {HOURS.map((hour) => (
              <React.Fragment key={hour}>
                {/* Hour label */}
                <div className="bg-slate-50 p-2 text-center text-slate-500 font-mono text-[11px] flex items-center justify-center font-medium">
                  {hour.toString().padStart(2, "0")}:00 - {(hour + 1).toString().padStart(2, "0")}:00
                </div>

                {/* Day Columns for current hour */}
                {DAYS.map((day) => {
                  const key = `${day}-${hour}`;
                  const cellItems = gridMap[key] || [];

                  return (
                    <div
                      key={key}
                      className="min-h-[48px] p-1 relative transition-colors hover:bg-slate-50/60"
                    >
                      {cellItems.map((cell, idx) => {
                        const { course, slot, isStart } = cell;
                        const isHighlighted = highlightedCourseId === course.courseId;

                        return (
                          <div
                            key={`${course.courseId}-${idx}`}
                            onClick={() => setActiveSlotModal({ course, slot })}
                            className={`w-full h-full rounded-md p-1.5 cursor-pointer border shadow-2xs transition-all duration-150 transform hover:scale-[1.01] hover:z-10 ${
                              course.color || "course-indigo"
                            } ${
                              isHighlighted
                                ? "ring-2 ring-indigo-600 ring-offset-1 font-semibold"
                                : ""
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-bold tracking-tight text-[11px] truncate">
                                {course.codigo} - SEC {course.seccion.numero_seccion}
                              </span>
                              {slot.modalidad === "Virtual" ? (
                                <span className="inline-flex items-center text-[10px] bg-sky-500/10 text-sky-700 px-1 rounded font-medium">
                                  <Laptop className="w-2.5 h-2.5 mr-0.5" /> Virt
                                </span>
                              ) : (
                                <span className="inline-flex items-center text-[10px] opacity-75">
                                  <Building2 className="w-2.5 h-2.5 mr-0.5" /> Pres
                                </span>
                              )}
                            </div>

                            {isStart && (
                              <div className="mt-0.5 text-[10px] opacity-90 truncate leading-tight">
                                {course.nombre}
                                <div className="flex items-center gap-1 font-mono text-[9px] mt-0.5 opacity-80">
                                  <User className="w-2.5 h-2.5" />
                                  Prof. {course.seccion.profesor}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Course Detail Modal */}
      {activeSlotModal && (
        <div className="no-print fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-md w-full p-6 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 uppercase tracking-wider">
                  {activeSlotModal.course.codigo}
                </span>
                <h3 className="text-base font-bold text-slate-800 mt-1">
                  {activeSlotModal.course.nombre}
                </h3>
              </div>
              <button
                onClick={() => setActiveSlotModal(null)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs text-slate-600">
              <div className="flex items-center justify-between border-b pb-2 border-slate-100">
                <span className="font-medium text-slate-400 uppercase tracking-wider">Sección:</span>
                <span className="font-bold text-slate-800 font-mono">
                  {activeSlotModal.course.seccion.numero_seccion}
                </span>
              </div>
              <div className="flex items-center justify-between border-b pb-2 border-slate-100">
                <span className="font-medium text-slate-400 uppercase tracking-wider">Profesor:</span>
                <span className="font-bold text-slate-800">
                  Prof. {activeSlotModal.course.seccion.profesor}
                </span>
              </div>
              <div className="flex items-center justify-between border-b pb-2 border-slate-100">
                <span className="font-medium text-slate-400 uppercase tracking-wider">Créditos:</span>
                <span className="font-bold text-slate-800">
                  {activeSlotModal.course.creditos}
                </span>
              </div>
              <div className="flex items-center justify-between border-b pb-2 border-slate-100">
                <span className="font-medium text-slate-400 uppercase tracking-wider">Horario:</span>
                <span className="font-bold text-slate-800 flex items-center gap-1 font-mono">
                  <Clock className="w-3.5 h-3.5 text-indigo-500" />
                  {activeSlotModal.slot.dia} {activeSlotModal.slot.hora_inicio}:00 - {activeSlotModal.slot.hora_fin}:00
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-medium text-slate-400 uppercase tracking-wider">Modalidad:</span>
                <span className="font-bold text-slate-800">
                  {activeSlotModal.slot.modalidad || "Presencial"}
                </span>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setActiveSlotModal(null)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold uppercase tracking-wider rounded-xl text-xs transition-colors"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
