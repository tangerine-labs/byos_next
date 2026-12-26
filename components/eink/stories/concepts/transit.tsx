import { ink } from "../..";
import { Art, type } from "./art";
import {
	allDayOf,
	clock,
	type Person,
	people,
	timed,
	type Week,
	type WeekEvent,
} from "./week";

const order: Person[] = ["alma", "viggo", "nora", "home"];
const lane = (p: Person) => 404 + order.indexOf(p) * 226;
const track = 16;
const pitch = 24;

type Stop = { event: WeekEvent; x: number; hub: number };

/** Shared events meet on the participant lane nearest the middle. */
function hubOf(event: WeekEvent): number {
	const lanes = event.who.map(lane).sort((a, b) => a - b);
	return lanes[Math.floor((lanes.length - 1) / 2)];
}

const riders = (e: WeekEvent) => order.filter((p) => e.who.includes(p));
const seat = (stop: Stop, p: Person) => {
	const all = riders(stop.event);
	return stop.hub + (all.indexOf(p) - (all.length - 1) / 2) * pitch;
};

function layout(week: Week) {
	// Time is not to scale. Busy days get the room, as on a transit map.
	const dayPad = 0.9;
	const minDay = 5;
	const weight = (e: WeekEvent) => [1.2, 2.5, 2.7, 3.7][e.who.length - 1];
	const total = week.days.reduce(
		(sum, _, d) =>
			sum +
			Math.max(
				minDay,
				dayPad + timed(week, d).reduce((s, e) => s + weight(e), 0),
			),
		0,
	);
	// Leave room at the right edge for the last slanted label.
	const unit = 1410 / total;
	let cursor = 36;
	const stops: Stop[] = [];
	const days = week.days.map((_, d) => {
		const start = cursor;
		const events = timed(week, d);
		const used = dayPad + events.reduce((s, e) => s + weight(e), 0);
		cursor += (dayPad / 2) * unit;
		for (const event of events) {
			const w = weight(event) * unit;
			stops.push({ event, x: Math.round(cursor + w / 2), hub: hubOf(event) });
			cursor += w;
		}
		cursor = start + Math.max(minDay, used) * unit;
		return { start, end: d === 6 ? 1564 : cursor };
	});
	return { stops, days };
}

/**
 * How far from the stop a line turns. Lines from the same side nest: the one
 * ending nearest its own side turns last, so they never cross each other.
 */
function turn(stop: Stop, p: Person): number {
	const all = riders(stop.event);
	const above = all.filter((q) => lane(q) < stop.hub);
	const below = all.filter((q) => lane(q) > stop.hub).reverse();
	const rank = Math.max(above.indexOf(p), below.indexOf(p), 0);
	return 30 + rank * 26;
}

/** A rounded-corner path through every stop, resting on the lane between. */
function route(stops: Stop[], p: Person): string {
	let y = lane(p);
	let d = `M0 ${y}`;
	const go = (x: number, target: number) => {
		if (target === y) return;
		const r = Math.min(12, Math.abs(target - y) / 2);
		const s = Math.sign(target - y);
		d += `H${x - r}Q${x} ${y} ${x} ${y + s * r}V${target - s * r}Q${x} ${target} ${x + r} ${target}`;
		y = target;
	};
	const shares = (stop?: Stop) =>
		stop && stop.event.who.length > 1 && stop.event.who.includes(p);
	stops.forEach((stop, i) => {
		if (!shares(stop)) return;
		go(stop.x - turn(stop, p), seat(stop, p));
		d += `H${stop.x}`;
		if (!shares(stops[i + 1])) go(stop.x + turn(stop, p), lane(p));
	});
	return `${d}H1600`;
}

/** Big idea: a family is a network. Lines are people, interchanges are time together. */
export function Transit({ week }: { week: Week }) {
	const { stops, days } = layout(week);
	return (
		<Art label="Transit">
			<rect width="1600" height="1200" fill={ink.white} />
			<text x="36" y="80" style={type(60, 800, 105)}>
				Uge {week.number}
			</text>
			{order.map((p, i) => (
				<g key={p} transform={`translate(${860 + i * 184} 60)`}>
					<rect
						y="-22"
						width="52"
						height="28"
						rx="14"
						fill={people[p].color}
						stroke={ink.black}
						strokeWidth="3"
					/>
					<text x="64" y="2" style={type(28, 700)}>
						{people[p].name}
					</text>
				</g>
			))}
			{days.map(({ start, end }, d) => {
				const today = d === week.today;
				return (
					<g key={week.days[d].label}>
						<rect
							x={start + 3}
							y="116"
							width={end - start - 6}
							height="64"
							fill={today ? ink.black : ink.white}
						/>
						<rect
							x={start + 3}
							y="180"
							width={end - start - 6}
							height="4"
							fill={ink.black}
						/>
						<text
							x={start + 12}
							y="160"
							fill={today ? ink.white : ink.black}
							style={type(34, 750, 80)}
						>
							{week.days[d].label.slice(0, 3)} {week.days[d].date}
						</text>
						{allDayOf(week, d).map((e) => (
							<text
								key={e.title}
								x={start + 12}
								y="208"
								style={type(19, 600, 80)}
							>
								{e.title}
							</text>
						))}
						{d > 0 && (
							<line
								x1={start}
								x2={start}
								y1="222"
								y2="1164"
								stroke={ink.black}
								strokeWidth="2"
								strokeDasharray="2 10"
							/>
						)}
					</g>
				);
			})}
			{order.map((p) => {
				const d = route(stops, p);
				return (
					<g key={p} fill="none">
						<path d={d} stroke={ink.white} strokeWidth={track + 12} />
						<path d={d} stroke={ink.black} strokeWidth={track + 4} />
						<path d={d} stroke={people[p].color} strokeWidth={track} />
					</g>
				);
			})}
			{stops.map((stop) => {
				const all = riders(stop.event);
				const half = ((all.length - 1) / 2) * pitch;
				const past =
					stop.event.day < week.today ||
					(stop.event.day === week.today && stop.event.start < week.now);
				return (
					<g key={`${stop.event.day}${stop.event.title}`}>
						<rect
							x={stop.x - 13}
							y={stop.hub - half - 13}
							width="26"
							height={half * 2 + 26}
							rx="13"
							fill={past ? ink.black : ink.white}
							stroke={past ? ink.white : ink.black}
							strokeWidth="5"
						/>
						<text
							transform={`translate(${stop.x + 2} ${stop.hub - half - 24}) rotate(-52)`}
							stroke={ink.white}
							strokeWidth="7"
							strokeLinejoin="round"
							style={{ paintOrder: "stroke", ...type(20, 600, 82) }}
						>
							<tspan style={{ fontWeight: 850 }}>
								{clock(stop.event.start)}
							</tspan>{" "}
							{stop.event.title}
						</text>
					</g>
				);
			})}
		</Art>
	);
}
