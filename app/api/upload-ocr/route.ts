import { GoogleGenAI, Type } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No se proporcionó ningún archivo de imagen" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const base64Data = Buffer.from(bytes).toString("base64");
    const mimeType = file.type || "image/png";

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const prompt = `Extrae de la tabla de oferta académica o de la captura de pantalla de horarios:
1. código de asignatura
2. nombre de la asignatura
3. créditos (número entero o decimal)
4. Por cada fila o sección detectada:
   - número o código de sección (ej. "01", "101", "A")
   - ÚNICAMENTE el primer apellido del profesor (ej. "García", "Mendoza"). Si no se visualiza, coloca "Por Asignar".
   - desglosa todos los horarios asociados en una lista con:
     * 'dia': Lunes, Martes, Miércoles, Jueves, Viernes, Sábado o Domingo
     * 'hora_inicio': hora entera de inicio en formato 24 horas (ej. 7, 8, 14, 18)
     * 'hora_fin': hora entera de fin en formato 24 horas (ej. 9, 10, 17, 20)
     * 'modalidad': 'Presencial' o 'Virtual' (si se menciona)
Ignora filas o leyendas que digan 'Vac' o 'Vacantes'. Devuelve la información estructurada estrictamente en formato JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            cursos: {
              type: Type.ARRAY,
              description: "Lista de cursos detectados",
              items: {
                type: Type.OBJECT,
                properties: {
                  codigo: { type: Type.STRING, description: "Código del curso (ej. MAT101)" },
                  nombre: { type: Type.STRING, description: "Nombre completo del curso" },
                  creditos: { type: Type.NUMBER, description: "Número de créditos" },
                  secciones: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        numero_seccion: { type: Type.STRING, description: "Número de sección (ej. 01)" },
                        profesor: { type: Type.STRING, description: "Únicamente el primer apellido del profesor" },
                        horarios: {
                          type: Type.ARRAY,
                          items: {
                            type: Type.OBJECT,
                            properties: {
                              dia: {
                                type: Type.STRING,
                                description: "Día de la semana: Lunes, Martes, Miércoles, Jueves, Viernes, Sábado o Domingo",
                              },
                              hora_inicio: { type: Type.INTEGER, description: "Hora de inicio (7 a 22)" },
                              hora_fin: { type: Type.INTEGER, description: "Hora de fin (7 a 22)" },
                              modalidad: { type: Type.STRING, description: "Presencial o Virtual" },
                            },
                            required: ["dia", "hora_inicio", "hora_fin"],
                          },
                        },
                      },
                      required: ["numero_seccion", "profesor", "horarios"],
                    },
                  },
                },
                required: ["codigo", "nombre", "creditos", "secciones"],
              },
            },
          },
          required: ["cursos"],
        },
      },
    });

    const responseText = response.text || "{}";
    const data = JSON.parse(responseText);

    // Format IDs for client usage
    const formattedCursos = (data.cursos || []).map((c: any, cIdx: number) => ({
      id: `c_${Date.now()}_${cIdx}`,
      codigo: c.codigo || `CURS${cIdx + 1}`,
      nombre: c.nombre || `Curso ${cIdx + 1}`,
      creditos: typeof c.creditos === "number" ? c.creditos : 3,
      secciones: (c.secciones || []).map((s: any, sIdx: number) => ({
        id: `s_${Date.now()}_${cIdx}_${sIdx}`,
        numero_seccion: s.numero_seccion || `0${sIdx + 1}`,
        profesor: s.profesor || "Por Asignar",
        horarios: (s.horarios || []).map((h: any) => ({
          dia: h.dia || "Lunes",
          hora_inicio: typeof h.hora_inicio === "number" ? h.hora_inicio : 8,
          hora_fin: typeof h.hora_fin === "number" ? h.hora_fin : 10,
          modalidad: h.modalidad === "Virtual" ? "Virtual" : "Presencial",
        })),
      })),
    }));

    return NextResponse.json({ cursos: formattedCursos, rawText: responseText });
  } catch (error: any) {
    console.error("Error in upload-ocr:", error);
    return NextResponse.json(
      { error: error.message || "Error procesando la imagen con IA" },
      { status: 500 }
    );
  }
}
