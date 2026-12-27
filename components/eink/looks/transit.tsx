import { ink } from "../tokens";
import { type } from "./art";
import {
	allDayOf,
	clock,
	isPast,
	peopleOf,
	shorten,
	timed,
	type Week,
	type WeekEvent,
	weekdays,
} from "./week";

const track = 16;
const pitch = 24;
const slant = 52;

type Stop = {
	event: WeekEvent;
	x: number;
	/** The lane everyone meets on. */
	hub: number;
	/** Person ids from the top lane down. */
	riders: string[];
};

type Lanes = Map<string, number>;

/** Spread the lanes over the space there is, however many people. */
function lanesFor(week: Week): Lanes {
	const n = week.people.length;
	const gap = n > 1 ? Math.min(300, 678 / (n - 1)) : 0;
	const top = 404 + (678 - gap * (n - 1)) / 2;
	return new Map(week.people.map((p, i) => [p.id, Math.round(top + i * gap)]));
}

const seat = (stop: Stop, id: string) =>
	stop.hub + (stop.riders.indexOf(id) - (stop.riders.length - 1) / 2) * pitch;

function layout(week: Week, lanes: Lanes) {
	const y = (id: string) => lanes.get(id) ?? 0;
	// Time is not to scale. Busy days get the room, as on a transit map.
	const dayPad = 0.9;
	const minDay = 5;
	const weight = (e: WeekEvent) =>
		[1.2, 2.5, 2.7, 3.7][Math.min(4, Math.max(1, e.who.length)) - 1];
	const used = weekdays(week).map((_, d) =>
		Math.max(
			minDay,
			dayPad + timed(week, d).reduce((sum, e) => sum + weight(e), 0),
		),
	);
	// Leave room at the right edge for the last slanted label.
	const unit = 1410 / used.reduce((a, b) => a + b, 0);
	let dayStart = 36;
	const stops: Stop[] = [];
	const days = used.map((units, d) => {
		const start = dayStart;
		let cursor = start + (dayPad / 2) * unit;
		for (const event of timed(week, d)) {
			const riders = peopleOf(week, event).map((p) => p.id);
			const w = weight(event) * unit;
			// Meet on the participant lane nearest the middle.
			const hub = y(riders[Math.floor((riders.length - 1) / 2)]);
			stops.push({ event, x: Math.round(cursor + w / 2), hub, riders });
			cursor += w;
		}
		dayStart = start + units * unit;
		return { start, end: d === 6 ? 1564 : dayStart };
	});
	return { stops, days };
}

/**
 * How far from the stop a line turns. Lines from the same side nest: the one
 * ending nearest its own side turns last, so they never cross each other.
 */
function turn(stop: Stop, p: string, lanes: Lanes): number {
	const lane = (id: string) => lanes.get(id) ?? 0;
	const all = stop.riders;
	const above = all.filter((q) => lane(q) < stop.hub);
	const below = all.filter((q) => lane(q) > stop.hub).reverse();
	const rank = Math.max(above.indexOf(p), below.indexOf(p), 0);
	return 30 + rank * 26;
}

/** A rounded-corner path through every stop, resting on the lane between. */
function route(stops: Stop[], p: string, lanes: Lanes): string {
	const home = lanes.get(p) ?? 0;
	let y = home;
	let d = `M0 ${y}`;
	const go = (x: number, target: number) => {
		if (target === y) return;
		const r = Math.min(12, Math.abs(target - y) / 2);
		const s = Math.sign(target - y);
		d += `H${x - r}Q${x} ${y} ${x} ${y + s * r}V${target - s * r}Q${x} ${target} ${x + r} ${target}`;
		y = target;
	};
	const shares = (stop?: Stop) =>
		stop && stop.riders.length > 1 && stop.riders.includes(p);
	stops.forEach((stop, i) => {
		if (!shares(stop)) return;
		go(stop.x - turn(stop, p, lanes), seat(stop, p));
		d += `H${stop.x}`;
		if (!shares(stops[i + 1])) go(stop.x + turn(stop, p, lanes), home);
	});
	return `${d}H1600`;
}

/** Big idea: a family is a network. Lines are people, interchanges are time together. */
export function Transit({ week }: { week: Week }) {
	const lanes = lanesFor(week);
	const { stops, days } = layout(week, lanes);
	const gap = week.people.length > 1 ? 678 / (week.people.length - 1) : 300;
	const labelLength = Math.min(
		215,
		(Math.min(300, gap) - 46) / Math.sin((slant * Math.PI) / 180),
	);
	const keyWidth = Math.min(230, 1100 / Math.max(1, week.people.length));
	return (
		<>
			<rect width="1600" height="1200" fill={ink.white} />
			<text x="36" y="80" style={type(60, 800, 105)}>
				{week.label || week.month}
			</text>
			{week.people.map((p, i) => (
				<g
					key={p.id}
					transform={`translate(${1564 - (week.people.length - i) * keyWidth} 60)`}
				>
					<rect
						y="-22"
						width="52"
						height="28"
						rx="14"
						fill={p.color}
						stroke={ink.black}
						strokeWidth="3"
					/>
					<text x="64" y="2" style={type(28, 700)}>
						{shorten(p.name, keyWidth - 76, 28, 0.55)}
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
						{allDayOf(week, d)
							.slice(0, 2)
							.map((e, i) => (
								<text
									key={e.title}
									x={start + 12}
									y={208 + i * 22}
									style={type(19, 600, 80)}
								>
									{shorten(e.title, end - start - 18, 19, 0.45)}
								</text>
							))}
						{d > 0 && (
							<line
								x1={start}
								x2={start}
								y1="244"
								y2="1164"
								stroke={ink.black}
								strokeWidth="2"
								strokeDasharray="2 10"
							/>
						)}
					</g>
				);
			})}
			{week.people.map((p) => {
				const d = route(stops, p.id, lanes);
				return (
					<g key={p.id} fill="none">
						<path d={d} stroke={ink.white} strokeWidth={track + 12} />
						<path d={d} stroke={ink.black} strokeWidth={track + 4} />
						<path d={d} stroke={p.color} strokeWidth={track} />
					</g>
				);
			})}
			{stops.length === 0 && (
				<text x="800" y="700" textAnchor="middle" style={type(60, 700)}>
					Ingen planer i denne uge
				</text>
			)}
			{stops.map((stop) => {
				const half = ((stop.riders.length - 1) / 2) * pitch;
				const past = isPast(week, stop.event);
				return (
					<g key={`${stop.x}${stop.event.title}`}>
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
							transform={`translate(${stop.x + 2} ${stop.hub - half - 24}) rotate(-${slant})`}
							stroke={ink.white}
							strokeWidth="7"
							strokeLinejoin="round"
							style={{ paintOrder: "stroke", ...type(20, 600, 82) }}
						>
							<tspan style={{ fontWeight: 850 }}>
								{clock(stop.event.start)}
							</tspan>{" "}
							{shorten(stop.event.title, labelLength - 52, 20, 0.45)}
						</text>
					</g>
				);
			})}
		</>
	);
}
