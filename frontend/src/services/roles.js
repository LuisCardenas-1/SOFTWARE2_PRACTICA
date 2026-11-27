export const ROLE_LABELS = {
  ESTUDIANTE: 'Estudiante',
  DOCENTE: 'Docente',
  COORDINADOR: 'Coordinador',
  ADMINISTRADOR: 'Administrador'
};

export function homeForRole(rol) {
  if (rol === 'ESTUDIANTE') return '/estudiante';
  if (rol === 'DOCENTE') return '/docente';
  return '/admin';
}

export function iniciales(nombre = '') {
  return nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join('');
}

export const NIVEL_LABELS = {
  40: 'Básico',
  65: 'Intermedio',
  85: 'Avanzado',
  100: 'Experto'
};

export const PESO_LABELS = {
  OBLIGATORIO: 'Obligatorio',
  DESEABLE: 'Deseable',
  OPCIONAL: 'Opcional'
};

export const ESTADOS_PROYECTO = ['BORRADOR', 'ABIERTO', 'EN_REVISION', 'CERRADO', 'FINALIZADO'];

export const ROLES = ['ESTUDIANTE', 'DOCENTE', 'COORDINADOR', 'ADMINISTRADOR'];
