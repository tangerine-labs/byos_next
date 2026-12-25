import type { CSSProperties, ReactNode } from "react";
import { color, fontSize, type Px, space, stroke } from "./tokens";

// Shared by header and body so their contents line up. Columns are separated by
// whitespace only; the extra thin stroke keeps the original text position.
function columnStyle(px: Px): CSSProperties {
	return {
		paddingLeft: px(space.sm) + px(stroke.thin),
		paddingRight: px(space.xs),
	};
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

/** Weekday + date, underlined. Today inverts to white on a black block. */
export function DayHeader({
	weekday,
	dayNumber,
	isToday = false,
	px,
}: {
	weekday: string;
	dayNumber: number;
	isToday?: boolean;
	px: Px;
}) {
	const textColor = isToday ? color.onToday : color.text;
	const headerStyle: CSSProperties = isToday
		? { backgroundColor: color.today, padding: px(space.sm) }
		: {
				borderBottom: `${px(stroke.regular)}px solid ${color.rule}`,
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
						fontWeight: isToday ? 700 : 400,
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
