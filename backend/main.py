from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uvicorn

from services.ocr_service import process_schedule_ocr
from services.csp_solver import solve_csp_schedule

app = FastAPI(
    title="Simulador de Horarios - API Backend",
    description="Backend en FastAPI para OCR multimodal de horarios universitarios y solucionador CSP.",
    version="1.0.0"
)

# Configuración CORS para permitir peticiones desde el frontend Next.js
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class TimeSlotModel(BaseModel):
    dia: str
    hora_inicio: int
    hora_fin: int
    modalidad: Optional[str] = "Presencial"

class SectionModel(BaseModel):
    id: Optional[str] = None
    numero_seccion: str
    profesor: str
    horarios: List[TimeSlotModel]

class CourseModel(BaseModel):
    id: Optional[str] = None
    codigo: str
    nombre: str
    creditos: float
    secciones: List[SectionModel]

class BlockedSlotModel(BaseModel):
    dia: str
    hora: int

class PreferencesModel(BaseModel):
    profesoresFavoritos: List[str] = []
    nivelOrden: str = "Regular"
    menosVirtualidad: bool = False
    diaVirtualRestringido: Optional[str] = ""
    turno: str = "Cualquiera"

class ScheduleRequestPayload(BaseModel):
    cursos: List[CourseModel]
    horariosInamoviblesActivo: bool = False
    horariosInamovibles: List[BlockedSlotModel] = []
    preferencias: PreferencesModel
    prioridades: List[str] = ["Profesores", "Orden", "Turno", "Virtualidad"]

@app.get("/")
def read_root():
    return {"message": "API Backend del Simulador de Horarios de Matrícula Activa"}

@app.post("/api/upload-ocr")
async def upload_ocr(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="El archivo subido debe ser una imagen.")
    
    try:
        contents = await file.read()
        extracted_data = await process_schedule_ocr(contents, file.content_type)
        return extracted_data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error en el procesador OCR: {str(e)}")

@app.post("/api/generate-schedule")
async def generate_schedule(payload: ScheduleRequestPayload):
    try:
        result = solve_csp_schedule(payload.dict())
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error en el motor CSP: {str(e)}")

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
