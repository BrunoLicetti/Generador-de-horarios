import {
  SchedulePayload,
  ScheduleProposal,
  SelectedCourseSection,
  ScoreDetail,
  TimeSlot,
  DayOfWeek,
} from "./types";
import { COURSE_COLORS } from "./sample-data";

// Helper: Check if two time slots overlap on the same day
function doSlotsOverlap(s1: TimeSlot, s2: TimeSlot): boolean {
  if (s1.dia !== s2.dia) return false;
  return Math.max(s1.hora_inicio, s2.hora_inicio) < Math.min(s1.hora_fin, s2.hora_fin);
}

// Helper: Check if a time slot overlaps with a 1-hour blocked slot
function doesSlotOverlapBlock(slot: TimeSlot, block: { dia: DayOfWeek; hora: number }): boolean {
  if (slot.dia !== block.dia) return false;
  return slot.hora_inicio <= block.hora && block.hora < slot.hora_fin;
}

export function solveScheduleCSP(payload: SchedulePayload): ScheduleProposal[] {
  const {
    cursos,
    horariosInamoviblesActivo,
    horariosInamovibles,
    preferencias,
    prioridades,
  } = payload;

  if (!cursos || cursos.length === 0) {
    return [];
  }

  // Filter out courses that have no sections
  const validCursos = cursos.filter((c) => c.secciones && c.secciones.length > 0);
  if (validCursos.length === 0) {
    return [];
  }

  // Assign colors to courses
  const courseColorsMap: Record<string, string> = {};
  validCursos.forEach((c, idx) => {
    courseColorsMap[c.id] = COURSE_COLORS[idx % COURSE_COLORS.length].bg;
  });

  // Calculate exponential weights based on priority order
  // prioridades array has 4 items e.g., ["Profesores", "Orden", "Turno", "Virtualidad"]
  const weightMap: Record<string, number> = {};
  const baseWeights = [10000, 1000, 100, 10];
  prioridades.forEach((metric, index) => {
    weightMap[metric] = baseWeights[index] || 10;
  });

  const validCombinations: SelectedCourseSection[][] = [];

  // FASE 2: Backtracking generator for 1 section per course with hard constraint filtering
  function backtrack(courseIndex: number, currentCombo: SelectedCourseSection[]) {
    if (courseIndex === validCursos.length) {
      validCombinations.push([...currentCombo]);
      return;
    }

    const course = validCursos[courseIndex];
    for (const section of course.secciones) {
      // 1. Check hard conflict with already selected sections in currentCombo
      let hasCourseConflict = false;
      for (const selected of currentCombo) {
        for (const slot1 of section.horarios) {
          for (const slot2 of selected.seccion.horarios) {
            if (doSlotsOverlap(slot1, slot2)) {
              hasCourseConflict = true;
              break;
            }
          }
          if (hasCourseConflict) break;
        }
        if (hasCourseConflict) break;
      }

      if (hasCourseConflict) continue;

      // 2. Check hard conflict with blocked unmovable hours (if enabled)
      if (horariosInamoviblesActivo && horariosInamovibles.length > 0) {
        let hasBlockConflict = false;
        for (const slot of section.horarios) {
          for (const block of horariosInamovibles) {
            if (doesSlotOverlapBlock(slot, block)) {
              hasBlockConflict = true;
              break;
            }
          }
          if (hasBlockConflict) break;
        }
        if (hasBlockConflict) continue;
      }

      // Valid section so far -> add and recurse
      const selectedItem: SelectedCourseSection = {
        courseId: course.id,
        codigo: course.codigo,
        nombre: course.nombre,
        creditos: course.creditos,
        seccion: section,
        color: courseColorsMap[course.id] || "bg-blue-100 text-blue-900",
      };

      currentCombo.push(selectedItem);
      backtrack(courseIndex + 1, currentCombo);
      currentCombo.pop();
    }
  }

  backtrack(0, []);

  if (validCombinations.length === 0) {
    return [];
  }

  // FASE 3: Evaluate Soft Constraints for each valid combination
  const proposals: ScheduleProposal[] = validCombinations.map((combo, idx) => {
    const totalCourses = combo.length;
    let totalCreditos = 0;
    let totalClassHours = 0;

    // 1. PROFESORES SCORE
    const favProfs = (preferencias.profesoresFavoritos || []).map((p) => p.toLowerCase().trim());
    let matchedProfCount = 0;
    const matchedProfsSet = new Set<string>();

    combo.forEach((item) => {
      totalCreditos += item.creditos;
      const profLower = (item.seccion.profesor || "").toLowerCase().trim();
      if (profLower && favProfs.some((fav) => profLower.includes(fav) || fav.includes(profLower))) {
        matchedProfCount++;
        matchedProfsSet.add(item.seccion.profesor);
      }
    });

    const profScoreRaw = totalCourses > 0 ? matchedProfCount / totalCourses : 0;

    // 2. TURNO SCORE
    // Shift windows
    // Mañana: 7 to 13 | Tarde: 13 to 18 | Noche: 18 to 22 | Cualquiera: 7 to 22
    let shiftHoursMatching = 0;
    let totalHoursCalculated = 0;

    combo.forEach((item) => {
      item.seccion.horarios.forEach((slot) => {
        const duration = Math.max(0, slot.hora_fin - slot.hora_inicio);
        totalClassHours += duration;

        for (let h = slot.hora_inicio; h < slot.hora_fin; h++) {
          totalHoursCalculated++;
          if (preferencias.turno === "Mañana" && h >= 7 && h < 13) {
            shiftHoursMatching++;
          } else if (preferencias.turno === "Tarde" && h >= 13 && h < 18) {
            shiftHoursMatching++;
          } else if (preferencias.turno === "Noche" && h >= 18 && h <= 22) {
            shiftHoursMatching++;
          } else if (preferencias.turno === "Cualquiera") {
            shiftHoursMatching++;
          }
        }
      });
    });

    const turnoScoreRaw = totalHoursCalculated > 0 ? shiftHoursMatching / totalHoursCalculated : 1.0;

    // 3. ORDEN SCORE (Gap hours between classes on same day)
    // Group slots by day
    const daySlotsMap: Record<string, { start: number; end: number }[]> = {};
    combo.forEach((item) => {
      item.seccion.horarios.forEach((slot) => {
        if (!daySlotsMap[slot.dia]) daySlotsMap[slot.dia] = [];
        daySlotsMap[slot.dia].push({ start: slot.hora_inicio, end: slot.hora_fin });
      });
    });

    let totalGapHours = 0;
    Object.keys(daySlotsMap).forEach((day) => {
      const slots = daySlotsMap[day].sort((a, b) => a.start - b.start);
      for (let i = 0; i < slots.length - 1; i++) {
        const currentEnd = slots[i].end;
        const nextStart = slots[i + 1].start;
        if (nextStart > currentEnd) {
          totalGapHours += nextStart - currentEnd;
        }
      }
    });

    let penaltyPerGap = 0.10; // Regular
    if (preferencias.nivelOrden === "Ordenado") penaltyPerGap = 0.20;
    if (preferencias.nivelOrden === "Flexible") penaltyPerGap = 0.05;

    const ordenScoreRaw = Math.max(0, 1.0 - totalGapHours * penaltyPerGap);

    // 4. VIRTUALIDAD SCORE
    let restrictedDayHours = 0;
    if (preferencias.menosVirtualidad && preferencias.diaVirtualRestringido) {
      combo.forEach((item) => {
        item.seccion.horarios.forEach((slot) => {
          if (slot.dia === preferencias.diaVirtualRestringido) {
            restrictedDayHours += Math.max(0, slot.hora_fin - slot.hora_inicio);
          }
        });
      });
    }

    const virtualidadScoreRaw =
      preferencias.menosVirtualidad && preferencias.diaVirtualRestringido
        ? Math.max(0, 1.0 - restrictedDayHours / 6)
        : 1.0;

    // FASE 4: Apply Exponential Priority Weights
    const wProf = weightMap["Profesores"] || 1000;
    const wOrden = weightMap["Orden"] || 1000;
    const wTurno = weightMap["Turno"] || 1000;
    const wVirtual = weightMap["Virtualidad"] || 1000;

    const weightedProf = profScoreRaw * wProf;
    const weightedOrden = ordenScoreRaw * wOrden;
    const weightedTurno = turnoScoreRaw * wTurno;
    const weightedVirtual = virtualidadScoreRaw * wVirtual;

    const scoreTotal = Math.round(weightedProf + weightedOrden + weightedTurno + weightedVirtual);

    const scoreBreakdown: ScoreDetail = {
      profesores: profScoreRaw,
      orden: ordenScoreRaw,
      turno: turnoScoreRaw,
      virtualidad: virtualidadScoreRaw,
      weightedProf,
      weightedOrden,
      weightedTurno,
      weightedVirtual,
      gapHours: totalGapHours,
      restrictedDayHours,
      matchingFavProfessorsCount: matchedProfCount,
      matchedProfessors: Array.from(matchedProfsSet),
    };

    return {
      id: `proposal-${idx + 1}`,
      rank: 0,
      scoreTotal,
      secciones: combo,
      scoreBreakdown,
      totalCreditos,
      hasConflicts: false,
    };
  });

  // Sort by scoreTotal descending
  proposals.sort((a, b) => b.scoreTotal - a.scoreTotal);

  // Pick top 3 and set rank
  const top3 = proposals.slice(0, 3).map((p, idx) => ({
    ...p,
    rank: idx + 1,
  }));

  return top3;
}
