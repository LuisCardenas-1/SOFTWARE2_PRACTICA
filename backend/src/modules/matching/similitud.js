export function puntajeCompetencia(perfil, idCompetencia) {
  if (!perfil) return 0;
  if (perfil instanceof Map) return perfil.get(idCompetencia) ?? 0;
  return perfil[idCompetencia] ?? 0;
}

export function calcularSimilitud(perfil, idCompetencia) {
  return puntajeCompetencia(perfil, idCompetencia);
}
