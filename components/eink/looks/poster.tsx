import type { ReactNode } from "react";
import { ink } from "../tokens";
import { Grain, safeTop, serif, type } from "./art";
import {
	allDayOf,
	clock,
	isPast,
	nothingLeft,
	peopleOf,
	shorten,
	timed,
	type Week,
	type WeekEvent,
	weekdays,
} from "./week";

const cell = 208;
const left = 72;
const top = safeTop + 40;
const parts = [
	{ name: "Morgen", until: 11 },
	{ name: "Middag", until: 15 },
	{ name: "Eftermiddag", until: 18 },
	{ name: "Aften", until: 24 },
];
const partOf = (e: WeekEvent) => parts.findIndex((p) => e.start < p.until);

/** One shape per part of the day; one nested layer per person. */
function Shape({
	part,
	colors,
	flip,
}: {
	part: number;
	colors: readonly string[];
	flip: boolean;
}): ReactNode {
	return colors.map((color, i) => {
		const k = 1 - i / colors.length;
		const props = { fill: color, key: color };
		// Drawn in a 100×100 box.
		if (part === 0)
			return flip ? (
				<path
					{...props}
					key={color}
					d={`M100 100V${100 - 100 * k}A${100 * k} ${100 * k} 0 0 0 ${100 - 100 * k} 100Z`}
				/>
			) : (
				<path
					{...props}
					key={color}
					d={`M0 100V${100 - 100 * k}A${100 * k} ${100 * k} 0 0 1 ${100 * k} 100Z`}
				/>
			);
		if (part === 1)
			return <circle {...props} key={color} cx="50" cy="50" r={50 * k} />;
		if (part === 2)
			return flip ? (
				<path {...props} key={color} d={`M0 0H${100 * k}L0 ${100 * k}Z`} />
			) : (
				<path
					{...props}
					key={color}
					d={`M100 100V${100 - 100 * k}L${100 - 100 * k} 100Z`}
				/>
			);
		return (
			<path
				{...props}
				key={color}
				d={`M${50 - 50 * k} 0A${50 * k} ${50 * k} 0 0 0 ${50 + 50 * k} 0Z`}
			/>
		);
	});
}

function Tile({
	week,
	events,
	part,
	seed,
}: {
	week: Week;
	events: WeekEvent[];
	part: number;
	seed: number;
}) {
	const n = events.length;
	const grid = n === 1 ? 1 : n <= 4 ? 2 : 3;
	const size = cell / grid;
	return events.slice(0, 9).map((e, i) => {
		// Two events sit on the diagonal, which keeps the rhythm uneven.
		const slot = n === 2 ? [0, 3][i] : i;
		return (
			<g
				key={`${e.start}${e.title}`}
				transform={`translate(${(slot % grid) * size} ${Math.floor(slot / grid) * size}) scale(${size / 100})`}
			>
				<Shape
					part={part}
					colors={peopleOf(week, e).map((p) => p.color)}
					flip={(seed + i) % 2 === 1}
				/>
			</g>
		);
	});
}

/** Up to five lines, the last one counting what did not fit. */
function agenda(week: Week, day: number) {
	const lines = timed(week, day)
		.filter((e) => day > week.today || !isPast(week, e))
		.map((e) => ({ time: clock(e.start), title: shorten(e.title, 320, 23) }));
	if (lines.length === 0) return [{ time: "", title: nothingLeft(week, day) }];
	if (lines.length <= 5) return lines;
	return [
		...lines.slice(0, 4),
		{ time: "", title: `+${lines.length - 4} mere` },
	];
}

/** Big idea: it hangs in a frame, so let the week make the art. */
export function Poster({ week }: { week: Week }) {
	const shown = week.events.filter((e) => e.day < 7);
	// A trip over several days is one event.
	const count =
		shown.filter((e) => !e.allDay).length +
		new Set(shown.filter((e) => e.allDay).map((e) => e.title)).size;
	const keyWidth = Math.min(210, 600 / Math.max(1, week.people.length));
	const list = [week.today, week.today + 1].filter((d) => d < week.days.length);
	return (
		<>
			<defs>
				<Grain id="today-ground" color={ink.black} level={2} dot={4} />
			</defs>
			<rect width="1600" height="1200" fill={ink.white} />
			{weekdays(week).map((day, d) => {
				const events = timed(week, d);
				return (
					<g key={day.label} transform={`translate(${left + d * cell} ${top})`}>
						{d === week.today && (
							<>
								<rect
									width={cell}
									height={cell * 4}
									fill="url(#today-ground)"
								/>
								<rect
									y={cell * 4}
									width={cell - 12}
									height="48"
									fill={ink.black}
								/>
							</>
						)}
						{parts.map((part, row) => {
							const here = events.filter((e) => partOf(e) === row);
							return (
								<g key={part.name} transform={`translate(0 ${row * cell})`}>
									<Tile week={week} events={here} part={row} seed={d + row} />
								</g>
							);
						})}
						<text
							x={d === week.today ? 12 : 0}
							y={cell * 4 + 33}
							fill={d === week.today ? ink.white : ink.black}
							style={type(24, d === week.today ? 850 : 550)}
						>
							{day.label} {day.date}
						</text>
					</g>
				);
			})}
			<g transform={`translate(${left} 1016)`}>
				<text
					y="58"
					style={{
						fontFamily: serif,
						fontSize: 92,
						fontWeight: 550,
						letterSpacing: -2,
					}}
				>
					{week.label || week.month}
				</text>
				<text y="110" style={type(22, 500)}>
					{count === 0 ? "En stille uge" : `${count} begivenheder`}
				</text>
				{week.people.slice(0, 5).map((p, i) => (
					<g key={p.id} transform={`translate(${i * keyWidth} 150)`}>
						<rect y="-24" width="36" height="36" fill={p.color} />
						<text x="46" y="3" style={type(24, 650)}>
							{shorten(p.name, keyWidth - 54, 24, 0.54)}
						</text>
					</g>
				))}
			</g>
			{list.map((d, i) => (
				<g key={d} transform={`translate(${left + cell * (3 + i * 2)} 1000)`}>
					<text y="20" style={type(24, 850)}>
						{i === 0 ? "I dag" : "I morgen"}
						<tspan dx="12" style={{ fontWeight: 500 }}>
							{shorten(
								allDayOf(week, d)
									.map((e) => e.title)
									.join(", "),
								270,
								24,
							)}
						</tspan>
					</text>
					{agenda(week, d).map((line, n) => (
						<text
							key={line.time + line.title}
							y={54 + n * 29}
							style={type(23, 500)}
						>
							<tspan style={{ fontWeight: 800 }}>{line.time}</tspan>
							<tspan x={line.time ? 78 : 0}>{line.title}</tspan>
						</text>
					))}
				</g>
			))}
		</>
	);
}
