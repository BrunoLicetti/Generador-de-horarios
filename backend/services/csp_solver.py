from typing import List, Dict, Any, Set
import itertools

def do_slots_overlap(s1: Dict[str, Any], s2: Dict[str, Any]) -> bool:
    if s1.get("dia") != s2.get("dia"):
        return False
    return max(s1.get("hora_inicio", 0), s2.get("hora_inicio", 0)) < min(s1.get("hora_fin", 0), s2.get("hora_fin", 0))

def does_slot_overlap_block(slot: Dict[str, Any], block: Dict[str, Any]) -> bool:
    if slot.get("dia") != block.get("dia"):
        return False
    h = block.get("hora", 0)
    return slot.get("hora_inicio", 0) <= h < slot.get("hora_fin", 0)

def solve_csp_schedule(payload: Dict[str, Any]) -> Dict[str, Any]:
    cursos = payload.get("cursos", [])
    horarios_inamovibles_activo = payload.get("horariosInamoviblesActivo", False)
    horarios_inamovibles = payload.get("horariosInamovibles", [])
    preferencias = payload.get("preferencias", {})
    prioridades = payload.get("prioridades", ["Profesores", "Orden", "Turno", "Virtualidad"])

    if not cursos:
        return {"success": False, "proposals": []}

    # Asignar pesos exponenciales según prioridades
    base_weights = [10000, 1000, 100, 10]
    weight_map = {}
    for idx, metric in enumerate(prioridades):
        weight_map[metric] = base_weights[idx] if idx < len(base_weights) else 10

    # FASE 2: Generación y filtrado por Hard Constraints
    sections_per_course = []
    for c in cursos:
        c_id = c.get("id") or c.get("codigo")
        c_codigo = c.get("codigo")
        c_nombre = c.get("nombre")
        c_creditos = c.get("creditos", 0)
        
        course_items = []
        for sec in c.get("secciones", []):
            course_items.append({
                "courseId": c_id,
                "codigo": c_codigo,
                "nombre": c_nombre,
                "creditos": c_creditos,
                "seccion": sec
            })
        if course_items:
            sections_per_course.append(course_items)

    if not sections_per_course:
        return {"success": False, "proposals": []}

    all_combinations = list(itertools.product(*sections_per_course))
    valid_combinations = []

    for combo in all_combinations:
        has_conflict = False
        # Verificar cruces entre asignaturas
        for i in range(len(combo)):
            for j in range(i + 1, len(combo)):
                sec1_slots = combo[i]["seccion"].get("horarios", [])
                sec2_slots = combo[j]["seccion"].get("horarios", [])
                for slot1 in sec1_slots:
                    for slot2 in sec2_slots:
                        if do_slots_overlap(slot1, slot2):
                            has_conflict = True
                            break
                    if has_conflict:
                        break
                if has_conflict:
                    break
            if has_conflict:
                break
        
        if has_conflict:
            continue

        # Verificar cruces con horarios inamovibles
        if horarios_inamovibles_activo and horarios_inamovibles:
            for item in combo:
                for slot in item["seccion"].get("horarios", []):
                    for block in horarios_inamovibles:
                        if does_slot_overlap_block(slot, block):
                            has_conflict = True
                            break
                    if has_conflict:
                        break
                if has_conflict:
                    break

        if not has_conflict:
            valid_combinations.append(combo)

    # FASE 3: Evaluación de Soft Constraints
    proposals = []
    fav_profs = [p.lower().strip() for p in preferencias.get("profesoresFavoritos", [])]
    nivel_orden = preferencias.get("nivelOrden", "Regular")
    turno_pref = preferencias.get("turno", "Cualquiera")
    menos_virtual = preferencias.get("menosVirtualidad", False)
    dia_virtual_restringido = preferencias.get("diaVirtualRestringido", "")

    for idx, combo in enumerate(valid_combinations):
        total_courses = len(combo)
        total_creditos = sum(item["creditos"] for item in combo)
        
        # 1. Profesor Match
        matched_prof_count = 0
        matched_profs = []
        for item in combo:
            prof = (item["seccion"].get("profesor") or "").lower().strip()
            if prof and any(f in prof or prof in f for f in fav_profs):
                matched_prof_count += 1
                matched_profs.append(item["seccion"].get("profesor"))
        
        prof_score = matched_prof_count / total_courses if total_courses > 0 else 0

        # 2. Turno Match
        matching_shift_hours = 0
        total_hours = 0
        for item in combo:
            for slot in item["seccion"].get("horarios", []):
                h_in = slot.get("hora_inicio", 0)
                h_out = slot.get("hora_fin", 0)
                for h in range(h_in, h_out):
                    total_hours += 1
                    if turno_pref == "Mañana" and 7 <= h < 13:
                        matching_shift_hours += 1
                    elif turno_pref == "Tarde" and 13 <= h < 18:
                        matching_shift_hours += 1
                    elif turno_pref == "Noche" and 18 <= h <= 22:
                        matching_shift_hours += 1
                    elif turno_pref == "Cualquiera":
                        matching_shift_hours += 1

        turno_score = matching_shift_hours / total_hours if total_hours > 0 else 1.0

        # 3. Orden Match (Horas hueco)
        day_slots = {}
        for item in combo:
            for slot in item["seccion"].get("horarios", []):
                d = slot.get("dia")
                if d not in day_slots:
                    day_slots[d] = []
                day_slots[d].append((slot.get("hora_inicio", 0), slot.get("hora_fin", 0)))
        
        gap_hours = 0
        for d, slots in day_slots.items():
            sorted_slots = sorted(slots, key=lambda x: x[0])
            for i in range(len(sorted_slots) - 1):
                end_curr = sorted_slots[i][1]
                start_next = sorted_slots[i+1][0]
                if start_next > end_curr:
                    gap_hours += (start_next - end_curr)

        penalty_rate = 0.10
        if nivel_orden == "Ordenado":
            penalty_rate = 0.20
        elif nivel_orden == "Flexible":
            penalty_rate = 0.05
        
        orden_score = max(0.0, 1.0 - (gap_hours * penalty_rate))

        # 4. Virtualidad Match
        restricted_day_hours = 0
        if menos_virtual and dia_virtual_restringido:
            for item in combo:
                for slot in item["seccion"].get("horarios", []):
                    if slot.get("dia") == dia_virtual_restringido:
                        restricted_day_hours += max(0, slot.get("hora_fin", 0) - slot.get("hora_inicio", 0))

        virtualidad_score = max(0.0, 1.0 - (restricted_day_hours / 6.0)) if (menos_virtual and dia_virtual_restringido) else 1.0

        # FASE 4: Score Ponderado Total
        w_prof = weight_map.get("Profesores", 1000)
        w_orden = weight_map.get("Orden", 1000)
        w_turno = weight_map.get("Turno", 1000)
        w_virt = weight_map.get("Virtualidad", 1000)

        total_score = round(
            (prof_score * w_prof) +
            (orden_score * w_orden) +
            (turno_score * w_turno) +
            (virtualidad_score * w_virt)
        )

        proposals.append({
            "id": f"proposal-{idx+1}",
            "rank": 0,
            "scoreTotal": total_score,
            "secciones": combo,
            "totalCreditos": total_creditos,
            "scoreBreakdown": {
                "profesores": prof_score,
                "orden": orden_score,
                "turno": turno_score,
                "virtualidad": virtualidad_score,
                "gapHours": gap_hours,
                "restrictedDayHours": restricted_day_hours,
                "matchedProfessors": matched_profs
            }
        })

    # Ordenar por puntaje descendente
    proposals.sort(key=lambda x: x["scoreTotal"], reverse=True)

    top3 = proposals[:3]
    for r_idx, p in enumerate(top3):
        p["rank"] = r_idx + 1

    return {"success": True, "proposalsCount": len(top3), "proposals": top3}
