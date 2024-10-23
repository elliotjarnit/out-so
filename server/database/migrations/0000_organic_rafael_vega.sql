CREATE TABLE `providers` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`userId` text NOT NULL,
	`type` text NOT NULL,
	`platformId` text NOT NULL,
	`refreshToken` text NOT NULL,
	`data` text NOT NULL,
	`created` integer DEFAULT (unixepoch()),
	`updated` integer DEFAULT (unixepoch()),
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`expiresAt` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`passwordHash` text NOT NULL,
	`username` text NOT NULL,
	`setupCompleted` integer DEFAULT false NOT NULL,
	`created` integer DEFAULT (unixepoch()),
	`updated` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE TABLE `videos` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`userId` text NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`thumbnail` text NOT NULL,
	`uploadedTo` text NOT NULL,
	`blobLocation` text,
	`created` integer DEFAULT (unixepoch()),
	`updated` integer DEFAULT (unixepoch()),
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `providers_platformId_unique` ON `providers` (`platformId`);--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);--> statement-breakpoint
CREATE UNIQUE INDEX `usernameUniqueIndex` ON `users` (`lower("users"."username")`);