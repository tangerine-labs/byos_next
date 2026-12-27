import { ink } from "..";
import type { Week, WeekEvent } from "../looks/week";

/** An invented family. Event counts per day match a real, busy week. */
const people = {
	alma: { name: "Alma", color: ink.yellow },
	viggo: { name: "Viggo", color: ink.red },
	nora: { name: "Nora", color: ink.blue },
	home: { name: "Hjem", color: ink.black },
} as const;

type Person = keyof typeof people;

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
	label: "Uge 52",
	month: "December",
	days: [
		"Mandag",
		"Tirsdag",
		"Onsdag",
		"Torsdag",
		"Fredag",
		"Lørdag",
		"Søndag",
		"Mandag",
		"Tirsdag",
	].map((label, i) => ({ label, date: 21 + i })),
	today: 4,
	now: 13,
	sunrise: 8.62,
	sunset: 15.67,
	people: Object.entries(people).map(([id, p]) => ({ id, ...p })),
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
		event(7, 7.25, 1, "Swimming", "nora"),
		event(7, 9, 2, "Library", "alma", "viggo"),
	],
};

/** The same week in June, to show what the season does to a design. */
export const summerWeek: Week = {
	...sampleWeek,
	label: "Uge 26",
	month: "Juni",
	sunrise: 4.43,
	sunset: 21.97,
};

/** Monday morning: nothing is past, and the busiest day is today. */
export const mondayWeek: Week = { ...sampleWeek, today: 0, now: 6 };

/** Sunday night: the only plans left are next week's. */
export const sundayWeek: Week = { ...sampleWeek, today: 6, now: 21 };

/** Two people, one of them green, on a Sunday afternoon with long titles. */
export const twoPeopleWeek: Week = {
	...sampleWeek,
	today: 6,
	now: 12,
	people: [
		{ id: "alma", name: "Alma", color: ink.yellow },
		{ id: "nora", name: "Nora", color: ink.green },
	],
	events: sampleWeek.events.map((e) => ({
		...e,
		title: e.title === "Skating" ? "Skating with Freja & Otto" : e.title,
		who: [...new Set(e.who.map((id) => (id === "alma" ? "alma" : "nora")))],
	})),
};

/** No plans and no people. */
export const emptyWeek: Week = { ...sampleWeek, people: [], events: [] };

/** Only an all-day event. */
export const quietWeek: Week = {
	...emptyWeek,
	events: [allDay(4, "Christmas Day", "home")],
};

/** Long titles, two people, and more events than fit. */
export const packedWeek: Week = {
	...sampleWeek,
	label: "",
	today: 1,
	now: 7,
	people: sampleWeek.people.slice(0, 2).map((p) => ({
		...p,
		name: `${p.name} Kristiansen-Holm`,
	})),
	events: [
		allDay(1, "Efterårsferie for hele skolen", "alma"),
		allDay(1, "Aflevering af projektopgave", "viggo"),
		allDay(1, "Affald hentes", "viggo"),
		...sampleWeek.events
			.filter((e) => !e.allDay && e.day < 7)
			.flatMap((e) => [
				{
					...e,
					who: ["viggo"],
					title: `${e.title} med hele holdet i Ballerup`,
				},
				{ ...e, who: ["alma", "viggo"], start: e.start + 0.25 },
			]),
	],
};
