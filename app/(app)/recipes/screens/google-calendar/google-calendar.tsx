import { z } from "zod";
import type { RecipeDefinition } from "@/lib/recipes/types";
import getData, { type GoogleCalendarData } from "./getData";
import GoogleCalendar from "./google-calendar-view";

export const paramsSchema = z.object({
	vacationCalendar: z
		.string()
		.default("ferie")
		.describe(
			"All-day events from any calendar whose name matches this (case-insensitive substring) mark their days as vacation (heavier outline in the month overview). Defaults to 'ferie'.",
		)
		.meta({ title: "Vacation calendar name", placeholder: "ferie" }),
	country: z
		.string()
		.default("DK")
		.describe(
			"ISO country code for public-holiday highlighting. Only 'DK' is supported today.",
		)
		.meta({ title: "Holiday country", placeholder: "DK" }),
	showWeekNumbers: z
		.boolean()
		.default(true)
		.describe("Display the ISO week number in the week-view header.")
		.meta({ title: "Show ISO week number" }),
	calendarColors: z
		.string()
		.default('{"björn":"green","bebop":"green"}')
		.describe(
			'JSON mapping a calendar name (case-insensitive substring) to a colour: black, blue, yellow, green, red, white (or a #hex). Example: {"Work":"blue"}.',
		)
		.meta({
			title: "Calendar colours (JSON)",
			placeholder: '{"Work":"blue"}',
		}),
});

// getData builds this in-process, so its TypeScript type is the contract. The
// default (used if getData fails) renders the "not connected" notice.
export const dataSchema = z
	.custom<Partial<GoogleCalendarData>>(
		(value) => typeof value === "object" && value !== null,
	)
	.default({});

export const definition: RecipeDefinition<
	typeof paramsSchema,
	typeof dataSchema
> = {
	meta: {
		slug: "google-calendar",
		title: "Google Calendar",
		description:
			"Your Google Calendar: a small month overview (heavier outline = weekends, vacation and Danish holidays) plus a Monday-first week view listing each day's events. Connect via the dashboard. Designed for 1600×1200 (Inky Impression 13.3); scales to any panel.",
		published: true,
		tags: ["calendar", "google", "color", "denmark", "configurable"],
		author: { name: "BYOS", github: "" },
		category: "calendar",
		version: "0.1.0",
		createdAt: "2026-06-04T00:00:00Z",
		updatedAt: "2026-06-04T00:00:00Z",
		renderSettings: { supersample: true, applyEdgeSnap: false },
	},
	paramsSchema,
	dataSchema,
	getData: async (params, userId) => getData(params, userId),
	Component: ({ width, height, data }) => (
		<GoogleCalendar {...data} width={width} height={height} />
	),
};
