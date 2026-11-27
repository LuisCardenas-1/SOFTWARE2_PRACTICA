CREATE TABLE IF NOT EXISTS usuario (
  id_usuario SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE CHECK (email ~* '@uptc\.edu\.co$'),
  codigo_estudiantil VARCHAR(20) UNIQUE,
  contrasena_hash VARCHAR(100) NOT NULL,
  rol VARCHAR(15) NOT NULL CHECK (rol IN ('ESTUDIANTE','DOCENTE','COORDINADOR','ADMINISTRADOR')),
  programa VARCHAR(100),
  semestre SMALLINT CHECK (semestre BETWEEN 1 AND 12),
  departamento VARCHAR(100),
  area_investigacion VARCHAR(120),
  estado VARCHAR(10) NOT NULL DEFAULT 'ACTIVO' CHECK (estado IN ('ACTIVO','INACTIVO')),
  consentimiento_datos_at TIMESTAMPTZ NOT NULL,
  fecha_registro TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS competencia (
  id_competencia SERIAL PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL UNIQUE,
  categoria VARCHAR(50) NOT NULL,
  descripcion TEXT,
  estado VARCHAR(10) NOT NULL DEFAULT 'ACTIVA' CHECK (estado IN ('ACTIVA','INACTIVA'))
);

CREATE TABLE IF NOT EXISTS usuario_competencia (
  id_usuario INT NOT NULL REFERENCES usuario(id_usuario) ON DELETE CASCADE,
  id_competencia INT NOT NULL REFERENCES competencia(id_competencia),
  nivel_dominio SMALLINT NOT NULL CHECK (nivel_dominio IN (40,65,85,100)),
  PRIMARY KEY (id_usuario, id_competencia)
);

CREATE TABLE IF NOT EXISTS interes (
  id_interes SERIAL PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS usuario_interes (
  id_usuario INT NOT NULL REFERENCES usuario(id_usuario) ON DELETE CASCADE,
  id_interes INT NOT NULL REFERENCES interes(id_interes),
  PRIMARY KEY (id_usuario, id_interes)
);

CREATE TABLE IF NOT EXISTS proyecto (
  id_proyecto SERIAL PRIMARY KEY,
  id_docente INT NOT NULL REFERENCES usuario(id_usuario),
  titulo VARCHAR(160) NOT NULL,
  descripcion TEXT NOT NULL,
  area VARCHAR(100) NOT NULL,
  duracion_semanas SMALLINT CHECK (duracion_semanas > 0),
  cupos SMALLINT NOT NULL DEFAULT 1 CHECK (cupos > 0),
  estado VARCHAR(12) NOT NULL DEFAULT 'BORRADOR'
    CHECK (estado IN ('BORRADOR','ABIERTO','EN_REVISION','CERRADO','FINALIZADO')),
  fecha_publicacion TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS requisito_competencia (
  id_proyecto INT NOT NULL REFERENCES proyecto(id_proyecto) ON DELETE CASCADE,
  id_competencia INT NOT NULL REFERENCES competencia(id_competencia),
  peso VARCHAR(11) NOT NULL CHECK (peso IN ('OBLIGATORIO','DESEABLE','OPCIONAL')),
  PRIMARY KEY (id_proyecto, id_competencia)
);

CREATE TABLE IF NOT EXISTS postulacion (
  id_postulacion SERIAL PRIMARY KEY,
  id_usuario INT NOT NULL REFERENCES usuario(id_usuario),
  id_proyecto INT NOT NULL REFERENCES proyecto(id_proyecto),
  estado VARCHAR(11) NOT NULL DEFAULT 'PENDIENTE'
    CHECK (estado IN ('PENDIENTE','ACEPTADA','RECHAZADA','EN_REVISION')),
  fecha_postulacion TIMESTAMPTZ NOT NULL DEFAULT now(),
  fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (id_usuario, id_proyecto)
);

CREATE TABLE IF NOT EXISTS resultado_matching (
  id_resultado SERIAL PRIMARY KEY,
  id_usuario INT NOT NULL REFERENCES usuario(id_usuario) ON DELETE CASCADE,
  id_proyecto INT NOT NULL REFERENCES proyecto(id_proyecto) ON DELETE CASCADE,
  puntaje NUMERIC(5,2) NOT NULL CHECK (puntaje BETWEEN 0 AND 100),
  fecha_calculo TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (id_usuario, id_proyecto)
);

CREATE TABLE IF NOT EXISTS notificacion (
  id_notificacion SERIAL PRIMARY KEY,
  id_usuario INT NOT NULL REFERENCES usuario(id_usuario) ON DELETE CASCADE,
  tipo VARCHAR(30) NOT NULL,
  mensaje TEXT NOT NULL,
  leida BOOLEAN NOT NULL DEFAULT false,
  fecha TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_uc_usuario ON usuario_competencia(id_usuario);
CREATE INDEX IF NOT EXISTS idx_rc_proyecto ON requisito_competencia(id_proyecto);
CREATE INDEX IF NOT EXISTS idx_rm_proyecto_puntaje ON resultado_matching(id_proyecto, puntaje DESC);
CREATE INDEX IF NOT EXISTS idx_rm_usuario_puntaje ON resultado_matching(id_usuario, puntaje DESC);
CREATE INDEX IF NOT EXISTS idx_post_proyecto ON postulacion(id_proyecto, estado);
CREATE INDEX IF NOT EXISTS idx_notif_usuario ON notificacion(id_usuario, leida);
