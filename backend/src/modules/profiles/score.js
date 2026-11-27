import { PERFIL_PESOS } from '../../config/constants.js';

export function calcularPorcentajePerfil({
  nombre,
  programa,
  semestre,
  competenciasCount = 0,
  interesesCount = 0
}) {
  let porcentaje = 0;
  if (nombre && programa && semestre) porcentaje += PERFIL_PESOS.DATOS;
  const competencias = Math.min(competenciasCount, PERFIL_PESOS.MAX_COMPETENCIAS);
  porcentaje += (competencias / PERFIL_PESOS.MAX_COMPETENCIAS) * PERFIL_PESOS.COMPETENCIAS;
  if (interesesCount > 0) porcentaje += PERFIL_PESOS.INTERESES;
  return Math.round(porcentaje);
}
