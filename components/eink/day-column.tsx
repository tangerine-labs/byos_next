import type { CSSProperties, ReactNode } from "react";
import { color, fontSize, type Px, space, stroke } from "./tokens";

export type DayFlags = {
	isToday: boolean;
	isHoliday: boolean;
	isWeekend: boolean;
	isVacation: boolean;
};

// Shared by header and body so their contents line up.
function columnStyle(px: Px): CSSProperties {
	return {
		borderLeft: `${px(stroke.thin)}px solid ${color.columnRule}`,
		paddingLeft: px(space.sm),
		paddingRight: px(space.xs),
	};
}

function dayTypeColor(day: DayFlags, plain: string): string {
	if (day.isHoliday) return color.holiday;
	if (day.isVacation || day.isWeekend) return color.dayOff;
	return plain;
}

/** Height of a regular DayHeader, for aligning content beside the week view. */
export function dayHeaderHeight(px: Px): number {
	return (
		px(fontSize.weekday) +
		px(fontSize.dayNumber) +
		px(space.xs) +
		px(stroke.regular) +
		px(space.md)
	);
}

/**
 * Weekday + date. The underline carries the day type and the text stays black.
 * Today inverts to a black block. Known deviation: on that block the day type
 * colours the text, and red and green are unreadable on black.
 */
export function DayHeader({
	weekday,
	dayNumber,
	day,
	px,
}: {
	weekday: string;
	dayNumber: number;
	day: DayFlags;
	px: Px;
}) {
	const textColor = day.isToday ? dayTypeColor(day, color.onToday) : color.text;
	const headerStyle: CSSProperties = day.isToday
		? { backgroundColor: color.today, padding: px(space.sm) }
		: {
				borderBottom: `${px(stroke.regular)}px solid ${dayTypeColor(day, color.rule)}`,
				paddingBottom: px(space.xs),
			};
	return (
		<div className="flex shrink-0 flex-col" style={columnStyle(px)}>
			<div className="flex flex-col items-start" style={headerStyle}>
				<span
					className="font-inter font-bold uppercase leading-none"
					style={{ fontSize: px(fontSize.weekday), color: textColor }}
				>
					{weekday}
				</span>
				<span
					className="font-inter leading-none"
					style={{
						fontSize: px(fontSize.dayNumber),
						color: textColor,
						fontWeight: day.isToday ? 700 : 400,
					}}
				>
					{dayNumber}
				</span>
			</div>
		</div>
	);
}

/** The stack of events below a DayHeader. */
export function DayColumn({ children, px }: { children?: ReactNode; px: Px }) {
	return (
		<div
			className="flex flex-col"
			style={{
				...columnStyle(px),
				gap: px(space.sm),
				overflow: "hidden",
				minHeight: 0,
			}}
		>
			{children}
		</div>
	);
}
