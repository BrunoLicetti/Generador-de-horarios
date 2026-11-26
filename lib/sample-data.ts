import { Course } from "./types";

export const SAMPLE_COURSES: Course[] = [
  {
    id: "c1",
    codigo: "MAT101",
    nombre: "Cálculo I",
    creditos: 5,
    secciones: [
      {
        id: "s1_1",
        numero_seccion: "01",
        profesor: "García",
        horarios: [
          { dia: "Lunes", hora_inicio: 8, hora_fin: 10, modalidad: "Presencial" },
          { dia: "Miércoles", hora_inicio: 8, hora_fin: 10, modalidad: "Presencial" },
          { dia: "Viernes", hora_inicio: 8, hora_fin: 10, modalidad: "Virtual" },
        ],
      },
      {
        id: "s1_2",
        numero_seccion: "02",
        profesor: "Mendoza",
        horarios: [
          { dia: "Martes", hora_inicio: 14, hora_fin: 16, modalidad: "Presencial" },
          { dia: "Jueves", hora_inicio: 14, hora_fin: 16, modalidad: "Presencial" },
          { dia: "Sábado", hora_inicio: 8, hora_fin: 10, modalidad: "Virtual" },
        ],
      },
      {
        id: "s1_3",
        numero_seccion: "03",
        profesor: "Rojas",
        horarios: [
          { dia: "Lunes", hora_inicio: 18, hora_fin: 20, modalidad: "Presencial" },
          { dia: "Miércoles", hora_inicio: 18, hora_fin: 20, modalidad: "Presencial" },
          { dia: "Viernes", hora_inicio: 18, hora_fin: 20, modalidad: "Virtual" },
        ],
      },
    ],
  },
  {
    id: "c2",
    codigo: "FIS201",
    nombre: "Física General",
    creditos: 4,
    secciones: [
      {
        id: "s2_1",
        numero_seccion: "01",
        profesor: "Sánchez",
        horarios: [
          { dia: "Lunes", hora_inicio: 10, hora_fin: 12, modalidad: "Presencial" },
          { dia: "Miércoles", hora_inicio: 10, hora_fin: 12, modalidad: "Presencial" },
        ],
      },
      {
        id: "s2_2",
        numero_seccion: "02",
        profesor: "García",
        horarios: [
          { dia: "Martes", hora_inicio: 8, hora_fin: 10, modalidad: "Presencial" },
          { dia: "Jueves", hora_inicio: 8, hora_fin: 10, modalidad: "Presencial" },
        ],
      },
      {
        id: "s2_3",
        numero_seccion: "03",
        profesor: "Torres",
        horarios: [
          { dia: "Martes", hora_inicio: 18, hora_fin: 20, modalidad: "Presencial" },
          { dia: "Jueves", hora_inicio: 18, hora_fin: 20, modalidad: "Presencial" },
        ],
      },
    ],
  },
  {
    id: "c3",
    codigo: "INF301",
    nombre: "Algoritmos y Estructura de Datos",
    creditos: 4,
    secciones: [
      {
        id: "s3_1",
        numero_seccion: "01",
        profesor: "Vargas",
        horarios: [
          { dia: "Martes", hora_inicio: 10, hora_fin: 13, modalidad: "Presencial" },
          { dia: "Jueves", hora_inicio: 10, hora_fin: 13, modalidad: "Presencial" },
        ],
      },
      {
        id: "s3_2",
        numero_seccion: "02",
        profesor: "Flores",
        horarios: [
          { dia: "Lunes", hora_inicio: 14, hora_fin: 17, modalidad: "Presencial" },
          { dia: "Miércoles", hora_inicio: 14, hora_fin: 17, modalidad: "Virtual" },
        ],
      },
      {
        id: "s3_3",
        numero_seccion: "03",
        profesor: "Mendoza",
        horarios: [
          { dia: "Viernes", hora_inicio: 14, hora_fin: 18, modalidad: "Presencial" },
        ],
      },
    ],
  },
  {
    id: "c4",
    codigo: "EST102",
    nombre: "Estadística y Probabilidades",
    creditos: 3,
    secciones: [
      {
        id: "s4_1",
        numero_seccion: "01",
        profesor: "Chávez",
        horarios: [
          { dia: "Viernes", hora_inicio: 8, hora_fin: 11, modalidad: "Presencial" },
        ],
      },
      {
        id: "s4_2",
        numero_seccion: "02",
        profesor: "Sánchez",
        horarios: [
          { dia: "Sábado", hora_inicio: 9, hora_fin: 12, modalidad: "Virtual" },
        ],
      },
    ],
  },
  {
    id: "c5",
    codigo: "HUM105",
    nombre: "Ética y Ciudadanía",
    creditos: 2,
    secciones: [
      {
        id: "s5_1",
        numero_seccion: "01",
        profesor: "Pérez",
        horarios: [
          { dia: "Miércoles", hora_inicio: 12, hora_fin: 14, modalidad: "Virtual" },
        ],
      },
      {
        id: "s5_2",
        numero_seccion: "02",
        profesor: "Rojas",
        horarios: [
          { dia: "Jueves", hora_inicio: 16, hora_fin: 18, modalidad: "Virtual" },
        ],
      },
    ],
  },
];

export const COURSE_COLORS = [
  { bg: "bg-blue-100 text-blue-900 border-blue-300 dark:bg-blue-950/60 dark:text-blue-200 dark:border-blue-800", hex: "#3b82f6" },
  { bg: "bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800", hex: "#10b981" },
  { bg: "bg-purple-100 text-purple-900 border-purple-300 dark:bg-purple-950/60 dark:text-purple-200 dark:border-purple-800", hex: "#8b5cf6" },
  { bg: "bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800", hex: "#f59e0b" },
  { bg: "bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-800", hex: "#f43f5e" },
  { bg: "bg-cyan-100 text-cyan-900 border-cyan-300 dark:bg-cyan-950/60 dark:text-cyan-200 dark:border-cyan-800", hex: "#06b6d4" },
  { bg: "bg-indigo-100 text-indigo-900 border-indigo-300 dark:bg-indigo-950/60 dark:text-indigo-200 dark:border-indigo-800", hex: "#6366f1" },
  { bg: "bg-teal-100 text-teal-900 border-teal-300 dark:bg-teal-950/60 dark:text-teal-200 dark:border-teal-800", hex: "#14b8a6" },
];
