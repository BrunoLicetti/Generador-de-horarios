import os
import json
from google import genai
from google.genai import types

async def process_schedule_ocr(image_bytes: bytes, mime_type: str = "image/png") -> dict:
    """
    Utiliza google-genai con el modelo gemini-3.6-flash para extraer cursos,
    secciones, primer apellido de profesor y horarios en formato JSON estructurado.
    """
    api_key = os.environ.get("GEMINI_API_KEY")
    client = genai.Client(api_key=api_key) if api_key else genai.Client()

    prompt = (
        "Extrae de la tabla: código, nombre, créditos. Por cada fila de sección: "
        "número de sección, ÚNICAMENTE el primer apellido del profesor, "
        "y desglosa los horarios en 'dia', 'hora_inicio' (int) y 'hora_fin' (int). "
        "Ignora filas que digan 'Vac'. Devuelve SOLO JSON válido."
    )

    image_part = types.Part.from_bytes(
        data=image_bytes,
        mime_type=mime_type
    )

    response = client.models.generate_content(
        model="gemini-3.6-flash",
        contents=[image_part, prompt],
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            temperature=0.1
        )
    )

    try:
        data = json.loads(response.text)
        return data
    except Exception as e:
        return {"error": "Error al parsear respuesta JSON de Gemini", "raw": response.text}
