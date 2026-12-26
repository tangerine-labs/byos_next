import { type Ink, ink } from "./tokens";

/**
 * What the inks look like on a real Inky Impression 13.3, sampled from the
 * photo in stories/assets/panel-photo.jpg (sRGB). Each swatch was divided by
 * the paper next to it to cancel the shadow across the panel.
 *
 * One phone photo in warm indoor light, behind glass: trust the relationships
 * between inks more than the absolute values. See stories/real-panel.mdx.
 */
export const panelInk: Record<Ink, string> = {
	white: "#7D7B77",
	yellow: "#AD9009",
	red: "#7C3215",
	blue: "#192C4E",
	green: "#2F3234",
	black: "#2A1F21",
};

/** The passe-partout around the panel in the same photo. */
export const matColor = "#E7D3BB";

export type PanelLight = "evening" | "daylight";

type Channels = [number, number, number];

const channels = (hex: string) =>
	[1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255);

const toLinear = (c: number) =>
	c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const toSrgb = (c: number) =>
	c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055;

/** Relative luminance, 0 to 1. */
export function luminance(hex: string): number {
	const [r, g, b] = channels(hex).map(toLinear);
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Luminance ratio of two inks on the panel, without WCAG's flare term. */
export function panelContrast(a: Ink, b: Ink): number {
	const [low, high] = [luminance(panelInk[a]), luminance(panelInk[b])].sort(
		(x, y) => x - y,
	);
	return high / low;
}

/** The colour a fine 1:1 checker of two inks averages to. Predicted, not seen. */
export function panelMix(a: Ink, b: Ink): string {
	const [x, y] = [channels(panelInk[a]), channels(panelInk[b])];
	return `#${x
		.map((c, i) => toSrgb((toLinear(c) + toLinear(y[i])) / 2))
		.map((c) =>
			Math.round(c * 255)
				.toString(16)
				.padStart(2, "0"),
		)
		.join("")}`;
}

/** "daylight" is an estimate: the same inks under 2.2× the light. */
export function litInk(name: Ink, light: PanelLight): Channels {
	const gain = light === "daylight" ? 2.2 : 1;
	return channels(panelInk[name]).map((c) =>
		Math.min(1, toSrgb(toLinear(c) * gain)),
	) as Channels;
}

/**
 * Matrices for an SVG filter that repaints the six pure inks as printed ones.
 * With m = min(), every pure ink lands exactly on its measured colour:
 * out = K + r(R−K) + g(G−K) + b(B−K) + m(r,g)(Y−R−G+K) + m(g,b)(W−Y−B+K)
 */
export function panelFilterMatrices(light: PanelLight) {
	const of = (name: Ink) => litInk(name, light);
	const [K, R, G, B, Y, W] = [
		of("black"),
		of("red"),
		of("green"),
		of("blue"),
		of("yellow"),
		of("white"),
	];
	const rows = (row: (i: number) => number[]) =>
		[...[0, 1, 2].flatMap(row), 0, 0, 0, 0, 1].join(" ");
	return {
		single: rows((i) => [R[i] - K[i], G[i] - K[i], B[i] - K[i], 0, K[i]]),
		/** Input channels are m(r,g) and m(g,b). Offset by 0.5 to stay positive. */
		pairs: rows((i) => [
			Y[i] - R[i] - G[i] + K[i],
			W[i] - Y[i] - B[i] + K[i],
			0,
			0,
			0.5,
		]),
	};
}

export const pureInks = Object.keys(ink) as Ink[];
