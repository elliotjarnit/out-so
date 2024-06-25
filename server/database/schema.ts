import {sqliteTable, text, integer} from 'drizzle-orm/sqlite-core'

export const providers = sqliteTable('providers', {
  id: integer('id').primaryKey({autoIncrement: true}),
  user: text('owner').notNull(),
  type: text('type').notNull(),
  platformId: text('platformId').notNull().unique(),
  refreshToken: text('refreshToken').notNull(),
  data: text('data').notNull(), // JSON string with provider-specific data
  created: integer('created').notNull(),
  updated: integer('updated').notNull()
})

export const videos = sqliteTable('videos', {
  id: integer('id').primaryKey({autoIncrement: true}),
  description: text('description').notNull(),
  owner: text('owner').notNull(),
  thumbnail: text('thumbnail').notNull(),
  links: text('uploadedTo').notNull(), // JSON string with links to the video for each platform or blank if not uploaded
  created: integer('created').notNull(),
  updated: integer('updated').notNull(),
  blobLocation: text('blobLocation').notNull()
})
