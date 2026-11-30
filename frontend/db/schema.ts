import { index, jsonb, pgTable, serial, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const session = pgTable(
  'sesion',
  {
    id: uuid('id').primaryKey(),
    datos: jsonb('datos').notNull(),
    expiraAt: timestamp('expira_at', { withTimezone: true }).notNull()
  },
  (table) => [index('idx_sesion_expira').on(table.expiraAt)]
);

export const signingKey = pgTable('clave_firma', {
  entorno: text('entorno').primaryKey(),
  valor: text('valor').notNull()
});

export const audit = pgTable(
  'evento_auditoria',
  {
    id: serial('id').primaryKey(),
    timestamp: timestamp('timestamp', { withTimezone: true }).notNull(),
    usuario: text('usuario'),
    tipo: text('tipo').notNull(),
    datos: jsonb('datos').notNull()
  },
  (table) => [index('idx_evento_auditoria_fecha').on(table.timestamp.desc(), table.id.desc())]
);
