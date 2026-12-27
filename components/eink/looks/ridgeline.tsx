import { ink } from "../tokens";
import { serif, type } from "./art";
import {
	clock,
	isPast,
	shorten,
	timed,
	type Week,
	type WeekEvent,
	weekdays,
} from "./week";

const from = 6;
const to = 23;
const x = (hour: number) => ((hour - from) / (to - from)) * 1600;
const tallest = 1.35;
const labelRow = 56;
const maxLabelWidth = 250;

/** Busyness at an hour: every event is a hill as wide as it is long. */
function busyness(events: WeekEvent[], day: number, hour: number): number {
	const hills = events.reduce((sum, e) => {
		const middle = (e.start + e.end) / 2;
		const spread = 0.32 + Math.min(4, e.end - e.start) * 0.3;
		return (
			sum +
			(0.6 + 0.16 * e.who.length) *
				Math.exp(-((hour - middle) ** 2) / (2 * spread ** 2))
		);
	}, 0);
	// Fixed small bumps, so a free day is a meadow and not a ruler line.
	const meadow = 0.05 * (1 + Math.sin(hour * 2.1 + day * 1.7));
	// Level off gently towards the tallest peak, or packed hours become plateaus.
	const height = hills + meadow;
	const knee = 0.8;
	const room = tallest - knee;
	return height < knee
		? height
		: knee + room * (1 - Math.exp(-(height - knee) / (room * 1.6)));
}

type Label = { event: WeekEvent; title: string; x: number; row: number };

/** Stack labels that would collide sideways; leave out what finds no row. */
function labels(events: WeekEvent[], rows: number): Label[] {
	const ends = new Array<number>(rows).fill(0);
	const out: Label[] = [];
	for (const event of events) {
		const title = shorten(event.title, maxLabelWidth, 27, 0.51);
		const half = Math.max(34, (title.length * 27 * 0.51) / 2) + 9;
		const middle = Math.max(
			half + 4,
			Math.min(1596 - half, x((event.start + event.end) / 2)),
		);
		const row = ends.findIndex((end) => end <= middle - half);
		if (row === -1) continue;
		ends[row] = middle + half;
		out.push({ event, title, x: middle, row });
	}
	return out;
}

function layout(week: Week) {
	const ahead = 6 - week.today;
	const gap = Math.min(190, Math.floor(600 / Math.max(1, ahead)));
	const todayBase = 1140 - ahead * gap;
	const events = weekdays(week).map((_, d) => timed(week, d));
	const past = week.today;
	const rise = Math.min(104, gap * 0.52);
	const todayRise = Math.min(104, rise + 30);
	// Today's labels need clear ground between its peaks and yesterday, and
	// the days before need room below the month.
	const highest = 232;
	const clear = todayBase - todayRise * tallest - 24;
	const lastPastMin = highest + Math.max(0, past - 1) * 30;
	const rows = Math.floor((clear - lastPastMin) / labelRow);
	const todayLabels = labels(
		events[week.today],
		Math.max(1, Math.min(3, rows)),
	);
	const rowsUsed = Math.max(0, ...todayLabels.map((l) => l.row)) + 1;
	const lastPast = clear - rowsUsed * labelRow;
	const pastGap =
		past > 1 ? Math.min(84, (lastPast - highest) / (past - 1)) : 0;
	const pastRise = Math.max(
		20,
		Math.min(104, (lastPast - (past - 1) * pastGap - 197) / tallest),
	);
	return weekdays(week).map((day, d) => {
		const base = Math.round(
			d < week.today
				? lastPast - (week.today - 1 - d) * pastGap
				: todayBase + (d - week.today) * gap,
		);
		const scale =
			d < week.today ? pastRise : d === week.today ? todayRise : rise;
		const placed =
			d === week.today
				? todayLabels
				: d > week.today && gap >= 150
					? labels(events[d], 1)
					: [];
		return {
			...day,
			d,
			base,
			events: events[d],
			labels: placed,
			stacked: d === week.today && rowsUsed > 1,
			peak: base - scale * tallest,
			at: (hour: number) =>
				Math.round((base - busyness(events[d], d, hour) * scale) * 10) / 10,
		};
	});
}

type Ridge = ReturnType<typeof layout>[number];

function daySummary({ events, labels: shown }: Ridge): string {
	if (events.length === 0) return "fri";
	if (shown.length === 0)
		return `${events.length} ting, fra ${clock(events[0].start)}`;
	const hidden = events.length - shown.length;
	return hidden > 0 ? `+${hidden} mere` : "";
}

/** Big idea: a week is terrain. You see the climb before you read a word. */
export function Ridgeline({ week }: { week: Week }) {
	const ridges = layout(week);
	const summit = ridges
		.map(({ d, label, events }) => ({
			d,
			label: d === week.today ? "i dag" : label.toLowerCase(),
			left: events.filter((e) => !isPast(week, e)).length,
		}))
		.sort((a, b) => b.left - a.left || a.d - b.d)[0];
	const fill = (d: number) =>
		d < week.today ? ink.black : d === week.today ? ink.yellow : ink.white;

	return (
		<>
			<rect width="1600" height="1200" fill={ink.white} />
			<text
				x="36"
				y="150"
				style={{
					fontFamily: serif,
					fontSize: 116,
					fontWeight: 550,
					letterSpacing: -3,
				}}
			>
				{week.month}
			</text>
			<text x="1564" y="96" textAnchor="end" style={type(30, 700)}>
				{week.label}
			</text>
			<text x="1564" y="134" textAnchor="end" style={type(26, 500)}>
				{summit.left > 0
					? `Næste top: ${summit.label}, ${summit.left} ting`
					: "Fladt land resten af ugen"}
			</text>
			{ridges.map((ridge) => {
				const past = ridge.d < week.today;
				const points = Array.from({ length: 401 }, (_, i) => {
					const hour = from + (i / 400) * (to - from);
					return `${i * 4},${ridge.at(hour)}`;
				}).join(" ");
				return (
					<polygon
						key={ridge.date}
						points={`-10,1210 -10,${ridge.at(from)} ${points} 1610,${ridge.at(to)} 1610,1210`}
						fill={fill(ridge.d)}
						stroke={past ? ink.white : ink.black}
						strokeWidth={past ? 3 : 5}
						strokeLinejoin="round"
					/>
				);
			})}
			{ridges.map((ridge) => {
				// Labels sit on the ridge behind: yesterday, today or the sky.
				const ground = ridge.d === 0 ? ink.white : fill(ridge.d - 1);
				const text = ground === ink.black ? ink.white : ink.black;
				const placed = ridge.labels.map((label) => {
					const middle = (label.event.start + label.event.end) / 2;
					const top = ridge.at(Math.max(from, Math.min(to, middle)));
					return {
						...label,
						key: `${label.event.start}${label.event.title}`,
						top,
						y: ridge.stacked
							? ridge.peak - 16 - label.row * labelRow
							: top - 14,
					};
				});
				return (
					<g key={ridge.date}>
						{ridge.stacked &&
							placed.map((label) => (
								<line
									key={label.key}
									x1={label.x}
									x2={label.x}
									y1={label.y + 6}
									y2={label.top - 4}
									stroke={text}
									strokeWidth="2"
								/>
							))}
						{placed.map((label) => (
							<g
								key={label.key}
								transform={`translate(${label.x} ${label.y})`}
								textAnchor="middle"
								fill={text}
								stroke={ground}
								strokeWidth="8"
								strokeLinejoin="round"
								style={{ paintOrder: "stroke" }}
							>
								<text y="-26" style={type(20, 800, 90)}>
									{clock(label.event.start)}
								</text>
								<text style={type(27, 650, 90)}>{label.title}</text>
							</g>
						))}
					</g>
				);
			})}
			{ridges.map((ridge) => {
				const past = ridge.d < week.today;
				return (
					<text
						key={ridge.date}
						x="36"
						y={ridge.base + (past ? 24 : 30)}
						fill={past ? ink.white : ink.black}
						stroke={fill(ridge.d)}
						strokeWidth="8"
						strokeLinejoin="round"
						style={{
							paintOrder: "stroke",
							...type(past ? 20 : 30, past ? 600 : 800),
						}}
					>
						{ridge.label} {ridge.date}
						{!past && (
							<tspan dx="14" style={type(24, 500)}>
								{daySummary(ridge)}
							</tspan>
						)}
					</text>
				);
			})}
			<g style={type(18, 700)} textAnchor="middle">
				{[12, 14, 16, 18, 20, 22].map((hour) => (
					<text key={hour} x={x(hour)} y="1190">
						{hour}
					</text>
				))}
			</g>
		</>
	);
}
