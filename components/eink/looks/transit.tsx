import { ink } from "../tokens";
import { type } from "./art";
import {
	allDayOf,
	clock,
	isPast,
	nextEvent,
	peopleOf,
	shorten,
	timed,
	type Week,
	type WeekEvent,
	weekdays,
} from "./week";

const track = 16;
const pitch = 24;
const lanesTop = 600;
const lanesBottom = 980;
const flagRow = 56;
const flagsTop = 268;
const flagWidth = 250;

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
	const space = lanesBottom - lanesTop;
	const gap = n > 1 ? Math.min(240, space / (n - 1)) : 0;
	const top = lanesTop + (space - gap * (n - 1)) / 2;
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
		[1.1, 2.6, 2.8, 3.8][Math.min(4, Math.max(1, e.who.length)) - 1];
	const used = weekdays(week).map((_, d) =>
		Math.max(
			minDay,
			dayPad + timed(week, d).reduce((sum, e) => sum + weight(e), 0),
		),
	);
	// Leave room at the right edge for the last label.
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
	// Very busy weeks draw smaller stops and tighter turns.
	return { stops, days, tight: Math.min(1, unit / 25) };
}

/**
 * How far from the stop a line turns. Lines from the same side nest: the one
 * ending nearest its own side turns last, so they never cross each other.
 */
function turn(stop: Stop, p: string, lanes: Lanes, tight: number): number {
	const lane = (id: string) => lanes.get(id) ?? 0;
	const all = stop.riders;
	const above = all.filter((q) => lane(q) < stop.hub);
	const below = all.filter((q) => lane(q) > stop.hub).reverse();
	const rank = Math.max(above.indexOf(p), below.indexOf(p), 0);
	return (30 + rank * 26) * tight;
}

/** A rounded-corner path through every stop, resting on the lane between. */
function route(stops: Stop[], p: string, lanes: Lanes, tight: number): string {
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
		go(stop.x - turn(stop, p, lanes, tight), seat(stop, p));
		d += `H${stop.x}`;
		if (!shares(stops[i + 1])) go(stop.x + turn(stop, p, lanes, tight), home);
	});
	return `${d}H1600`;
}

type Flag = { stop: Stop; title: string; row: number };
type FlagLayout = { flags: Flag[]; size: number };

/**
 * Upright labels on poles, for shared events and the next one only. A label
 * hangs above every later pole it reaches over, so no pole crosses any text.
 */
function flags(week: Week, stops: Stop[], space: number): FlagLayout {
	const next = nextEvent(week);
	let wanted = stops.filter((s) => s.riders.length > 1 || s.event === next);
	const arrange = (size: number): Flag[] => {
		const glyph = 24 * 0.46 * size;
		const out: Flag[] = [];
		for (const stop of [...wanted].reverse()) {
			const room = Math.min(flagWidth * size, 1590 - stop.x);
			const title = shorten(stop.event.title, room - 12, 24 * size, 0.46);
			const reach = stop.x + 28 + Math.max(5, [...title].length) * glyph;
			const under = out.filter((f) => f.stop.x < reach).map((f) => f.row);
			out.push({ stop, title, row: Math.max(-1, ...under) + 1 });
		}
		return out;
	};
	const fits = (out: Flag[], size: number) =>
		out.every((f) => (f.row + 1) * flagRow * size <= space);
	// Quiet weeks get larger labels.
	for (const size of [1.5, 1.25]) {
		const out = arrange(size);
		if (fits(out, size)) return { flags: out, size };
	}
	for (;;) {
		const out = arrange(1);
		if (fits(out, 1)) return { flags: out, size: 1 };
		// Too many to name: let go of the oldest past event, else the furthest.
		const drop =
			wanted.find((s) => isPast(week, s.event)) ??
			wanted.findLast((s) => s.event !== next);
		wanted = wanted.filter((s) => s !== drop);
	}
}

/** The platform sign: the next event, readable from across the room. */
function NextStop({ week }: { week: Week }) {
	const next = nextEvent(week);
	const day =
		next &&
		(next.day === week.today
			? "I dag"
			: next.day === week.today + 1
				? "I morgen"
				: `${week.days[next.day].label} ${week.days[next.day].date}`);
	const who = next
		? peopleOf(week, next)
				.map((p) => p.name)
				.join(" + ")
		: "";
	return (
		<g fill={ink.white}>
			<rect y="1032" width="1600" height="168" fill={ink.black} />
			<text x="36" y="1078" style={type(28, 700)}>
				Næste stop
				<tspan dx="16" style={{ fontWeight: 500 }}>
					{next ? shorten(`${day} · ${who}`, 1300, 28, 0.54) : ""}
				</tspan>
			</text>
			{next ? (
				<>
					<text x="34" y="1164" fill={ink.yellow} style={type(88, 850, 88)}>
						{clock(next.start)}
					</text>
					<text x="310" y="1164" style={type(72, 700, 88)}>
						{shorten(next.title, 1254, 72, 0.5)}
					</text>
				</>
			) : (
				<text x="34" y="1160" style={type(72, 700, 88)}>
					Ingen planer
				</text>
			)}
		</g>
	);
}

/** Big idea: a family is a network. Lines are people, interchanges are time together. */
export function Transit({ week }: { week: Week }) {
	const lanes = lanesFor(week);
	const { stops, days, tight } = layout(week, lanes);
	const flagBase = Math.min(...lanes.values(), lanesTop + 190) - 48;
	const { flags: shown, size } = flags(week, stops, flagBase - flagsTop);
	const next = nextEvent(week);
	const keyWidth = Math.min(230, 1100 / Math.max(1, week.people.length));
	return (
		<>
			<rect width="1600" height="1200" fill={ink.white} />
			<text x="36" y="106" style={type(60, 800, 105)}>
				{week.label || week.month}
			</text>
			{week.people.map((p, i) => (
				<g
					key={p.id}
					transform={`translate(${1564 - (week.people.length - i) * keyWidth} 92)`}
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
							y="132"
							width={end - start - 6}
							height="64"
							fill={today ? ink.black : ink.white}
						/>
						<rect
							x={start + 3}
							y="196"
							width={end - start - 6}
							height="4"
							fill={ink.black}
						/>
						<text
							x={start + 12}
							y="176"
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
									y={224 + i * 22}
									style={type(19, 600, 80)}
								>
									{shorten(e.title, end - start - 18, 19, 0.45)}
								</text>
							))}
						{d > 0 && (
							<line
								x1={start}
								x2={start}
								y1="260"
								y2="1016"
								stroke={ink.black}
								strokeWidth="2"
								strokeDasharray="2 10"
							/>
						)}
					</g>
				);
			})}
			{week.people.map((p) => {
				const d = route(stops, p.id, lanes, tight);
				return (
					<g key={p.id} fill="none">
						<path d={d} stroke={ink.white} strokeWidth={track + 12} />
						<path d={d} stroke={ink.black} strokeWidth={track + 4} />
						<path d={d} stroke={p.color} strokeWidth={track} />
					</g>
				);
			})}
			{stops.length === 0 && (
				<text x="800" y="640" textAnchor="middle" style={type(60, 700)}>
					Ingen planer i denne uge
				</text>
			)}
			{shown.map(({ stop, title, row }) => {
				const y = flagBase - row * flagRow * size;
				const top = stop.hub - ((stop.riders.length - 1) / 2) * pitch;
				return (
					<g key={`${stop.x}${title}`}>
						<path
							d={`M${stop.x} ${y - 42 * size}V${top}`}
							stroke={ink.white}
							strokeWidth="9"
						/>
						<path
							d={`M${stop.x} ${y - 42 * size}V${top}`}
							stroke={ink.black}
							strokeWidth="3"
						/>
						<g
							transform={`translate(${stop.x + 10} ${y})`}
							stroke={ink.white}
							strokeWidth="6"
							strokeLinejoin="round"
							style={{ paintOrder: "stroke" }}
						>
							<text y={-25 * size} style={type(22 * size, 850, 88)}>
								{clock(stop.event.start)}
							</text>
							<text style={type(24 * size, 650, 82)}>{title}</text>
						</g>
					</g>
				);
			})}
			{stops.map((stop) => {
				const isNext = stop.event === next;
				const half = ((stop.riders.length - 1) / 2) * pitch;
				const r = (isNext ? 18 : stop.riders.length > 1 ? 13 : 10) * tight;
				const past = isPast(week, stop.event);
				return (
					<rect
						key={`${stop.x}${stop.event.title}`}
						x={stop.x - r}
						y={stop.hub - half - r}
						width={r * 2}
						height={(half + r) * 2}
						rx={r}
						fill={past ? ink.black : ink.white}
						stroke={past ? ink.white : ink.black}
						strokeWidth={isNext ? 7 : 4}
					/>
				);
			})}
			<NextStop week={week} />
		</>
	);
}
