const ejecutar = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip;

ejecutar('Restricciones de base de datos', () => {
  let pool;

  beforeAll(async () => {
    const pg = await import('pg');
    pool = new pg.default.Pool({ connectionString: process.env.DATABASE_URL });
  });

  afterAll(async () => {
    if (pool) await pool.end();
  });

  test('correo duplicado es rechazado', async () => {
    const insert = `INSERT INTO usuario (nombre,email,contrasena_hash,rol,consentimiento_datos_at)
      VALUES ('Test','constraint@uptc.edu.co','$2a$10$abcdefghijklmnopqrstuv','ESTUDIANTE',now())`;
    await pool.query(insert);
    await expect(pool.query(insert)).rejects.toThrow();
  });

  test('rol inválido es rechazado', async () => {
    await expect(
      pool.query(`INSERT INTO usuario (nombre,email,contrasena_hash,rol,consentimiento_datos_at)
        VALUES ('Test','rol@uptc.edu.co','x','SUPERADMIN',now())`)
    ).rejects.toThrow();
  });

  test('nivel de competencia inválido es rechazado', async () => {
    const { rows } = await pool.query(
      `INSERT INTO usuario (nombre,email,contrasena_hash,rol,consentimiento_datos_at)
       VALUES ('Test','nivel@uptc.edu.co','x','ESTUDIANTE',now()) RETURNING id_usuario`
    );
    const { rows: comp } = await pool.query('SELECT id_competencia FROM competencia LIMIT 1');
    await expect(
      pool.query('INSERT INTO usuario_competencia (id_usuario,id_competencia,nivel_dominio) VALUES ($1,$2,$3)', [
        rows[0].id_usuario,
        comp[0].id_competencia,
        33
      ])
    ).rejects.toThrow();
  });

  test('puntaje mayor a 100 es rechazado', async () => {
    const { rows: u } = await pool.query('SELECT id_usuario FROM usuario LIMIT 1');
    const { rows: p } = await pool.query('SELECT id_proyecto FROM proyecto LIMIT 1');
    await expect(
      pool.query('INSERT INTO resultado_matching (id_usuario,id_proyecto,puntaje) VALUES ($1,$2,$3)', [
        u[0].id_usuario,
        p[0].id_proyecto,
        150
      ])
    ).rejects.toThrow();
  });

  test('estado de postulación inválido es rechazado', async () => {
    const { rows: u } = await pool.query(`SELECT id_usuario FROM usuario WHERE rol='ESTUDIANTE' LIMIT 1`);
    const { rows: p } = await pool.query('SELECT id_proyecto FROM proyecto LIMIT 1');
    await expect(
      pool.query('INSERT INTO postulacion (id_usuario,id_proyecto,estado) VALUES ($1,$2,$3)', [
        u[0].id_usuario,
        p[0].id_proyecto,
        'TALVEZ'
      ])
    ).rejects.toThrow();
  });

  test('llave foránea inexistente es rechazada', async () => {
    await expect(
      pool.query(`INSERT INTO postulacion (id_usuario,id_proyecto) VALUES (999999,999999)`)
    ).rejects.toThrow();
  });
});
