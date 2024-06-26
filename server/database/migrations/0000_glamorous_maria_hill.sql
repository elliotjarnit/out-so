CREATE TABLE `providers` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user` text NOT NULL,
	`type` text NOT NULL,
	`platformId` text NOT NULL,
	`refreshToken` text NOT NULL,
	`data` text NOT NULL,
	`created` integer NOT NULL,
	`updated` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `videos` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user` text NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`thumbnail` text NOT NULL,
	`uploadedTo` text NOT NULL,
	`blobLocation` text,
	`created` integer NOT NULL,
	`updated` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `providers_platformId_unique` ON `providers` (`platformId`);