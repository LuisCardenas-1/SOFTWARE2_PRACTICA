CREATE TABLE IF NOT EXISTS usuario (
    id_usuario BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    contrasena VARCHAR(255) NOT NULL,
    rol VARCHAR(20) NOT NULL CHECK (rol IN ('ESTUDIANTE', 'DOCENTE', 'ADMINISTRADOR')),
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS competencia (
    id_competencia BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    descripcion TEXT,
    categoria VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS usuario_competencia (
    id BIGSERIAL PRIMARY KEY,
    id_usuario BIGINT NOT NULL REFERENCES usuario(id_usuario) ON DELETE CASCADE,
    id_competencia BIGINT NOT NULL REFERENCES competencia(id_competencia) ON DELETE CASCADE,
    nivel_dominio INT NOT NULL CHECK (nivel_dominio BETWEEN 0 AND 100),
    UNIQUE(id_usuario, id_competencia)
);

CREATE TABLE IF NOT EXISTS proyecto (
    id_proyecto BIGSERIAL PRIMARY KEY,
    titulo VARCHAR(150) NOT NULL,
    descripcion TEXT NOT NULL,
    id_docente BIGINT NOT NULL REFERENCES usuario(id_usuario),
    estado VARCHAR(20) NOT NULL CHECK (estado IN ('ABIERTO', 'EN_REVISION', 'CERRADO', 'FINALIZADO')),
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS requisito_competencia (
    id BIGSERIAL PRIMARY KEY,
    id_proyecto BIGINT NOT NULL REFERENCES proyecto(id_proyecto) ON DELETE CASCADE,
    id_competencia BIGINT NOT NULL REFERENCES competencia(id_competencia) ON DELETE CASCADE,
    peso_importancia VARCHAR(20) NOT NULL CHECK (peso_importancia IN ('Obligatorio', 'Deseable', 'Opcional')),
    UNIQUE(id_proyecto, id_competencia)
);

CREATE TABLE IF NOT EXISTS postulacion (
    id_postulacion BIGSERIAL PRIMARY KEY,
    id_usuario BIGINT NOT NULL REFERENCES usuario(id_usuario),
    id_proyecto BIGINT NOT NULL REFERENCES proyecto(id_proyecto),
    fecha_postulacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estado VARCHAR(20) NOT NULL CHECK (estado IN ('PENDIENTE', 'ACEPTADA', 'RECHAZADA', 'EN_REVISION'))
);

CREATE TABLE IF NOT EXISTS resultado_matching (
    id_resultado BIGSERIAL PRIMARY KEY,
    id_usuario BIGINT NOT NULL REFERENCES usuario(id_usuario),
    id_proyecto BIGINT NOT NULL REFERENCES proyecto(id_proyecto),
    puntaje DECIMAL(5,2) NOT NULL CHECK (puntaje BETWEEN 0 AND 100),
    fecha_calculo TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_usuario_email ON usuario(email);
CREATE INDEX idx_proyecto_estado ON proyecto(estado);
CREATE INDEX idx_resultado_matching_usuario ON resultado_matching(id_usuario);
CREATE INDEX idx_resultado_matching_proyecto ON resultado_matching(id_proyecto);
CREATE INDEX idx_resultado_matching_puntaje ON resultado_matching(puntaje DESC);
