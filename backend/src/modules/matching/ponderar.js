import { PESOS, TOPE_FALTA_OBLIGATORIA } from '../../config/constants.js';
import { puntajeCompetencia } from './similitud.js';
import { MatchingError, PERFIL_INCOMPLETO } from './errors.js';

function perfilVacio(perfil) {
  if (!perfil) return true;
  if (perfil instanceof Map) return perfil.size === 0;
  return Object.keys(perfil).length === 0;
}

function idDe(requisito) {
  return requisito.idCompetencia ?? requisito.id_competencia;
}

export function calcularCompatibilidad(requisitos, perfil) {
  if (!Array.isArray(requisitos) || requisitos.length === 0) {
    throw new MatchingError(PERFIL_INCOMPLETO, 'El proyecto no tiene requisitos definidos');
  }
  if (perfilVacio(perfil)) {
    throw new MatchingError(PERFIL_INCOMPLETO, 'El estudiante no tiene competencias registradas');
  }

  let obtenido = 0;
  let maximo = 0;
  let faltaObligatoria = false;

  for (const requisito of requisitos) {
    const peso = PESOS[requisito.peso];
    if (peso === undefined) {
      throw new MatchingError('PESO_INVALIDO', `Peso de requisito inválido: ${requisito.peso}`);
    }
    maximo += 100 * peso;
    const nivel = puntajeCompetencia(perfil, idDe(requisito));
    if (nivel > 0) {
      obtenido += nivel * peso;
    } else if (requisito.peso === 'OBLIGATORIO') {
      faltaObligatoria = true;
    }
  }

  let compatibilidad = maximo > 0 ? Math.round((obtenido / maximo) * 10000) / 100 : 0;
  if (faltaObligatoria) {
    compatibilidad = Math.min(compatibilidad, TOPE_FALTA_OBLIGATORIA);
  }
  return compatibilidad;
}

export const ponderar = calcularCompatibilidad;
