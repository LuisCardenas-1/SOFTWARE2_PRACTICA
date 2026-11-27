CREATE TABLE IF NOT EXISTS password_reset_token (
  id_token SERIAL PRIMARY KEY,
  id_usuario INT NOT NULL REFERENCES usuario(id_usuario) ON DELETE CASCADE,
  token_hash VARCHAR(128) NOT NULL,
  expira_at TIMESTAMPTZ NOT NULL,
  usado BOOLEAN NOT NULL DEFAULT false,
  creado_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_reset_usuario ON password_reset_token(id_usuario);
CREATE INDEX IF NOT EXISTS idx_reset_hash ON password_reset_token(token_hash);
