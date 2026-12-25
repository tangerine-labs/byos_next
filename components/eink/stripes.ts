import { color, type Px } from "./tokens";

/** Solid for one calendar, hard-edged two-ink stripes when it is shared. */
export function calendarFill(
	colors: string[],
	direction: "to bottom" | "135deg",
	stripe: number,
	px: Px,
): string {
	if (colors.length < 2) return colors[0] ?? color.text;
	const [a, b] = colors;
	return `repeating-linear-gradient(${direction}, ${a} 0 ${px(stripe)}px, ${b} ${px(stripe)}px ${px(stripe * 2)}px)`;
}
