import { ink } from "../..";
import { Art, type } from "./art";
import { clock, nextEvent, people, timed, type Week } from "./week";

/** Big idea: distance is the hierarchy. One fact fills the wall. */
export function OneThing({ week }: { week: Week }) {
	const next = nextEvent(week);
	const isToday = next?.day === week.today;
	const ground = isToday ? ink.yellow : ink.white;
	const ahead = week.days
		.map((day, d) => ({
			day,
			d,
			events: timed(week, d).filter(
				(e) =>
					e !== next &&
					(d > week.today || (d === week.today && e.start >= week.now)),
			),
		}))
		.filter(({ d }) => d >= week.today);
	const columnWidth = Math.floor(1528 / Math.max(3, ahead.length));
	const title = next?.title ?? "Ingenting";
	const titleSize = Math.min(190, Math.floor(1528 / (title.length * 0.53)));
	return (
		<Art label="One thing">
			<rect width="1600" height="1200" fill={ground} />
			<text x="36" y="74" style={type(40, 700)}>
				{next ? (isToday ? "I dag" : week.days[next.day].label) : "Fri"}
			</text>
			<text x="1564" y="74" textAnchor="end" style={type(40, 500)}>
				{next?.who.map((p) => people[p].name).join(", ")}
			</text>
			<text
				x="800"
				y="628"
				textAnchor="middle"
				textLength="1540"
				lengthAdjust="spacingAndGlyphs"
				style={type(760, 900, 62)}
			>
				{next ? clock(next.start) : "—"}
			</text>
			<text x="30" y="816" style={type(titleSize, 800, 92)}>
				{title}
			</text>
			<rect y="880" width="1600" height="320" fill={ink.black} />
			{ahead.map(({ day, d, events }, i) => (
				<g
					key={day.label}
					transform={`translate(${36 + i * columnWidth} 0)`}
					fill={d === week.today ? ink.yellow : ink.white}
				>
					<text y="936" style={type(34, 750)}>
						{day.label} {day.date}
					</text>
					{events.length === 0 && (
						<text y="984" style={type(28, 500, 92)}>
							Ikke mere {d === week.today ? "i dag" : ""}
						</text>
					)}
					{events.slice(0, 5).map((e, n) => (
						<text key={e.title} y={984 + n * 40} style={type(28, 500, 92)}>
							<tspan style={{ fontWeight: 800 }}>{clock(e.start)}</tspan>
							<tspan x="92">{e.title}</tspan>
						</text>
					))}
				</g>
			))}
		</Art>
	);
}
