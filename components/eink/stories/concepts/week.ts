import { ink } from "../..";

/** An invented family. Event counts per day match a real, busy week. */
export const people = {
	home: { name: "Hjem", color: ink.black },
	nora: { name: "Nora", color: ink.blue },
	viggo: { name: "Viggo", color: ink.red },
	alma: { name: "Alma", color: ink.yellow },
} as const;

export type Person = keyof typeof people;
export const personIds = Object.keys(people) as Person[];

export type WeekEvent = {
	/** 0 = Monday. */
	day: number;
	/** Decimal hours. */
	start: number;
	end: number;
	title: string;
	who: Person[];
	allDay?: boolean;
};

export type Week = {
	number: number;
	month: string;
	days: { label: string; date: number }[];
	today: number;
	/** Decimal hour the screen was drawn at. */
	now: number;
	/** Decimal hours, Copenhagen. */
	sunrise: number;
	sunset: number;
	events: WeekEvent[];
};

const event = (
	day: number,
	start: number,
	length: number,
	title: string,
	...who: Person[]
): WeekEvent => ({ day, start, end: start + length, title, who });

const allDay = (day: number, title: string, ...who: Person[]): WeekEvent => ({
	day,
	start: 0,
	end: 24,
	title,
	who,
	allDay: true,
});

export const sampleWeek: Week = {
	number: 52,
	month: "December",
	days: [
		"Mandag",
		"Tirsdag",
		"Onsdag",
		"Torsdag",
		"Fredag",
		"Lørdag",
		"Søndag",
	].map((label, i) => ({ label, date: 21 + i })),
	today: 4,
	now: 13,
	sunrise: 8.62,
	sunset: 15.67,
	events: [
		allDay(0, "Pay the rent", "home"),
		event(0, 7.25, 1, "Swimming", "nora"),
		event(0, 9.5, 0.25, "Call the bank", "nora"),
		event(0, 10, 0.5, "Order the tree", "home"),
		event(0, 10.75, 1, "Dentist", "viggo"),
		event(0, 13, 1, "Return books", "alma"),
		event(0, 14.5, 0.75, "Bike repair", "viggo"),
		event(0, 15.5, 1, "Piano", "alma"),
		event(0, 16.75, 1, "Football", "viggo", "alma"),
		event(0, 18, 1, "Dinner", "home"),
		event(0, 20, 0.5, "Pack lunches", "home"),
		event(1, 8, 0.75, "Yoga", "nora"),
		event(1, 14.75, 1, "Running club", "viggo"),
		event(1, 17, 1, "Bake cookies", "alma", "nora"),
		event(1, 18, 1, "Dinner", "home"),
		event(1, 19.5, 1, "Choir", "nora"),
		event(1, 20.5, 0.5, "Pack lunches", "home"),
		event(2, 7.25, 1, "Swimming", "nora"),
		event(2, 12.5, 2, "Museum trip", "alma", "viggo"),
		event(2, 17, 1.5, "Scouts", "alma"),
		event(2, 18, 1, "Dinner", "home"),
		event(2, 20, 1, "Wrap gifts", "nora", "viggo"),
		allDay(3, "Christmas Eve", "home", "nora", "viggo", "alma"),
		event(3, 10, 1, "Fetch grandma", "viggo"),
		event(3, 14, 1, "Church", "nora", "alma"),
		event(3, 18, 3, "Big dinner", "home", "nora", "viggo", "alma"),
		allDay(4, "Christmas Day", "home"),
		event(4, 10, 1, "Long walk", "nora", "viggo"),
		event(4, 16.67, 2, "Movie night", "nora", "viggo", "alma"),
		event(5, 9, 0.5, "Yoga", "nora"),
		event(5, 12, 3, "Lunch at Lund", "home", "nora", "viggo", "alma"),
		event(5, 19, 1, "Pack drums", "viggo"),
		event(6, 11, 0.5, "Buy bread", "viggo"),
		event(6, 13, 2, "Skating", "nora", "alma"),
		event(6, 20, 0.5, "Pack lunches", "home"),
	],
};

/** The same week in June, to show what the season does to a design. */
export const summerWeek: Week = {
	...sampleWeek,
	number: 26,
	month: "Juni",
	sunrise: 4.43,
	sunset: 21.97,
};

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

/** The next event that has not started yet, today or later. */
export function nextEvent(week: Week): WeekEvent | undefined {
	return week.events
		.filter(
			(e) =>
				!e.allDay &&
				(e.day > week.today || (e.day === week.today && e.start >= week.now)),
		)
		.sort((a, b) => a.day - b.day || a.start - b.start)[0];
}
