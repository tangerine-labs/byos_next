import type { GoogleCalendarData } from "@/app/(app)/recipes/screens/google-calendar/getData";
import { ink, type MonthGridCell } from "..";

export const weekdayInitials = ["M", "T", "O", "T", "F", "L", "S"];

/** A six-week, Monday-first grid. `offset` = blank cells before the 1st. */
function month(
	offset: number,
	days: number,
	marks: { today?: number; holidays?: number[]; vacation?: number[] } = {},
): (MonthGridCell & { day: number })[] {
	return Array.from({ length: 42 }, (_, i) => {
		const day = i - offset + 1;
		return {
			day,
			inMonth: day >= 1 && day <= days,
			isToday: day === marks.today,
			isHoliday: marks.holidays?.includes(day) ?? false,
			isWeekend: i % 7 > 4,
			isVacation: marks.vacation?.includes(day) ?? false,
		};
	});
}

/** June 2026, viewed on Wednesday the 3rd. The 5th is Danish Constitution Day. */
export const sampleCalendar: GoogleCalendarData = {
	connected: true,
	configured: true,
	monthTitle: "juni 2026",
	weekdayLabels: ["man.", "tirs.", "ons.", "tors.", "fre.", "lør.", "søn."],
	weekdayInitials,
	monthCells: month(0, 30, { today: 3, holidays: [5], vacation: [22, 23, 24] }),
	monthWeeks: [23, 24, 25, 26, 27, 28],
	nextMonthTitle: "juli 2026",
	nextMonthCells: month(2, 31),
	nextMonthWeeks: [27, 28, 29, 30, 31, 32],
	weekDays: ["man.", "tirs.", "ons.", "tors.", "fre.", "lør.", "søn."].map(
		(weekdayLabel, i) => ({
			dateStr: `2026-06-0${i + 1}`,
			weekdayLabel,
			dayNum: i + 1,
			isToday: i === 2,
			isHoliday: i === 4,
			isWeekend: i > 4,
			isVacation: false,
			events: [
				...(i === 4
					? [
							{
								title: "Grundlovsdag",
								allDay: true,
								startLabel: "",
								startEpoch: 0,
								colors: [ink.red],
								isHoliday: true,
								startHour: 0,
								endHour: 0,
								sources: [],
							},
						]
					: []),
				...(i % 2 === 0
					? [
							{
								title: "Training",
								allDay: false,
								startLabel: "06.30",
								startEpoch: 1,
								colors: [ink.black],
								isHoliday: false,
								startHour: 0,
								endHour: 0,
								sources: [],
							},
						]
					: []),
				...(i === 2
					? [
							{
								title: "Scouts",
								allDay: false,
								startLabel: "18.00",
								startEpoch: 2,
								colors: [ink.black, ink.blue],
								isHoliday: false,
								startHour: 0,
								endHour: 0,
								sources: [],
							},
						]
					: []),
			],
		}),
	),
	spanningEvents: [
		{
			title: "Malta-tur",
			colors: [ink.blue],
			startIndex: 0,
			span: 2,
			row: 0,
			continuesBefore: true,
			continuesAfter: false,
		},
		{
			title: "Lejrtur",
			colors: [ink.green],
			startIndex: 2,
			span: 2,
			row: 0,
			continuesBefore: false,
			continuesAfter: false,
		},
		{
			title: "Festival",
			colors: [ink.yellow],
			startIndex: 4,
			span: 3,
			row: 0,
			continuesBefore: false,
			continuesAfter: false,
		},
	],
	nextDays: [],
	nowHour: 9,
	sunrise: 4.5,
	sunset: 21.75,
	weekNumber: 23,
	showWeekNumbers: true,
	calendars: [
		{ name: "Bjørn", color: ink.black },
		{ name: "Irena", color: ink.blue },
		{ name: "Danske helligdage", color: ink.red },
		{ name: "Spejder", color: ink.green },
		{ name: "Familie", color: ink.yellow },
	],
};
