"use client";

import React, { useState } from "react";
import { Course, Section, TimeSlot, DayOfWeek } from "@/lib/types";
import { SAMPLE_COURSES } from "@/lib/sample-data";
import {
  Upload,
  Sparkles,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  BookOpen,
  User,
  Clock,
  Laptop,
  Building2,
  ArrowRight,
  FileImage,
  RefreshCw,
  Layers,
  AlertCircle,
  FileCheck,
} from "lucide-react";

interface WizardStep1UploadProps {
  cursos: Course[];
  setCursos: React.Dispatch<React.SetStateAction<Course[]>> | ((cursos: Course[]) => void);
  onNext: () => void;
}

const DAYS_LIST: DayOfWeek[] = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

export const WizardStep1Upload: React.FC<WizardStep1UploadProps> = ({
  cursos,
  setCursos,
  onNext,
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  // State for manual modal editing/creation
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);

  /**
   * Smart course merge function:
   * Appends or merges new courses/sections from OCR into existing memory array
   */
  const mergeCourses = (existing: Course[], incoming: Course[]): { updated: Course[]; addedCount: number } => {
    let addedCoursesCount = 0;
    const result = existing.map((c) => ({
      ...c,
      secciones: [...c.secciones],
    }));

    incoming.forEach((inCourse) => {
      const inCode = (inCourse.codigo || "").trim().toUpperCase();
      const inName = (inCourse.nombre || "").trim().toUpperCase();

      // Find if course already exists in memory by code or name
      const existingIdx = result.findIndex((c) => {
        const cCode = (c.codigo || "").trim().toUpperCase();
        const cName = (c.nombre || "").trim().toUpperCase();
        return (cCode && cCode === inCode) || (cName && cName === inName);
      });

      if (existingIdx >= 0) {
        // Course exists! Merge unique sections
        const targetCourse = result[existingIdx];
        let mergedSectionAdded = false;

        inCourse.secciones.forEach((inSec) => {
          const secExists = targetCourse.secciones.some(
            (s) => s.numero_seccion === inSec.numero_seccion
          );

          if (!secExists) {
            targetCourse.secciones.push({
              ...inSec,
              id: `s_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
            });
            mergedSectionAdded = true;
          }
        });

        if (mergedSectionAdded) {
          addedCoursesCount++;
        }
      } else {
        // Brand new course
        result.push({
          ...inCourse,
          id: `c_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          secciones: inCourse.secciones.map((s, idx) => ({
            ...s,
            id: `s_${Date.now()}_${idx}_${Math.random().toString(36).substring(2, 6)}`,
          })),
        });
        addedCoursesCount++;
      }
    });

    return { updated: result, addedCount: addedCoursesCount };
  };

  const handleMultipleFilesUpload = async (files: FileList | File[]) => {
    const fileArray = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (fileArray.length === 0) {
      setUploadError("Por favor selecciona un archivo de imagen válido (PNG, JPG, WEBP).");
      return;
    }

    setIsUploading(true);
    setUploadError(null);
    setUploadMessage(null);

    let currentMemory = [...cursos];
    let totalAdded = 0;
    let processedFiles = 0;

    for (let i = 0; i < fileArray.length; i++) {
      const file = fileArray[i];
      setUploadProgress(
        fileArray.length > 1
          ? `Procesando imagen ${i + 1} de ${fileArray.length} (${file.name})...`
          : `Analizando captura con Gemini IA...`
      );

      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/upload-ocr", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || `Error en la imagen ${file.name}`);
        }

        const data = await res.json();
        if (data.cursos && Array.isArray(data.cursos) && data.cursos.length > 0) {
          const { updated, addedCount } = mergeCourses(currentMemory, data.cursos);
          currentMemory = updated;
          totalAdded += addedCount;
          processedFiles++;
        } else {
          console.warn(`No se detectaron cursos en ${file.name}`);
        }
      } catch (err: any) {
        console.error(`Error procesando ${file.name}:`, err);
        setUploadError(`Atención: Error al procesar "${file.name}": ${err.message}`);
      }
    }

    setCursos(currentMemory);
    setIsUploading(false);
    setUploadProgress(null);

    if (processedFiles > 0) {
      setUploadMessage(
        `¡Procesado exitoso! Se han registrado ${currentMemory.length} curso(s) en la memoria de la sesión.`
      );
    } else if (!uploadError) {
      setUploadError(
        "No se pudieron extraer cursos de la(s) imagen(es). Puedes presionar 'Probar Datos de Ejemplo' o agregar cursos manualmente."
      );
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleMultipleFilesUpload(e.dataTransfer.files);
    }
  };

  const handleLoadSample = () => {
    setCursos(SAMPLE_COURSES);
    setUploadError(null);
    setUploadMessage("Se han cargado los datos de ejemplo universitarios.");
  };

  const handleClearMemory = () => {
    setCursos([]);
    setUploadError(null);
    setUploadMessage("Memoria de cursos limpiada.");
  };

  const handleDeleteCourse = (courseId: string) => {
    setCursos(cursos.filter((c) => c.id !== courseId));
  };

  const handleSaveCourse = (updatedCourse: Course) => {
    const exists = cursos.some((c) => c.id === updatedCourse.id);
    if (exists) {
      setCursos(cursos.map((c) => (c.id === updatedCourse.id ? updatedCourse : c)));
    } else {
      setCursos([...cursos, updatedCourse]);
    }
    setIsCourseModalOpen(false);
    setEditingCourse(null);
  };

  const openAddCourseModal = () => {
    setEditingCourse({
      id: `c_${Date.now()}`,
      codigo: "",
      nombre: "",
      creditos: 3,
      secciones: [
        {
          id: `s_${Date.now()}_0`,
          numero_seccion: "01",
          profesor: "",
          horarios: [{ dia: "Lunes", hora_inicio: 8, hora_fin: 10, modalidad: "Presencial" }],
        },
      ],
    });
    setIsCourseModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Intro Banner - Sleek Interface Theme */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-indigo-600 text-white rounded-xl shadow-xs">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Multi-Captura Memoria Acumulativa
              </span>
              {cursos.length > 0 && (
                <span className="bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded text-xs border border-indigo-200">
                  {cursos.length} Curso(s) Guardados
                </span>
              )}
            </div>
            <h2 className="text-xl font-bold text-slate-800 tracking-tight mt-0.5">
              Paso 1: Carga y Detección OCR de Cursos
            </h2>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl">
              Sube una o varias capturas de pantalla de tus cursos (una por curso o varias juntas). El sistema acumula y guarda cada curso en memoria sin borrar los anteriores.
            </p>
          </div>
        </div>

        {cursos.length > 0 && (
          <button
            onClick={handleClearMemory}
            className="px-3 py-1.5 border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5"
            title="Borrar todos los cursos de la memoria"
          >
            <Trash2 className="w-3.5 h-3.5" /> Vaciar Memoria
          </button>
        )}
      </div>

      {/* Upload Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
          dragActive
            ? "border-indigo-500 bg-indigo-50/50"
            : "border-slate-300 bg-white hover:border-indigo-400"
        }`}
      >
        <div className="max-w-md mx-auto space-y-4">
          <div className="w-16 h-16 mx-auto bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center border border-indigo-100 shadow-2xs">
            {isUploading ? (
              <RefreshCw className="w-8 h-8 animate-spin" />
            ) : (
              <FileImage className="w-8 h-8" />
            )}
          </div>

          <div>
            <p className="text-base font-bold text-slate-800">
              {isUploading
                ? uploadProgress || "Procesando capturas con Gemini OCR..."
                : "Arrastra y suelta aquí tu(s) captura(s) de horario"}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Puedes subir varias imágenes de golpe o de forma consecutiva. La app guardará cada curso en memoria.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <label className="cursor-pointer px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md shadow-indigo-100 transition-all flex items-center gap-2">
              <Upload className="w-4 h-4" />
              {cursos.length > 0 ? "+ Añadir Más Capturas" : "Seleccionar Capturas"}
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    handleMultipleFilesUpload(e.target.files);
                  }
                }}
              />
            </label>

            <button
              onClick={handleLoadSample}
              type="button"
              className="px-4 py-2.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs uppercase tracking-wider rounded-xl transition-colors flex items-center gap-2 shadow-2xs"
            >
              <Sparkles className="w-4 h-4 text-purple-600" />
              Cargar Ejemplo Demo
            </button>
          </div>
        </div>
      </div>

      {/* Success Notification */}
      {uploadMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-3 animate-in fade-in">
          <FileCheck className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="font-semibold">{uploadMessage}</span>
        </div>
      )}

      {/* Error Notification */}
      {uploadError && (
        <div className="p-4 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs flex items-center gap-3 animate-in fade-in">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Memory Courses List */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
              <span className="w-1 h-4 bg-indigo-600 rounded" />
              Cursos Registrados en Memoria ({cursos.length})
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Revisa los cursos detectados o edita sus secciones antes de pasar a la fase de bloqueos.
            </p>
          </div>

          <button
            onClick={openAddCourseModal}
            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors shadow-2xs"
          >
            <Plus className="w-4 h-4" /> + Agregar Manualmente
          </button>
        </div>

        {cursos.length === 0 ? (
          <div className="p-10 text-center bg-white border border-slate-200 rounded-2xl text-slate-400 text-xs">
            No hay cursos en memoria. Sube una o más capturas de tus cursos o utiliza la opción &quot;Cargar Ejemplo Demo&quot;.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cursos.map((course) => (
              <div
                key={course.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:border-indigo-300 transition-all relative space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-xs font-bold rounded uppercase tracking-wider">
                        {course.codigo}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">
                        {course.creditos} Créditos
                      </span>
                    </div>
                    <h4 className="text-base font-bold text-slate-800 mt-1">
                      {course.nombre}
                    </h4>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setEditingCourse({ ...course });
                        setIsCourseModalOpen(true);
                      }}
                      className="p-1.5 text-slate-400 hover:text-indigo-600 transition-colors"
                      title="Editar Curso"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteCourse(course.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                      title="Eliminar Curso"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Sections list */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Secciones disponibles ({course.secciones.length}):
                  </div>

                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {course.secciones.map((sec) => (
                      <div
                        key={sec.id}
                        className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-800">
                            Sección {sec.numero_seccion}
                          </span>
                          <span className="text-slate-600 font-medium flex items-center gap-1">
                            <User className="w-3 h-3 text-indigo-500" /> Prof. {sec.profesor}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {sec.horarios.map((h, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1 px-2 py-0.5 bg-white border border-slate-200 rounded font-mono text-[11px] text-slate-700"
                            >
                              <Clock className="w-3 h-3 text-slate-400" />
                              {h.dia} {h.hora_inicio}:00-{h.hora_fin}:00
                              {h.modalidad === "Virtual" && (
                                <Laptop className="w-3 h-3 text-sky-500 ml-0.5" />
                              )}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-200">
        <div className="text-xs text-slate-500 font-medium">
          Total registrado: <strong className="text-indigo-600">{cursos.length} curso(s)</strong> listos para la simulación.
        </div>
        <button
          onClick={onNext}
          disabled={cursos.length === 0}
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold uppercase tracking-wider rounded-xl text-xs shadow-md shadow-indigo-100 transition-all flex items-center gap-2"
        >
          Continuar a Horarios Inamovibles
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Modal for editing/adding course */}
      {isCourseModalOpen && editingCourse && (
        <CourseEditorModal
          course={editingCourse}
          onClose={() => setIsCourseModalOpen(false)}
          onSave={handleSaveCourse}
        />
      )}
    </div>
  );
};

// Subcomponent: Course Modal Editor
interface CourseEditorModalProps {
  course: Course;
  onClose: () => void;
  onSave: (course: Course) => void;
}

const CourseEditorModal: React.FC<CourseEditorModalProps> = ({
  course,
  onClose,
  onSave,
}) => {
  const [formData, setFormData] = useState<Course>({ ...course });

  const addSection = () => {
    const newSec: Section = {
      id: `s_${Date.now()}_${formData.secciones.length}`,
      numero_seccion: `0${formData.secciones.length + 1}`,
      profesor: "García",
      horarios: [{ dia: "Lunes", hora_inicio: 8, hora_fin: 10, modalidad: "Presencial" }],
    };
    setFormData({ ...formData, secciones: [...formData.secciones, newSec] });
  };

  const removeSection = (secId: string) => {
    setFormData({
      ...formData,
      secciones: formData.secciones.filter((s) => s.id !== secId),
    });
  };

  const updateSectionField = (secId: string, field: string, value: any) => {
    setFormData({
      ...formData,
      secciones: formData.secciones.map((s) =>
        s.id === secId ? { ...s, [field]: value } : s
      ),
    });
  };

  const addSlotToSection = (secId: string) => {
    setFormData({
      ...formData,
      secciones: formData.secciones.map((s) => {
        if (s.id === secId) {
          return {
            ...s,
            horarios: [
              ...s.horarios,
              { dia: "Martes", hora_inicio: 10, hora_fin: 12, modalidad: "Presencial" },
            ],
          };
        }
        return s;
      }),
    });
  };

  const updateSlotField = (secId: string, slotIdx: number, field: string, value: any) => {
    setFormData({
      ...formData,
      secciones: formData.secciones.map((s) => {
        if (s.id === secId) {
          const updatedSlots = [...s.horarios];
          updatedSlots[slotIdx] = { ...updatedSlots[slotIdx], [field]: value };
          return { ...s, horarios: updatedSlots };
        }
        return s;
      }),
    });
  };

  const removeSlotFromSection = (secId: string, slotIdx: number) => {
    setFormData({
      ...formData,
      secciones: formData.secciones.map((s) => {
        if (s.id === secId) {
          return { ...s, horarios: s.horarios.filter((_, idx) => idx !== slotIdx) };
        }
        return s;
      }),
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-2xl w-full p-6 space-y-5 my-8">
        <div className="flex items-center justify-between border-b pb-3 border-slate-200">
          <h3 className="text-base font-bold text-slate-800 uppercase tracking-wider">
            Editar / Crear Curso
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-lg font-bold"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Código
            </label>
            <input
              type="text"
              value={formData.codigo}
              onChange={(e) => setFormData({ ...formData, codigo: e.target.value })}
              placeholder="Ej. MAT101"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nombre del Curso
            </label>
            <input
              type="text"
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              placeholder="Ej. Cálculo I"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Créditos
            </label>
            <input
              type="number"
              value={formData.creditos}
              onChange={(e) =>
                setFormData({ ...formData, creditos: parseFloat(e.target.value) || 0 })
              }
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium"
            />
          </div>
        </div>

        {/* Sections list editor */}
        <div className="space-y-4 pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Secciones y Profesores ({formData.secciones.length})
            </h4>
            <button
              onClick={addSection}
              className="px-2.5 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-md hover:bg-indigo-100 transition-colors"
            >
              + Agregar Sección
            </button>
          </div>

          <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
            {formData.secciones.map((sec) => (
              <div
                key={sec.id}
                className="p-4 border border-slate-200 rounded-xl bg-slate-50 space-y-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500">
                        Nº Sección
                      </label>
                      <input
                        type="text"
                        value={sec.numero_seccion}
                        onChange={(e) =>
                          updateSectionField(sec.id, "numero_seccion", e.target.value)
                        }
                        className="w-20 px-2 py-1 bg-white border border-slate-200 rounded text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500">
                        Primer Apellido Profesor
                      </label>
                      <input
                        type="text"
                        value={sec.profesor}
                        onChange={(e) =>
                          updateSectionField(sec.id, "profesor", e.target.value)
                        }
                        placeholder="Ej. García"
                        className="w-40 px-2 py-1 bg-white border border-slate-200 rounded text-xs"
                      />
                    </div>
                  </div>

                  <button
                    onClick={() => removeSection(sec.id)}
                    className="text-rose-500 hover:text-rose-700 text-xs font-semibold p-1"
                  >
                    Eliminar
                  </button>
                </div>

                {/* Slots editor */}
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                    <span>Horarios:</span>
                    <button
                      onClick={() => addSlotToSection(sec.id)}
                      className="text-indigo-600 hover:underline font-semibold text-xs"
                    >
                      + Horario
                    </button>
                  </div>

                  {sec.horarios.map((slot, hIdx) => (
                    <div
                      key={hIdx}
                      className="flex items-center gap-2 bg-white p-2 rounded-lg border border-slate-200 text-xs"
                    >
                      <select
                        value={slot.dia}
                        onChange={(e) =>
                          updateSlotField(sec.id, hIdx, "dia", e.target.value as DayOfWeek)
                        }
                        className="px-2 py-1 bg-slate-50 rounded border text-xs font-medium"
                      >
                        {DAYS_LIST.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>

                      <div className="flex items-center gap-1 font-mono">
                        <select
                          value={slot.hora_inicio}
                          onChange={(e) =>
                            updateSlotField(sec.id, hIdx, "hora_inicio", parseInt(e.target.value))
                          }
                          className="px-1.5 py-1 bg-slate-50 rounded border text-xs"
                        >
                          {Array.from({ length: 15 }, (_, i) => i + 7).map((h) => (
                            <option key={h} value={h}>
                              {h}:00
                            </option>
                          ))}
                        </select>
                        <span>-</span>
                        <select
                          value={slot.hora_fin}
                          onChange={(e) =>
                            updateSlotField(sec.id, hIdx, "hora_fin", parseInt(e.target.value))
                          }
                          className="px-1.5 py-1 bg-slate-50 rounded border text-xs"
                        >
                          {Array.from({ length: 15 }, (_, i) => i + 8).map((h) => (
                            <option key={h} value={h}>
                              {h}:00
                            </option>
                          ))}
                        </select>
                      </div>

                      <select
                        value={slot.modalidad || "Presencial"}
                        onChange={(e) =>
                          updateSlotField(sec.id, hIdx, "modalidad", e.target.value)
                        }
                        className="px-2 py-1 bg-slate-50 rounded border text-xs font-medium"
                      >
                        <option value="Presencial">Presencial</option>
                        <option value="Virtual">Virtual</option>
                      </select>

                      <button
                        onClick={() => removeSlotFromSection(sec.id, hIdx)}
                        className="text-slate-400 hover:text-rose-500 ml-auto font-bold px-1"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Cancelar
          </button>
          <button
            onClick={() => onSave(formData)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg text-xs shadow-xs"
          >
            Guardar Cambios
          </button>
        </div>
      </div>
    </div>
  );
};
