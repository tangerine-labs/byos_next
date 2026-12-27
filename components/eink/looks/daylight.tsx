import { ink } from "../tokens";
import { Grain, serif, type } from "./art";
import {
	allDayOf,
	clock,
	peopleOf,
	shorten,
	timed,
	type Week,
	type WeekEvent,
	weekdays,
	wrap,
} from "./week";

const top = 256;
const bottom = 1176;
const from = 6.5;
const to = 22.5;
const left = 36;
const column = 218;
const textWidth = column - 14;
const rowHeight = 48;
const extraLine = 24;
const step = 14;
const dusk = step * 3;
/** Sunday's light also holds the sunrise and sunset labels. */
const sunLabel = 30;

type Zone = { from: number; to: number; events: WeekEvent[] };
type Placed = { at: number; time: string; who: string; title: string[] };

/** Split a day at the sun: before sunrise, in daylight, after sunset. */
const split = (week: Week, day: number) => {
	const all = timed(week, day);
	return [
		all.filter((e) => e.start < week.sunrise),
		all.filter((e) => e.start >= week.sunrise && e.start < week.sunset),
		all.filter((e) => e.start >= week.sunset),
	];
};

/**
 * Where the sun rises and sets on the page. Time is to scale until a part of
 * the day needs more room for its events; then the horizon moves, so an event
 * is never on the wrong side of it.
 */
function horizon(week: Week) {
	const y = (hour: number) =>
		Math.round(top + ((hour - from) / (to - from)) * (bottom - top));
	const parts = weekdays(week).map((_, d) => split(week, d));
	const need = [0, 1, 2].map(
		(i) => Math.max(...parts.map((p) => p[i].length)) * rowHeight,
	);
	const before = need[0] && need[0] + dusk;
	const after = need[2] && need[2] + dusk;
	const light = need[1] + 2 * sunLabel;
	// Too much for the page: everyone gives up the same share.
	const squeeze = Math.min(1, (bottom - top) / (before + light + after));
	const rise = Math.max(top + step, y(week.sunrise), top + before * squeeze);
	const set = Math.min(bottom + 24, y(week.sunset), bottom - after * squeeze);
	const missing = Math.max(0, light * squeeze - (set - rise));
	// Daylight takes what it lacks from the night with room to spare.
	const spare = Math.max(0, rise - top - Math.max(step, before * squeeze));
	const up = Math.min(missing, spare);
	return {
		rise: Math.round(rise - up),
		set: Math.round(set + (missing - up)),
	};
}

/** Place events at their time, moving only those that would overlap. */
function place(week: Week, zone: Zone, y: (hour: number) => number): Placed[] {
	const room = zone.to - zone.from;
	const capacity = Math.max(1, Math.floor(room / rowHeight));
	const fits = zone.events.length <= capacity;
	const shown = fits ? zone.events : zone.events.slice(0, capacity - 1);
	const items = shown.map((e) => ({
		start: y(e.start),
		time: clock(e.start),
		who: names(week, e),
		full: e.title,
		title: wrap(e.title, textWidth, 24, 0.49),
	}));
	if (!fits)
		items.push({
			start: zone.to,
			time: "",
			who: "",
			full: "",
			title: [`+${zone.events.length - shown.length} mere`],
		});
	const height = (lines: string[]) =>
		rowHeight + (lines.length - 1) * extraLine;
	const total = () => items.reduce((sum, i) => sum + height(i.title), 0);
	// Second lines are a luxury; the last ones go first.
	for (const item of [...items].reverse())
		if (total() > room && item.title.length > 1)
			item.title = [shorten(item.full, textWidth, 24, 0.49)];
	let free = zone.from;
	const placed = items.map(({ start, time, who, title }) => {
		const at = Math.max(free, start);
		free = at + height(title);
		return { at, time, who, title };
	});
	let limit = zone.to;
	for (const item of [...placed].reverse()) {
		item.at = Math.min(item.at, limit - height(item.title));
		limit = item.at;
	}
	return placed;
}

/** At most two lines; the rest is counted. */
function allDayLines(events: WeekEvent[]): string[] {
	const lines = events.map((e) => shorten(e.title, textWidth, 19, 0.47));
	return lines.length <= 2 ? lines : [lines[0], `+${lines.length - 1} mere`];
}

function names(week: Week, event: WeekEvent): string {
	const who = peopleOf(week, event);
	return who.length > 2 && who.length === week.people.length
		? "Alle"
		: who.map((p) => p.name).join(" + ");
}

/** Big idea: the calendar is a window. Real daylight is the grid. */
export function Daylight({ week }: { week: Week }) {
	const { rise, set } = horizon(week);
	const scale = (hours: [number, number], pixels: [number, number]) => {
		const length = Math.max(0.1, hours[1] - hours[0]);
		return (hour: number) =>
			Math.round(
				pixels[0] + ((hour - hours[0]) / length) * (pixels[1] - pixels[0]),
			);
	};
	return (
		<>
			<defs>
				{[ink.white, ink.yellow].map((color) =>
					[4, 8, 12].map((level) => (
						<Grain
							key={color + level}
							id={`dusk-${color.slice(1)}-${level}`}
							color={color}
							level={level}
						/>
					)),
				)}
			</defs>
			<rect width="1600" height="1200" fill={ink.black} />
			{weekdays(week).map((day, d) => {
				const today = d === week.today;
				const light = today ? ink.yellow : ink.white;
				const x = d === 0 ? 0 : left + d * column;
				const width = d === 0 ? left + column : d === 6 ? 1600 - x : column;
				return (
					<g key={day.label}>
						<rect
							x={x}
							y={rise}
							width={width}
							height={set - rise}
							fill={light}
						/>
						{[12, 8, 4].map((level, i) => (
							<g key={level} fill={`url(#dusk-${light.slice(1)}-${level})`}>
								<rect
									x={x}
									y={rise - (i + 1) * step}
									width={width}
									height={step}
								/>
								<rect x={x} y={set + i * step} width={width} height={step} />
							</g>
						))}
						<g
							fill={today ? ink.yellow : ink.white}
							transform={`translate(${left + d * column + 10} 0)`}
						>
							<text
								y="126"
								style={{ fontFamily: serif, fontSize: 92, fontWeight: 500 }}
							>
								{day.date}
							</text>
							<text y="160" style={type(24, 700)}>
								{day.label}
							</text>
							{allDayLines(allDayOf(week, d)).map((line, i) => (
								<text key={line} y={186 + i * 22} style={type(19, 500, 88)}>
									{line}
								</text>
							))}
						</g>
					</g>
				);
			})}
			{weekdays(week).map((day, d) => {
				const [night, light, evening] = split(week, d);
				const inset = d === 6 ? sunLabel : 0;
				const zones = [
					{
						lit: false,
						items: place(
							week,
							{ from: top, to: rise - dusk, events: night },
							scale([from, week.sunrise], [top, rise]),
						),
					},
					{
						lit: true,
						items: place(
							week,
							{
								from: rise + 4 + inset,
								to: Math.min(set, bottom) - 4 - inset,
								events: light,
							},
							scale([week.sunrise, week.sunset], [rise, set]),
						),
					},
					{
						lit: false,
						items: place(
							week,
							{ from: set + dusk, to: bottom + 8, events: evening },
							scale([week.sunset, to], [set, bottom]),
						),
					},
				];
				return zones.map(({ lit, items }, zone) =>
					items.map(({ at, time, who, title }, i) => (
						<g
							key={`${day.label}${zone}-${i}`}
							transform={`translate(${left + d * column + 10} ${at})`}
							fill={lit ? ink.black : ink.white}
						>
							<text y="18" style={type(18, 800, 88)}>
								{time}
								<tspan dx="8" style={{ fontWeight: 500 }}>
									{shorten(who, textWidth - 56, 18, 0.48)}
								</tspan>
							</text>
							{title.map((line, n) => (
								<text
									key={line}
									y={40 + n * extraLine}
									style={type(24, 650, 88)}
								>
									{line}
								</text>
							))}
						</g>
					)),
				);
			})}
			<g
				fill={ink.black}
				stroke={week.today === 6 ? ink.yellow : ink.white}
				strokeWidth="8"
				style={{ paintOrder: "stroke", ...type(17, 700, 88) }}
				textAnchor="end"
			>
				<text x="1590" y={rise + 24}>{`Sol op ${clock(week.sunrise)}`}</text>
				<text
					x="1590"
					y={Math.min(set, 1190) - 12}
				>{`Sol ned ${clock(week.sunset)}`}</text>
			</g>
		</>
	);
}
