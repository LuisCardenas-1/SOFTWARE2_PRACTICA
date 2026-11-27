export const ROLES = Object.freeze({
  ESTUDIANTE: 'ESTUDIANTE',
  DOCENTE: 'DOCENTE',
  COORDINADOR: 'COORDINADOR',
  ADMINISTRADOR: 'ADMINISTRADOR'
});

export const ROLES_LIST = Object.freeze(Object.values(ROLES));

export const NIVELES = Object.freeze({
  40: 'BASICO',
  65: 'INTERMEDIO',
  85: 'AVANZADO',
  100: 'EXPERTO'
});

export const NIVEL_POR_NOMBRE = Object.freeze({
  BASICO: 40,
  INTERMEDIO: 65,
  AVANZADO: 85,
  EXPERTO: 100
});

export const NIVELES_VALIDOS = Object.freeze([40, 65, 85, 100]);

export const PESOS = Object.freeze({
  OBLIGATORIO: 1.0,
  DESEABLE: 0.7,
  OPCIONAL: 0.4
});

export const PESOS_LIST = Object.freeze(Object.keys(PESOS));

export const TOPE_FALTA_OBLIGATORIA = 50;

export const ESTADOS_PROYECTO = Object.freeze([
  'BORRADOR',
  'ABIERTO',
  'EN_REVISION',
  'CERRADO',
  'FINALIZADO'
]);

export const ESTADOS_POSTULACION = Object.freeze([
  'PENDIENTE',
  'ACEPTADA',
  'RECHAZADA',
  'EN_REVISION'
]);

export const ESTADOS_USUARIO = Object.freeze(['ACTIVO', 'INACTIVO']);

export const PERFIL_PESOS = Object.freeze({
  DATOS: 30,
  COMPETENCIAS: 50,
  INTERESES: 20,
  MAX_COMPETENCIAS: 5
});

export const CACHE_TTL_SECONDS = 300;
export const MATCH_ALTO = 85;
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;
export const MAX_REQUISITOS = 20;
export const TOP_MATCHES = 3;

export const DOMINIO_UPTC = '@uptc.edu.co';

export const TIPOS_AUDITORIA = Object.freeze({
  REGISTRO: 'REGISTRO',
  LOGIN: 'LOGIN',
  LOGOUT: 'LOGOUT',
  PERFIL_ACTUALIZADO: 'PERFIL_ACTUALIZADO',
  PROYECTO_CREADO: 'PROYECTO_CREADO',
  PROYECTO_ACTUALIZADO: 'PROYECTO_ACTUALIZADO',
  POSTULACION: 'POSTULACION',
  CAMBIO_ESTADO: 'CAMBIO_ESTADO',
  MATCHING: 'MATCHING',
  CAMBIO_ROL: 'CAMBIO_ROL',
  CATALOGO: 'CATALOGO',
  RESET_PASSWORD: 'RESET_PASSWORD'
});

export const NOTIF_TIPOS = Object.freeze({
  MATCH_ALTO: 'MATCH_ALTO',
  NUEVA_POSTULACION: 'NUEVA_POSTULACION',
  CAMBIO_ESTADO: 'CAMBIO_ESTADO',
  BIENVENIDA: 'BIENVENIDA'
});
