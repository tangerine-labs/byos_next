import {
	type Ink,
	ink,
	matColor,
	panelContrast,
	panelInk,
	panelMix,
	pureInks,
} from "..";

const label = { font: "600 14px inter" } as const;

/** Each ink as sent, and as the photo shows it, on the panel's own paper. */
export function SentAndPrinted() {
	const row = (title: string, colors: Record<Ink, string>, ground: string) => (
		<div style={{ background: ground, padding: 20 }}>
			<div style={{ ...label, marginBottom: 12, color: "#000" }}>{title}</div>
			<div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
				{pureInks.map((name) => (
					<div key={name} style={{ ...label, width: 104, color: "#000" }}>
						<div
							style={{
								height: 72,
								background: colors[name],
								border: "1px solid #0004",
								marginBottom: 6,
							}}
						/>
						{name}
						<div style={{ fontWeight: 400 }}>{colors[name]}</div>
					</div>
				))}
			</div>
		</div>
	);
	return (
		<div>
			{row("What we send", ink, "#fff")}
			{row("What hangs on the wall (mat colour behind)", panelInk, matColor)}
		</div>
	);
}

/** Luminance ratios between inks, drawn in the measured colours. */
export function PanelContrast() {
	const cell = { border: "1px solid #0006", padding: 10 } as const;
	return (
		<table style={{ borderCollapse: "collapse", font: "600 15px inter" }}>
			<thead>
				<tr>
					<th style={cell}>background ↓ / text →</th>
					{pureInks.map((text) => (
						<th key={text} style={cell}>
							{text}
						</th>
					))}
				</tr>
			</thead>
			<tbody>
				{pureInks.map((background) => (
					<tr key={background}>
						<th style={cell}>{background}</th>
						{pureInks.map((text) => (
							<td
								key={text}
								style={{
									...cell,
									background: panelInk[background],
									color: panelInk[text],
									textAlign: "center",
								}}
							>
								{text === background
									? ""
									: `${panelContrast(text, background).toFixed(1)}`}
							</td>
						))}
					</tr>
				))}
			</tbody>
		</table>
	);
}

const mixes: [Ink, Ink, string][] = [
	["yellow", "red", "ochre"],
	["yellow", "blue", "olive, the greenest colour available"],
	["yellow", "white", "straw"],
	["red", "white", "clay"],
	["blue", "white", "slate"],
	["green", "white", "plain grey"],
];

/** Predicted averages of 1:1 checkers, computed in linear light. */
export function PredictedMixes() {
	return (
		<div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
			{mixes.map(([a, b, name]) => (
				<div key={name} style={{ ...label, width: 130 }}>
					<div style={{ display: "flex", height: 72, marginBottom: 6 }}>
						<div style={{ width: 24, background: panelInk[a] }} />
						<div style={{ flex: 1, background: panelMix(a, b) }} />
						<div style={{ width: 24, background: panelInk[b] }} />
					</div>
					{a} + {b}
					<div style={{ fontWeight: 400 }}>{name}</div>
				</div>
			))}
		</div>
	);
}
