import type { ReactNode } from "react";
import { ink } from "../..";
import { Art, Grain, serif, type } from "./art";
import {
	allDayOf,
	clock,
	people,
	personIds,
	timed,
	type Week,
	type WeekEvent,
} from "./week";

const cell = 216;
const left = 44;
const top = 44;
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
	events,
	part,
	seed,
}: {
	events: WeekEvent[];
	part: number;
	seed: number;
}) {
	const n = events.length;
	const grid = n === 1 ? 1 : 2;
	const size = cell / grid;
	return events.slice(0, 4).map((e, i) => {
		// Two events sit on the diagonal, which keeps the rhythm uneven.
		const slot = n === 2 ? [0, 3][i] : i;
		return (
			<g
				key={e.title}
				transform={`translate(${(slot % grid) * size} ${Math.floor(slot / grid) * size}) scale(${size / 100})`}
			>
				<Shape
					part={part}
					colors={e.who.map((p) => people[p].color)}
					flip={(seed + i) % 2 === 1}
				/>
			</g>
		);
	});
}

/** Big idea: it hangs in a frame, so let the week make the art. */
export function Poster({ week }: { week: Week }) {
	const list = [week.today, week.today + 1].filter((d) => d < 7);
	return (
		<Art label="Poster">
			<defs>
				<Grain id="today-ground" color={ink.black} level={2} dot={4} />
			</defs>
			<rect width="1600" height="1200" fill={ink.white} />
			{week.days.map((day, d) => {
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
								<rect y={cell * 4} width={cell} height="48" fill={ink.black} />
							</>
						)}
						{parts.map((part, row) => {
							const here = events.filter((e) => partOf(e) === row);
							return (
								<g key={part.name} transform={`translate(0 ${row * cell})`}>
									<Tile events={here} part={row} seed={d + row} />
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
					y="66"
					style={{
						fontFamily: serif,
						fontSize: 92,
						fontWeight: 550,
						letterSpacing: -2,
					}}
				>
					Uge {week.number}
				</text>
				<text y="112" style={type(20, 500)}>
					{week.events.length} begivenheder, fire farver
				</text>
				{personIds.map((p, i) => (
					<g key={p} transform={`translate(${i * 104} 140)`}>
						<rect y="-16" width="20" height="20" fill={people[p].color} />
						<text x="28" y="1" style={type(20, 650)}>
							{people[p].name}
						</text>
					</g>
				))}
			</g>
			{list.map((d, i) => (
				<g key={d} transform={`translate(${left + cell * (3 + i * 2)} 1000)`}>
					<text y="20" style={type(24, 850)}>
						{i === 0 ? "I dag" : "I morgen"}
						<tspan dx="12" style={{ fontWeight: 500 }}>
							{allDayOf(week, d)
								.map((e) => e.title)
								.join(", ")}
						</tspan>
					</text>
					{timed(week, d)
						.slice(0, 5)
						.map((e, n) => (
							<text key={e.title} y={54 + n * 29} style={type(23, 500)}>
								<tspan style={{ fontWeight: 800 }}>{clock(e.start)}</tspan>
								<tspan x="78">{e.title}</tspan>
							</text>
						))}
				</g>
			))}
		</Art>
	);
}
