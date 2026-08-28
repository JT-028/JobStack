CREATE TABLE "user_appearance" (
	"user_id" text PRIMARY KEY NOT NULL,
	"active_theme_id" text DEFAULT 'default' NOT NULL,
	"custom_themes" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "user_appearance" ADD CONSTRAINT "user_appearance_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;