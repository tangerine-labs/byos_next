import { calendarFill } from "./stripes";
import { color, fontSize, ink, type Px, size, space } from "./tokens";

/**
 * Known deviation: solid green is a dark ink and should take white text.
 * Kept as-is so the extraction stays pixel-identical.
 */
function textOn(background: string): string {
	return background === ink.yellow || background === ink.green
		? ink.black
		: ink.white;
}

/** A multi-day event covering its day columns in a 7-column grid. */
export function SpanBlock({
	title,
	colors,
	startIndex,
	span,
	row,
	continuesBefore = false,
	continuesAfter = false,
	px,
}: {
	title: string;
	colors: string[];
	/** 0-based start column. */
	startIndex: number;
	span: number;
	/** 0-based band row. */
	row: number;
	/** Runs off the visible week: flat edge plus a chevron. */
	continuesBefore?: boolean;
	continuesAfter?: boolean;
	px: Px;
}) {
	const foreground = textOn(colors[0] ?? color.text);
	const radius = px(size.blockRadius);
	return (
		<div
			className="flex items-center"
			style={{
				gridColumn: `${startIndex + 1} / span ${span}`,
				gridRow: row + 1,
				background: calendarFill(colors, "135deg", size.blockStripe, px),
				color: foreground,
				paddingLeft: px(space.md),
				paddingRight: px(space.md),
				paddingTop: px(space.xs),
				paddingBottom: px(space.xs),
				borderTopLeftRadius: continuesBefore ? 0 : radius,
				borderBottomLeftRadius: continuesBefore ? 0 : radius,
				borderTopRightRadius: continuesAfter ? 0 : radius,
				borderBottomRightRadius: continuesAfter ? 0 : radius,
				overflow: "hidden",
			}}
		>
			<span
				className="font-inter font-bold leading-none"
				style={{
					fontSize: px(fontSize.eventTitle),
					color: foreground,
					whiteSpace: "nowrap",
					overflow: "hidden",
					textOverflow: "ellipsis",
				}}
			>
				{continuesBefore ? "‹ " : ""}
				{title}
				{continuesAfter ? " ›" : ""}
			</span>
		</div>
	);
}
