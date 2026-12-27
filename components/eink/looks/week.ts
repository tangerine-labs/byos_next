/** The data every look draws from. Plain values, so Storybook can fake it. */

export type Person = {
	/** Calendars that share a colour count as one person. */
	id: string;
	name: string;
	color: string;
};

export type WeekEvent = {
	/** Index into `Week.days`. */
	day: number;
	/** Decimal hours. */
	start: number;
	end: number;
	title: string;
	/** Person ids. */
	who: string[];
	allDay?: boolean;
};

export type Week = {
	/** "Uge 52", or empty when week numbers are off. */
	label: string;
	month: string;
	/** Monday to Sunday, then the first days of the next week. */
	days: { label: string; date: number }[];
	/** 0 = Monday. */
	today: number;
	/** Decimal hour the screen was drawn at. */
	now: number;
	/** Decimal hours. */
	sunrise: number;
	sunset: number;
	/** Everyone with a timed event, lightest ink first. */
	people: Person[];
	events: WeekEvent[];
};

export const weekdays = (week: Week) => week.days.slice(0, 7);

export const clock = (hour: number) => {
	const minutes = Math.round(hour * 60);
	return `${String(Math.floor(minutes / 60)).padStart(2, "0")}.${String(minutes % 60).padStart(2, "0")}`;
};

export const timed = (week: Week, day: number) =>
	week.events
		.filter((e) => e.day === day && !e.allDay)
		.sort((a, b) => a.start - b.start);

export const allDayOf = (week: Week, day: number) =>
	week.events.filter((e) => e.day === day && e.allDay);

/** An event's people, in the order of `week.people`. */
export const peopleOf = (week: Week, event: WeekEvent) =>
	week.people.filter((p) => event.who.includes(p.id));

export const isPast = (week: Week, e: WeekEvent) =>
	e.day < week.today || (e.day === week.today && e.start < week.now);

/** The next timed event that has not started yet. */
export const nextEvent = (week: Week): WeekEvent | undefined =>
	week.events
		.filter((e) => !e.allDay && !isPast(week, e))
		.sort((a, b) => a.day - b.day || a.start - b.start)[0];

/** What to say about a day with nothing left to list. */
export const nothingLeft = (week: Week, day: number) =>
	day === week.today && timed(week, day).some((e) => isPast(week, e))
		? "Ikke mere i dag"
		: "Ingen planer";

/**
 * Shorten text to a pixel width. SVG text cannot wrap or measure itself here,
 * so this uses an average glyph width as a share of the font size.
 */
export function shorten(
	text: string,
	width: number,
	fontSize: number,
	glyph = 0.5,
): string {
	const max = Math.max(1, Math.floor(width / (fontSize * glyph)));
	const chars = [...text];
	return chars.length <= max
		? text
		: `${chars
				.slice(0, max - 1)
				.join("")
				.trimEnd()}…`;
}

/** Break text into at most two lines between words, shortening the second. */
export function wrap(
	text: string,
	width: number,
	fontSize: number,
	glyph = 0.5,
): string[] {
	const max = Math.max(1, Math.floor(width / (fontSize * glyph)));
	if ([...text].length <= max) return [text];
	const cut = text.slice(0, max + 1).lastIndexOf(" ");
	if (cut < 1) return [shorten(text, width, fontSize, glyph)];
	return [
		text.slice(0, cut),
		shorten(text.slice(cut + 1), width, fontSize, glyph),
	];
}
