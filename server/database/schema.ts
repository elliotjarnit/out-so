import {sqliteTable, text, integer} from 'drizzle-orm/sqlite-core'

export const providers = sqliteTable('providers', {
  id: integer('id').primaryKey({autoIncrement: true}),
  user: text('user').notNull(),
  type: text('type').notNull(),
  platformId: text('platformId').notNull().unique(),
  refreshToken: text('refreshToken').notNull(),
  data: text('data').notNull(), // JSON string with provider-specific data
  created: integer('created').notNull(),
  updated: integer('updated').notNull()
})

export const videos = sqliteTable('videos', {
  id: integer('id').primaryKey({autoIncrement: true}),
  user: text('user').notNull(),
  title: text('title').notNull(),
  description: text('description'),
  thumbnail: text('thumbnail').notNull(),
  uploadedTo: text('uploadedTo').notNull(), // Array of { id: string, platform: string, platformId: string }
  blobLocation: text('blobLocation'),
  created: integer('created').notNull(),
  updated: integer('updated').notNull(),
})
