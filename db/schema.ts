import { boolean, doublePrecision, integer, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const usuarios = pgTable("usuarios", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  nombre: varchar({ length: 100 }).notNull(),
  email: varchar({ length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  creadoEn: timestamp("creado_en", { withTimezone: true }).defaultNow().notNull(),
});

export const sesiones = pgTable("sesiones", {
  id: text().primaryKey(),
  usuarioId: integer("usuario_id").notNull().references(() => usuarios.id, { onDelete: "cascade" }),
  expiraEn: timestamp("expira_en", { withTimezone: true }).notNull(),
});

export const notas = pgTable("notas", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  titulo: varchar({ length: 255 }).notNull(),
  contenido: text().notNull(),
  creadaEn: timestamp("creada_en", { withTimezone: true }).defaultNow().notNull(),
  archivada: boolean().notNull().default(false),
  latitud: doublePrecision(),
  longitud: doublePrecision(),
  usuarioId: integer("usuario_id").references(() => usuarios.id, { onDelete: "cascade" }),
});
