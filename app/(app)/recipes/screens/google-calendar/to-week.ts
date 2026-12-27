import type { Person, Week, WeekEvent } from "@/components/eink/looks/week";
import { luminance, panelInk } from "@/components/eink/panel";
import { type Ink, ink } from "@/components/eink/tokens";
import type { GoogleCalendarData, WeekDay } from "./getData";

const weekdayFormat = new Intl.DateTimeFormat("da-DK", {
	weekday: "long",
	timeZone: "UTC",
});

const capitalize = (text: string) =>
	text.charAt(0).toUpperCase() + text.slice(1);

/** "nora@example.com" → "Nora", so an address fits where a name goes. */
const shortName = (name: string) =>
	capitalize(name.includes("@") ? name.split("@")[0].split(".")[0] : name);

/** How light a colour prints. Custom hex values fall back to their own. */
function printedLight(color: string): number {
	const name = (Object.keys(ink) as Ink[]).find(
		(key) => ink[key] === color.toUpperCase(),
	);
	return luminance(name ? panelInk[name] : color);
}

/**
 * Calendars sharing a colour become one person. A real name wins over an email
 * address, since calendars are often called after their account.
 */
function toPeople(days: WeekDay[]): Person[] {
	const names = new Map<string, string[]>();
	for (const event of days.flatMap((d) => d.events)) {
		if (event.allDay) continue;
		for (const { name, color } of event.sources) {
			const known = names.get(color) ?? [];
			if (!known.includes(name)) known.push(name);
			names.set(color, known);
		}
	}
	return [...names]
		.map(([color, all]) => ({
			id: color,
			color,
			name: shortName(all.find((n) => !n.includes("@")) ?? all[0]),
		}))
		.sort((a, b) => printedLight(b.color) - printedLight(a.color));
}

/** "Week 52 of 2026": some calendars exist to say this, and the looks do too. */
const isWeekNumber = (e: WeekEvent) =>
	e.allDay === true &&
	/^(week|uge|vecka|uke|woche|kw)\.? \d{1,2}(,? ?(of|af|av|\/)? ?\d{4})?$/i.test(
		e.title.trim(),
	);

/** Reshape the recipe's data for the looks in components/eink/looks. */
export function toWeek(data: GoogleCalendarData): Week {
	const days = [...data.weekDays, ...data.nextDays];
	const people = toPeople(days);
	const events = days.flatMap((day, index) =>
		day.events.map(
			(e): WeekEvent => ({
				day: index,
				start: e.startHour,
				end: e.endHour,
				title: e.title,
				who: [...new Set(e.sources.map((s) => s.color))],
				allDay: e.allDay,
			}),
		),
	);
	const spans = data.spanningEvents.flatMap((span) =>
		Array.from(
			{ length: span.span },
			(_, i): WeekEvent => ({
				day: span.startIndex + i,
				start: 0,
				end: 24,
				title: span.title,
				who: span.colors,
				allDay: true,
			}),
		),
	);
	return {
		label: data.showWeekNumbers ? `Uge ${data.weekNumber}` : "",
		month: capitalize(data.monthTitle.split(" ")[0]),
		days: days.map((day) => ({
			label: capitalize(
				weekdayFormat.format(new Date(`${day.dateStr}T00:00:00Z`)),
			),
			date: day.dayNum,
		})),
		today: Math.max(
			0,
			data.weekDays.findIndex((d) => d.isToday),
		),
		now: data.nowHour,
		sunrise: data.sunrise,
		sunset: data.sunset,
		people,
		events: [...spans, ...events].filter((e) => !isWeekNumber(e)),
	};
}
