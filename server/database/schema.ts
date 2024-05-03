import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const videos = sqliteTable('videos', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    description: text('description').notNull(),
    owner: integer('owner').notNull(),
    thumbnail: text('thumbnail').notNull(),
    links: text('uploadedTo').notNull(), // JSON string with links to the video for each platform or blank if not uploaded
    created: integer('created').notNull(),
    updated: integer('updated').notNull(),
    blobLocation: text('blobLocation').notNull()
})