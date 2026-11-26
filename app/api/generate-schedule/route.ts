import { NextRequest, NextResponse } from "next/server";
import { SchedulePayload } from "@/lib/types";
import { solveScheduleCSP } from "@/lib/csp-solver";

export async function POST(req: NextRequest) {
  try {
    const payload: SchedulePayload = await req.json();

    if (!payload || !payload.cursos || payload.cursos.length === 0) {
      return NextResponse.json(
        { error: "No se enviaron cursos para generar el horario" },
        { status: 400 }
      );
    }

    const proposals = solveScheduleCSP(payload);

    return NextResponse.json({
      success: true,
      proposalsCount: proposals.length,
      proposals,
    });
  } catch (error: any) {
    console.error("Error in generate-schedule:", error);
    return NextResponse.json(
      { error: error.message || "Error al calcular el horario óptimo (CSP)" },
      { status: 500 }
    );
  }
}
