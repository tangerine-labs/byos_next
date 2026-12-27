import { ink } from "@/components/eink/tokens";
import type { CalendarEvent, GoogleCalendarData, WeekDay } from "./getData";
import { sunTimes } from "./sun";
import { toWeek } from "./to-week";

const calendarEvent = (
	title: string,
	sources: CalendarEvent["sources"],
	extra: Partial<CalendarEvent> = {},
): CalendarEvent => ({
	title,
	allDay: false,
	startLabel: "10.00",
	startEpoch: 1,
	colors: sources.map((s) => s.color).slice(0, 2),
	isHoliday: false,
	startHour: 10,
	endHour: 11,
	sources,
	...extra,
});

const day = (i: number, events: CalendarEvent[] = []): WeekDay => ({
	dateStr: `2026-12-${21 + i}`,
	weekdayLabel: "",
	dayNum: 21 + i,
	isToday: i === 4,
	isHoliday: false,
	isWeekend: i > 4,
	isVacation: false,
	events,
});

const data = (days: WeekDay[], extra: Partial<GoogleCalendarData> = {}) =>
	({
		monthTitle: "december 2026",
		weekNumber: 52,
		showWeekNumbers: true,
		weekDays: days.slice(0, 7),
		nextDays: days.slice(7),
		spanningEvents: [],
		nowHour: 9,
		sunrise: 8.6,
		sunset: 15.7,
		...extra,
	}) as GoogleCalendarData;

const alma = { name: "Alma", color: ink.yellow };
const nora = { name: "nora.holm@example.com", color: ink.green };
const work = { name: "Work", color: ink.green };
const viggo = { name: "Viggo", color: ink.red };
const holidays = { name: "Holidays in Denmark", color: ink.black };

test("names days in Danish and keeps the look-ahead days", () => {
	const week = toWeek(data(Array.from({ length: 9 }, (_, i) => day(i))));
	expect(week.label).toBe("Uge 52");
	expect(week.month).toBe("December");
	expect(week.today).toBe(4);
	expect(week.days[0]).toEqual({ label: "Mandag", date: 21 });
	expect(week.days).toHaveLength(9);
});

test("groups calendars by colour, lightest print first, without all-day ones", () => {
	const week = toWeek(
		data([
			day(0, [
				calendarEvent("A", [nora]),
				calendarEvent("B", [work, viggo, alma]),
				calendarEvent("C", [holidays], { allDay: true }),
			]),
		]),
	);
	// A real name beats an address when two calendars share a colour.
	expect(week.people.map((p) => p.name)).toEqual(["Alma", "Viggo", "Work"]);
	// All three calendars survive, although `colors` stops at two.
	expect(week.events[1].who).toHaveLength(3);
});

test("shortens an address when there is no better name", () => {
	const week = toWeek(data([day(0, [calendarEvent("A", [nora])])]));
	expect(week.people[0].name).toBe("Nora");
});

test("repeats a spanning event on every day it covers", () => {
	const week = toWeek(
		data(
			Array.from({ length: 7 }, (_, i) => day(i)),
			{
				spanningEvents: [
					{
						title: "Trip",
						colors: [ink.blue],
						startIndex: 2,
						span: 3,
						row: 0,
						continuesBefore: false,
						continuesAfter: false,
					},
				],
			},
		),
	);
	expect(week.events.map((e) => [e.day, e.allDay])).toEqual([
		[2, true],
		[3, true],
		[4, true],
	]);
});

test("leaves out week-number events, but not plans that mention a week", () => {
	const allDay = { allDay: true };
	const titles = ["Week 52 of 2026", "Uge 52", "Uge 42 hos farmor"];
	const week = toWeek(
		data([
			day(0, [
				...titles.map((t) => calendarEvent(t, [holidays], allDay)),
				calendarEvent("Week 3", [alma]),
			]),
		]),
	);
	expect(week.events.map((e) => e.title)).toEqual([
		"Uge 42 hos farmor",
		"Week 3",
	]);
});

test("sun times match the almanac for Copenhagen within three minutes", () => {
	const winter = sunTimes(2026, 12, 25);
	expect(Math.abs(winter.rise - (7 + 38 / 60))).toBeLessThan(0.05);
	expect(Math.abs(winter.set - (14 + 41 / 60))).toBeLessThan(0.05);
	const summer = sunTimes(2026, 6, 25);
	expect(Math.abs(summer.rise - (2 + 27 / 60))).toBeLessThan(0.05);
	expect(Math.abs(summer.set - (19 + 58 / 60))).toBeLessThan(0.05);
});
