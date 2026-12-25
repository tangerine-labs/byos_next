import { calendarFill } from "./stripes";
import {
	color,
	fontSize,
	isLight,
	type Px,
	size,
	space,
	stroke,
} from "./tokens";

/**
 * One event in a day column. Only the bar is coloured; text stays black. A bar
 * with a light ink gets a black outline so it has an edge on white.
 */
export function EventItem({
	time,
	title,
	colors,
	px,
}: {
	time: string;
	title: string;
	/** One calendar colour, or two when calendars share the event. */
	colors: string[];
	px: Px;
}) {
	return (
		<div className="flex" style={{ gap: px(space.sm) }}>
			<div
				style={{
					width: px(size.eventBar),
					flexShrink: 0,
					alignSelf: "stretch",
					background: calendarFill(colors, "to bottom", size.barStripe, px),
					border: colors.some(isLight)
						? `${Math.max(1, px(stroke.thin))}px solid ${color.rule}`
						: undefined,
					boxSizing: "border-box",
				}}
			/>
			<div className="flex flex-col">
				<span
					className="font-inter font-bold leading-none"
					style={{ fontSize: px(fontSize.eventTime), color: color.text }}
				>
					{time}
				</span>
				<span
					className="font-inter leading-tight"
					style={{
						fontSize: px(fontSize.eventTitle),
						color: color.text,
						marginTop: px(space.hair),
						display: "-webkit-box",
						WebkitLineClamp: 3,
						WebkitBoxOrient: "vertical",
						overflow: "hidden",
					}}
				>
					{title}
				</span>
			</div>
		</div>
	);
}
