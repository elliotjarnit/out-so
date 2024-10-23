import {sqliteTable, text, integer, uniqueIndex, AnySQLiteColumn} from 'drizzle-orm/sqlite-core'
import {sql, SQL} from 'drizzle-orm'

export const users = sqliteTable('users', {
  id: text('id').notNull().primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('passwordHash').notNull(),
  username: text('username').notNull(),
  setupCompleted: integer('setupCompleted', { mode: 'boolean' }).notNull().default(false),
  created: integer('created', { mode: 'timestamp' }).default(sql`(unixepoch())`),
  updated: integer('updated', { mode: 'timestamp' }).default(sql`(unixepoch())`),
}, (table) => ({
  usernameUniqueIndex: uniqueIndex('usernameUniqueIndex').on(lower(table.username)),
}));

export const sessions = sqliteTable('sessions', {
  id: text("id").notNull().primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => users.id),
  expiresAt: integer("expiresAt").notNull()
})

export const providers = sqliteTable('providers', {
  id: integer('id').notNull().primaryKey({autoIncrement: true}),
  userId: text('userId').notNull().references(() => users.id),
  type: text('type').notNull(),
  platformId: text('platformId').notNull().unique(),
  refreshToken: text('refreshToken').notNull(),
  data: text('data', { mode: 'json' }).notNull(),
  created: integer('created', { mode: 'timestamp' }).default(sql`(unixepoch())`),
  updated: integer('updated', { mode: 'timestamp' }).default(sql`(unixepoch())`),
})

export const videos = sqliteTable('videos', {
  id: integer('id').notNull().primaryKey({autoIncrement: true}),
  userId: text('userId').notNull().references(() => users.id),
  title: text('title').notNull(),
  description: text('description'),
  thumbnail: text('thumbnail').notNull(),
  uploadedTo: text('uploadedTo', { mode: 'json' }).notNull().$type<{ id: string, platform: string, platformId: string, picture: string }[]>(),
  blobLocation: text('blobLocation'),
  created: integer('created', { mode: 'timestamp' }).default(sql`(unixepoch())`),
  updated: integer('updated', { mode: 'timestamp' }).default(sql`(unixepoch())`),
})

export function lower(column: AnySQLiteColumn): SQL {
  return sql`lower(${column})`;
}
