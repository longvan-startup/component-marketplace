CREATE TABLE "component_installers" (
	"day" date NOT NULL,
	"component_id" uuid NOT NULL,
	"installer_key" varchar(64) NOT NULL,
	CONSTRAINT "component_installers_day_component_id_installer_key_pk" PRIMARY KEY("day","component_id","installer_key"),
	CONSTRAINT "component_installers_key_check" CHECK ("component_installers"."installer_key" ~ '^[0-9a-f]{64}$')
);
--> statement-breakpoint
CREATE TABLE "installer_monthly_totals" (
	"month" date PRIMARY KEY NOT NULL,
	"installers" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "component_installers" ADD CONSTRAINT "component_installers_component_id_components_id_fk" FOREIGN KEY ("component_id") REFERENCES "public"."components"("id") ON DELETE cascade ON UPDATE no action;