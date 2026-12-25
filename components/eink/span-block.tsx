import { calendarFill } from "./stripes";
import {
	color,
	fontSize,
	isLight,
	type Px,
	size,
	space,
	stroke,
	textOn,
} from "./tokens";

/**
 * A multi-day event covering its day columns in a 7-column grid.
 *
 * A shared event is solid in the first calendar's colour and ends in stripes of
 * both. Text never crosses the stripes: no colour reads on a light and a dark
 * ink at once.
 */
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
	const base = colors[0] ?? color.text;
	const foreground = textOn(base);
	const radius = px(size.blockRadius);
	// Light inks need an edge on white. Taken out of the padding, so outlined
	// and plain blocks have the same height.
	const outline = colors.some(isLight) ? Math.max(1, px(stroke.thin)) : 0;
	const paddingY = Math.max(0, px(space.xs) - outline);
	return (
		<div
			className="flex items-center"
			style={{
				gridColumn: `${startIndex + 1} / span ${span}`,
				gridRow: row + 1,
				backgroundColor: base,
				border: outline ? `${outline}px solid ${color.rule}` : undefined,
				boxSizing: "border-box",
				color: foreground,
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
					flexGrow: 1,
					minWidth: 0,
					paddingLeft: px(space.md),
					paddingRight: px(space.md),
					paddingTop: paddingY,
					paddingBottom: paddingY,
					whiteSpace: "nowrap",
					overflow: "hidden",
					textOverflow: "ellipsis",
				}}
			>
				{continuesBefore ? "‹ " : ""}
				{title}
				{continuesAfter ? " ›" : ""}
			</span>
			{colors.length >= 2 && (
				<div
					style={{
						width: px(size.sharedEnd),
						flexShrink: 0,
						alignSelf: "stretch",
						background: calendarFill(colors, "135deg", size.blockStripe, px),
					}}
				/>
			)}
		</div>
	);
}
