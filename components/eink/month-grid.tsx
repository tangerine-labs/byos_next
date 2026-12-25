import type { CSSProperties } from "react";
import { color, fontSize, type Px, size, space, stroke } from "./tokens";

export type MonthGridCell = {
	inMonth: boolean;
	isToday: boolean;
	isHoliday: boolean;
	isWeekend: boolean;
	isVacation: boolean;
};

/** `filled` = the current month; `dotted` = a secondary, outline-only month. */
export type MonthVariant = "filled" | "dotted";

/** Precedence: today > holiday > weekend/vacation > plain day. */
export function MonthCell({
	cell,
	variant = "filled",
	px,
}: {
	cell: MonthGridCell;
	variant?: MonthVariant;
	px: Px;
}) {
	const side = px(size.monthCell);
	const isDayOff = cell.isVacation || cell.isWeekend;

	if (variant === "dotted") {
		const base: CSSProperties = {
			width: side,
			height: side,
			boxSizing: "border-box",
		};
		if (!cell.inMonth) return <div style={base} />;
		if (cell.isToday)
			return <div style={{ ...base, backgroundColor: color.today }} />;
		const dot = cell.isHoliday
			? color.holiday
			: isDayOff
				? color.dayOff
				: color.rule;
		return (
			<div
				style={{ ...base, border: `${px(stroke.regular)}px dotted ${dot}` }}
			/>
		);
	}

	let fill: string = color.surface;
	let isPlain = false;
	if (cell.inMonth) {
		if (cell.isToday) fill = color.today;
		else if (cell.isHoliday) fill = color.holiday;
		else if (isDayOff) fill = color.dayOffFill;
		else isPlain = true;
	}
	return (
		<div
			style={{
				width: side,
				height: side,
				backgroundColor: fill,
				// White on white needs an outline. Floor at 1 real pixel so it
				// survives down-scaling (px(1) rounds to 0 below 0.5×).
				border: isPlain
					? `${Math.max(1, px(stroke.thin))}px solid ${color.rule}`
					: undefined,
				boxSizing: "border-box",
			}}
		/>
	);
}

/** Width of the grid, so a layout can reserve a column for it. */
export function monthGridWidth(px: Px): number {
	return (
		px(size.weekNumberGutter) + px(size.monthCell) * 7 + px(space.hair) * 7
	);
}

/** Height above the first row of day cells (day initials + gap). */
export function monthGridHeadHeight(px: Px): number {
	return px(size.dayInitialRow) + px(space.hair);
}

/** Colour-only month: day initials on top, ISO week numbers in the gutter. */
export function MonthGrid({
	cells,
	weeks,
	weekdayInitials,
	variant = "filled",
	px,
}: {
	cells: MonthGridCell[];
	weeks: number[];
	weekdayInitials: string[];
	variant?: MonthVariant;
	px: Px;
}) {
	const cell = px(size.monthCell);
	return (
		<div
			className="grid shrink-0"
			style={{
				gridTemplateColumns: `${px(size.weekNumberGutter)}px repeat(7, ${cell}px)`,
				gridTemplateRows: `${px(size.dayInitialRow)}px repeat(6, ${cell}px)`,
				gap: px(space.hair),
			}}
		>
			<div />
			{weekdayInitials.map((initial, i) => (
				<div
					key={`initial-${i}`}
					className="flex items-end justify-center font-inter font-bold"
					style={{ fontSize: px(fontSize.dayInitial), color: color.text }}
				>
					{initial}
				</div>
			))}
			{weeks.flatMap((week, row) => {
				const rowCells = cells.slice(row * 7, row * 7 + 7);
				return [
					<div
						key={`week-${row}`}
						className="flex items-center justify-end font-inter"
						style={{
							fontSize: px(fontSize.weekNumber),
							color: color.text,
							paddingRight: px(5),
						}}
					>
						{rowCells.some((c) => c.inMonth) ? week : ""}
					</div>,
					...rowCells.map((c, i) => (
						<MonthCell
							key={`cell-${row}-${i}`}
							cell={c}
							variant={variant}
							px={px}
						/>
					)),
				];
			})}
		</div>
	);
}
