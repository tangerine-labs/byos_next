import { nothingLeft, type Week, wrap } from "./week";

const week = {
	today: 0,
	now: 12,
	events: [{ day: 0, start: 9, end: 10, title: "Yoga", who: [] }],
} as unknown as Week;

test("a finished day is not a day without plans", () => {
	expect(nothingLeft(week, 0)).toBe("Ikke mere i dag");
	expect(nothingLeft({ ...week, now: 8 }, 0)).toBe("Ingen planer");
	expect(nothingLeft(week, 1)).toBe("Ingen planer");
});

test("wraps between words and shortens only the second line", () => {
	// 10 characters a line.
	const lines = (text: string) => wrap(text, 100, 20, 0.5);
	expect(lines("Short")).toEqual(["Short"]);
	expect(lines("Buy bread today")).toEqual(["Buy bread", "today"]);
	expect(lines("Buy bread and cinnamon buns")).toEqual([
		"Buy bread",
		"and cinna…",
	]);
	expect(lines("Rindfleischetikett")).toEqual(["Rindfleis…"]);
});
