CREATE TABLE `providers` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`owner` text NOT NULL,
	`type` text NOT NULL,
	`refreshToken` text NOT NULL,
	`data` text NOT NULL,
	`created` integer NOT NULL,
	`updated` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `videos` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`description` text NOT NULL,
	`owner` text NOT NULL,
	`thumbnail` text NOT NULL,
	`uploadedTo` text NOT NULL,
	`created` integer NOT NULL,
	`updated` integer NOT NULL,
	`blobLocation` text NOT NULL
);
