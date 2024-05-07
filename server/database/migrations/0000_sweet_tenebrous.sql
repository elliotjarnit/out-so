CREATE TABLE `videos` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`description` text NOT NULL,
	`owner` integer NOT NULL,
	`thumbnail` text NOT NULL,
	`uploadedTo` text NOT NULL,
	`created` integer NOT NULL,
	`updated` integer NOT NULL,
	`blobLocation` text NOT NULL
);
