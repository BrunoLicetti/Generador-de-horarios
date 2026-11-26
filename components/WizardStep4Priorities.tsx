"use client";

import React from "react";
import { MetricPriority } from "@/lib/types";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  GripVertical,
  ArrowUp,
  ArrowDown,
  UserCheck,
  Layers,
  Sun,
  Laptop,
  ArrowRight,
  ArrowLeft,
  Sparkles,
} from "lucide-react";

interface WizardStep4PrioritiesProps {
  prioridades: MetricPriority[];
  setPrioridades: (p: MetricPriority[]) => void;
  onNext: () => void;
  onPrev: () => void;
}

const METRIC_DETAILS: Record<
  MetricPriority,
  { title: string; desc: string; icon: any; color: string }
> = {
  Profesores: {
    title: "Profesores Favoritos",
    desc: "Maximizar la coincidencia con los docentes que elegiste en el paso anterior.",
    icon: UserCheck,
    color: "bg-indigo-500 text-white dark:bg-indigo-600",
  },
  Orden: {
    title: "Nivel de Orden y Compactación",
    desc: "Eliminar o reducir huecos/ventanas libres entre clases durante el mismo día.",
    icon: Layers,
    color: "bg-purple-500 text-white dark:bg-purple-600",
  },
  Turno: {
    title: "Turno Preferido (Mañana / Tarde / Noche)",
    desc: "Asegurar que la mayoría de horas caigan dentro de tu rango horario deseado.",
    icon: Sun,
    color: "bg-amber-500 text-white dark:bg-amber-600",
  },
  Virtualidad: {
    title: "Restricción de Virtualidad",
    desc: "Minimizar clases en modalidad virtual los días que elegiste.",
    icon: Laptop,
    color: "bg-sky-500 text-white dark:bg-sky-600",
  },
};

const WEIGHT_BADGES = [
  { rank: "#1 Prioridad Máxima", weight: "Peso 10,000x", badgeBg: "bg-indigo-600 text-white" },
  { rank: "#2 Alta Prioridad", weight: "Peso 1,000x", badgeBg: "bg-blue-600 text-white" },
  { rank: "#3 Prioridad Media", weight: "Peso 100x", badgeBg: "bg-slate-700 text-white" },
  { rank: "#4 Menor Prioridad", weight: "Peso 10x", badgeBg: "bg-slate-500 text-white" },
];

export const WizardStep4Priorities: React.FC<WizardStep4PrioritiesProps> = ({
  prioridades,
  setPrioridades,
  onNext,
  onPrev,
}) => {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = prioridades.indexOf(active.id as MetricPriority);
      const newIndex = prioridades.indexOf(over.id as MetricPriority);
      setPrioridades(arrayMove(prioridades, oldIndex, newIndex));
    }
  };

  const moveUp = (index: number) => {
    if (index === 0) return;
    setPrioridades(arrayMove(prioridades, index, index - 1));
  };

  const moveDown = (index: number) => {
    if (index === prioridades.length - 1) return;
    setPrioridades(arrayMove(prioridades, index, index + 1));
  };

  return (
    <div className="space-y-6 select-none">
      {/* Banner */}
      <div className="bg-gradient-to-r from-purple-50 via-white to-indigo-50 dark:from-slate-900 dark:via-slate-900 dark:to-purple-950/40 border border-purple-100 dark:border-purple-900/50 rounded-2xl p-6 shadow-xs">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-purple-600 text-white rounded-xl shadow-sm">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Paso 4: Prioridades y Trade-offs
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
              Arrastra o usa las flechas para ordenar tus 4 criterios de mayor a menor importancia. El motor CSP aplicará ponderaciones exponenciales para encontrar la combinación matemáticamente ideal.
            </p>
          </div>
        </div>
      </div>

      {/* Dnd List */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={prioridades} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            {prioridades.map((metric, index) => (
              <SortablePriorityCard
                key={metric}
                metric={metric}
                index={index}
                isFirst={index === 0}
                isLast={index === prioridades.length - 1}
                onMoveUp={() => moveUp(index)}
                onMoveDown={() => moveDown(index)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
        <button
          onClick={onPrev}
          className="px-5 py-2.5 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold rounded-xl text-sm transition-colors flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Atrás (Preferencias)
        </button>

        <button
          onClick={onNext}
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-sm shadow-sm transition-all flex items-center gap-2"
        >
          Generar Horarios Óptimos (CSP)
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

// Subcomponent: Sortable Card
interface SortablePriorityCardProps {
  metric: MetricPriority;
  index: number;
  isFirst: boolean;
  isLast: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

const SortablePriorityCard: React.FC<SortablePriorityCardProps> = ({
  metric,
  index,
  isFirst,
  isLast,
  onMoveUp,
  onMoveDown,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: metric });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const detail = METRIC_DETAILS[metric];
  const Icon = detail.icon;
  const weightBadge = WEIGHT_BADGES[index];

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-white dark:bg-slate-900 border rounded-2xl p-4 shadow-2xs transition-all flex items-center justify-between gap-4 ${
        isDragging
          ? "border-indigo-500 shadow-lg ring-2 ring-indigo-500/20 z-30 opacity-90 scale-[1.01]"
          : "border-slate-200 dark:border-slate-800 hover:border-slate-300"
      }`}
    >
      <div className="flex items-center gap-3.5 flex-1 min-w-0">
        {/* Drag handle */}
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-grab active:cursor-grabbing rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          title="Arrastra para reordenar"
        >
          <GripVertical className="w-5 h-5" />
        </button>

        {/* Metric icon */}
        <div className={`p-2.5 rounded-xl ${detail.color} shadow-2xs`}>
          <Icon className="w-5 h-5" />
        </div>

        {/* Text */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
              {detail.title}
            </h4>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
            {detail.desc}
          </p>
        </div>
      </div>

      {/* Weight & Order Buttons */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="text-right">
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-bold shadow-2xs ${weightBadge.badgeBg}`}
          >
            {weightBadge.rank}
          </span>
          <div className="text-[10px] text-slate-400 font-mono mt-0.5">
            {weightBadge.weight}
          </div>
        </div>

        {/* Arrow buttons for quick move */}
        <div className="flex flex-col gap-0.5">
          <button
            onClick={onMoveUp}
            disabled={isFirst}
            className="p-1 text-slate-400 hover:text-indigo-600 disabled:opacity-30 disabled:hover:text-slate-400 transition-colors"
            title="Mover arriba"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <button
            onClick={onMoveDown}
            disabled={isLast}
            className="p-1 text-slate-400 hover:text-indigo-600 disabled:opacity-30 disabled:hover:text-slate-400 transition-colors"
            title="Mover abajo"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
