import { calendarFill } from "./stripes";
import { color, fontSize, type Px, size, space } from "./tokens";

/** One event in a day column. Only the bar is coloured; text stays black. */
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
