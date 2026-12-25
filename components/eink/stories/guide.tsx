import type { ReactNode } from "react";
import { type Ink, ink, inkTone, isReadable, tint } from "..";
import { DitheredSample } from "./story-helpers";

const inks = Object.keys(ink) as Ink[];

function Sample({
	background,
	text,
	children,
}: {
	background: string;
	text: string;
	children: ReactNode;
}) {
	return (
		<div
			style={{
				background,
				color: text,
				border: "1px solid #000",
				padding: "10px 12px",
				font: "700 18px inter",
			}}
		>
			{children}
		</div>
	);
}

/** The inks split by how they print, not by how their hex looks. */
export function InkTones() {
	return (
		<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
			{(["light", "dark"] as const).map((tone) => (
				<div
					key={tone}
					style={{ display: "grid", gap: 8, alignContent: "start" }}
				>
					<strong>Prints {tone}</strong>
					{inks
						.filter((name) => inkTone[name] === tone)
						.map((name) => (
							<Sample
								key={name}
								background={ink[name]}
								text={tone === "light" ? ink.black : ink.white}
							>
								{name} {ink[name]}
							</Sample>
						))}
					{tone === "light" && (
						<Sample background={tint.green50} text={ink.black}>
							50% green tint
						</Sample>
					)}
				</div>
			))}
		</div>
	);
}

/** Every text/background pair, judged by `isReadable`. */
export function PairingMatrix() {
	const cell = { border: "1px solid #999", padding: 8, textAlign: "center" };
	return (
		<table style={{ borderCollapse: "collapse", font: "14px inter" }}>
			<thead>
				<tr>
					<th style={cell as object}>background ↓ / text →</th>
					{inks.map((text) => (
						<th key={text} style={cell as object}>
							{text}
						</th>
					))}
				</tr>
			</thead>
			<tbody>
				{inks.map((background) => (
					<tr key={background}>
						<th style={cell as object}>{background}</th>
						{inks.map((text) =>
							isReadable(text, background) ? (
								<td
									key={text}
									style={{
										...(cell as object),
										background: ink[background],
										color: ink[text],
										fontWeight: 700,
									}}
								>
									Aa yes
								</td>
							) : (
								<td
									key={text}
									style={{
										...(cell as object),
										background: "#fff",
										color: "#666",
									}}
								>
									no
								</td>
							),
						)}
					</tr>
				))}
			</tbody>
		</table>
	);
}

/** What the dither does to pure inks, the tint, and a pale grey hairline. */
export function DitherEvidence() {
	const samples: [string, ReactNode][] = [
		["Solid green: untouched", <DitheredSample key="a" hex={ink.green} />],
		[
			"50% green: 1:1 checker",
			<DitheredSample key="b" hex={ink.green} opacity={0.5} />,
		],
		["1px #DDDDDD line: gone", <DitheredSample key="c" hex="#DDDDDD" line />],
		["1px black line: intact", <DitheredSample key="d" hex={ink.black} line />],
	];
	return (
		<div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
			{samples.map(([label, sample]) => (
				<figure key={label} style={{ margin: 0, maxWidth: 140 }}>
					{sample}
					<figcaption style={{ fontSize: 13 }}>{label}</figcaption>
				</figure>
			))}
		</div>
	);
}
