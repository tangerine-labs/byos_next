import { ink } from "../..";
import { Art, serif, type } from "./art";
import { clock, timed, type Week } from "./week";

const from = 6;
const to = 23;
const x = (hour: number) => ((hour - from) / (to - from)) * 1600;

/** Busyness at an hour: every event is a hill as wide as it is long. */
function height(week: Week, day: number, hour: number): number {
	const hills = timed(week, day).reduce((sum, e) => {
		const middle = (e.start + e.end) / 2;
		const spread = 0.32 + (e.end - e.start) * 0.3;
		return (
			sum +
			(0.6 + 0.16 * e.who.length) *
				Math.exp(-((hour - middle) ** 2) / (2 * spread ** 2))
		);
	}, 0);
	// Fixed small bumps, so a free day is a meadow and not a ruler line.
	const meadow = 0.05 * (1 + Math.sin(hour * 2.1 + day * 1.7));
	return Math.min(1.35, hills + meadow);
}

/** Big idea: a week is terrain. You see the climb before you read a word. */
export function Ridgeline({ week }: { week: Week }) {
	const aheadCount = 7 - week.today;
	const gap = Math.min(200, Math.floor(620 / aheadCount));
	const firstAhead = 1146 - gap * (aheadCount - 1);
	const pastGap = Math.min(
		84,
		(firstAhead - gap - 290) / Math.max(1, week.today - 1),
	);
	const base = (d: number) =>
		d >= week.today
			? firstAhead + (d - week.today) * gap
			: Math.round(firstAhead - gap * 0.86 - (week.today - 1 - d) * pastGap);
	const rise = Math.min(104, gap * 0.52);
	const at = (d: number, hour: number) =>
		Math.round((base(d) - height(week, d, hour) * rise) * 10) / 10;
	const free = week.days
		.map((day, d) => ({ day, d, n: timed(week, d).length }))
		.filter(({ d }) => d >= week.today)
		.sort((a, b) => b.n - a.n || a.d - b.d)[0];

	return (
		<Art label="Ridgeline">
			<rect width="1600" height="1200" fill={ink.white} />
			<text
				x="36"
				y="118"
				style={{
					fontFamily: serif,
					fontSize: 116,
					fontWeight: 550,
					letterSpacing: -3,
				}}
			>
				{week.month}
			</text>
			<text x="1564" y="64" textAnchor="end" style={type(30, 700)}>
				Uge {week.number}
			</text>
			<text x="1564" y="102" textAnchor="end" style={type(26, 500)}>
				Næste top: {free.day.label.toLowerCase()}, {free.n} ting
			</text>
			{week.days.map((day, d) => {
				const points = Array.from({ length: 401 }, (_, i) => {
					const hour = from + (i / 400) * (to - from);
					return `${i * 4},${at(d, hour)}`;
				}).join(" ");
				const past = d < week.today;
				const today = d === week.today;
				return (
					<g key={day.label}>
						<polygon
							points={`-10,1210 -10,${at(d, from)} ${points} 1610,${at(d, to)} 1610,1210`}
							fill={past ? ink.black : today ? ink.yellow : ink.white}
							stroke={past ? ink.white : ink.black}
							strokeWidth={past ? 3 : 5}
							strokeLinejoin="round"
						/>
					</g>
				);
			})}
			{week.days.map((day, d) => {
				if (d < week.today) return null;
				const ground =
					d === week.today
						? ink.black
						: d === week.today + 1
							? ink.yellow
							: ink.white;
				return timed(week, d).map((e) => {
					const middle = (e.start + e.end) / 2;
					return (
						<g
							key={day.label + e.title}
							transform={`translate(${Math.min(1500, Math.max(100, x(middle)))} ${at(d, middle) - 14})`}
							textAnchor="middle"
							fill={ground === ink.black ? ink.white : ink.black}
							stroke={ground}
							strokeWidth="8"
							strokeLinejoin="round"
							style={{ paintOrder: "stroke" }}
						>
							<text y="-26" style={type(20, 800, 90)}>
								{clock(e.start)}
							</text>
							<text style={type(27, 650, 90)}>{e.title}</text>
						</g>
					);
				});
			})}
			{week.days.map((day, d) => {
				const past = d < week.today;
				return (
					<text
						key={day.label}
						stroke={
							past ? ink.black : d === week.today ? ink.yellow : ink.white
						}
						strokeWidth="8"
						x="36"
						y={base(d) + (past ? 26 : 30)}
						fill={past ? ink.white : ink.black}
						style={{
							paintOrder: "stroke",
							...type(past ? 20 : 30, past ? 600 : 800),
						}}
					>
						{day.label} {day.date}
					</text>
				);
			})}
			<g style={type(18, 700)} textAnchor="middle">
				{[10, 12, 14, 16, 18, 20, 22].map((hour) => (
					<text key={hour} x={x(hour)} y="1190">
						{hour}
					</text>
				))}
			</g>
		</Art>
	);
}
