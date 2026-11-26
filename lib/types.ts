export type DayOfWeek = "Lunes" | "Martes" | "Miércoles" | "Jueves" | "Viernes" | "Sábado" | "Domingo";

export interface TimeSlot {
  dia: DayOfWeek;
  hora_inicio: number; // e.g. 7 (meaning 07:00)
  hora_fin: number; // e.g. 9 (meaning 09:00)
  aula?: string;
  modalidad?: "Presencial" | "Virtual";
}

export interface Section {
  id: string;
  numero_seccion: string; // e.g., "01", "101"
  profesor: string; // Primer apellido del profesor
  horarios: TimeSlot[];
}

export interface Course {
  id: string;
  codigo: string; // e.g., "MAT101"
  nombre: string; // e.g., "Cálculo I"
  creditos: number;
  secciones: Section[];
}

export interface BlockedSlot {
  dia: DayOfWeek;
  hora: number; // 7 to 21 (representing the 1-hour block [hora, hora+1])
}

export type OrderLevel = "Ordenado" | "Regular" | "Flexible";
export type TurnoType = "Mañana" | "Tarde" | "Noche" | "Cualquiera";
export type MetricPriority = "Profesores" | "Orden" | "Turno" | "Virtualidad";

export interface Preferences {
  profesoresFavoritos: string[];
  nivelOrden: OrderLevel;
  menosVirtualidad: boolean;
  diaVirtualRestringido?: DayOfWeek | "";
  turno: TurnoType;
}

export interface SchedulePayload {
  cursos: Course[];
  horariosInamoviblesActivo: boolean;
  horariosInamovibles: BlockedSlot[];
  preferencias: Preferences;
  prioridades: MetricPriority[];
}

export interface SelectedCourseSection {
  courseId: string;
  codigo: string;
  nombre: string;
  creditos: number;
  seccion: Section;
  color: string;
}

export interface ScoreDetail {
  profesores: number; // 0 to 1
  orden: number; // 0 to 1
  turno: number; // 0 to 1
  virtualidad: number; // 0 to 1
  weightedProf: number;
  weightedOrden: number;
  weightedTurno: number;
  weightedVirtual: number;
  gapHours: number;
  restrictedDayHours: number;
  matchingFavProfessorsCount: number;
  matchedProfessors: string[];
}

export interface ScheduleProposal {
  id: string;
  rank: number; // 1, 2, 3
  scoreTotal: number;
  secciones: SelectedCourseSection[];
  scoreBreakdown: ScoreDetail;
  totalCreditos: number;
  hasConflicts: boolean;
  conflictReason?: string;
}
