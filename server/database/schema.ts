import {sqliteTable, text, integer} from 'drizzle-orm/sqlite-core'
import {sql} from 'drizzle-orm'

export const users = sqliteTable('users', {
  id: text('id').notNull().primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('passwordHash').notNull(),
  username: text('username').notNull().unique(),
  created: integer('created', { mode: 'timestamp' }).default(sql`(unixepoch())`),
  updated: integer('updated', { mode: 'timestamp' }).default(sql`(unixepoch())`),
});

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
  data: text('data').notNull(), // JSON string with provider-specific data
  created: integer('created', { mode: 'timestamp' }).default(sql`(unixepoch())`),
  updated: integer('updated', { mode: 'timestamp' }).default(sql`(unixepoch())`),
})

export const videos = sqliteTable('videos', {
  id: integer('id').notNull().primaryKey({autoIncrement: true}),
  userId: text('userId').notNull().references(() => users.id),
  title: text('title').notNull(),
  description: text('description'),
  thumbnail: text('thumbnail').notNull(),
  uploadedTo: text('uploadedTo').notNull(), // Array of { id: string, platform: string, platformId: string }
  blobLocation: text('blobLocation'),
  created: integer('created', { mode: 'timestamp' }).default(sql`(unixepoch())`),
  updated: integer('updated', { mode: 'timestamp' }).default(sql`(unixepoch())`),
})
