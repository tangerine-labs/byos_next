/**
 * Design tokens for 6-colour e-ink (TRMNL palette `color-6a`), tuned by eye on
 * an Inky Impression 13.3 (1600×1200). The reasoning behind every rule lives on
 * the first Storybook page: components/eink/stories/start-here.mdx.
 */

// ---- Primitives ------------------------------------------------------------

/** The six inks. Any other value is dithered into a mix of these. */
export const ink = {
	red: "#FF0000",
	green: "#00FF00",
	blue: "#0000FF",
	yellow: "#FFFF00",
	black: "#000000",
	white: "#FFFFFF",
} as const;

export type Ink = keyof typeof ink;

/**
 * How each SOLID ink reads on the panel, which is not how its hex looks on a
 * monitor: green prints dark. Text and background need opposite tones.
 */
export const inkTone: Record<Ink, "light" | "dark"> = {
	white: "light",
	yellow: "light",
	black: "dark",
	red: "dark",
	blue: "dark",
	green: "dark",
};

/** True when `text` is readable on a solid `background` on the panel. */
export function isReadable(text: Ink, background: Ink): boolean {
	return inkTone[text] !== inkTone[background];
}

/** True for the hex of a light ink. Custom hex values count as dark. */
export function isLight(hex: string): boolean {
	const value = hex.toUpperCase();
	return value === ink.white || value === ink.yellow;
}

/** Text colour for a solid fill. Solid green is dark, so it gets white. */
export function textOn(background: string): string {
	return isLight(background) ? ink.black : ink.white;
}

/**
 * The one approved dither, currently unused by any component. 50% green over
 * white becomes an exact 1:1 green/white checker, so unlike solid green it
 * reads as LIGHT and takes black text.
 */
export const tint = {
	green50: "rgba(0, 255, 0, 0.5)",
} as const;

// ---- Semantic roles --------------------------------------------------------

/** Structure is black and white: colour is reserved for calendars. */
export const color = {
	surface: ink.white,
	text: ink.black,
	rule: ink.black,
	today: ink.black,
	onToday: ink.white,
	notice: ink.blue,
} as const;

/**
 * Automatic calendar colours, in order: every ink except the white background.
 * Yellow is last because it is light and needs an outline.
 */
export const calendarCycle = [
	ink.black,
	ink.blue,
	ink.red,
	ink.green,
	ink.yellow,
] as const;

export function calendarColor(index: number): string {
	return calendarCycle[index % calendarCycle.length];
}

// ---- Dimensions (px at the 1600×1200 reference, scaled by createPx) --------

export const reference = { width: 1600, height: 1200 } as const;

export const fontSize = {
	title: 56,
	notice: 40,
	dayNumber: 40,
	weekday: 30,
	subtitle: 26,
	eventTitle: 22,
	monthTitle: 22,
	eventTime: 20,
	legend: 19,
	dayInitial: 16,
	/** The smallest size confirmed comfortable on the 13.3" panel. */
	weekNumber: 15,
} as const;

export const space = {
	hair: 2,
	xs: 4,
	sm: 6,
	md: 8,
	lg: 10,
	xl: 12,
	"2xl": 16,
	"3xl": 20,
	"4xl": 24,
	"5xl": 28,
	page: 36,
} as const;

export const stroke = { thin: 1, regular: 2, heavy: 4 } as const;

export const size = {
	headerHeight: 96,
	monthCell: 24,
	weekNumberGutter: 30,
	dayInitialRow: 20,
	eventBar: 5,
	barStripe: 5,
	blockStripe: 8,
	blockRadius: 6,
	/** Striped end that marks a block shared by two calendars. */
	sharedEnd: 40,
	swatch: 20,
	noticeWidth: 620,
} as const;

/** Uniform scale from the reference canvas to the actual one. */
export function scaleFor(width: number, height: number): number {
	return Math.min(width / reference.width, height / reference.height);
}

export type Px = (n: number) => number;

/** Scale and snap to whole pixels: fractional edges would dither. */
export function createPx(scale: number): Px {
	return (n) => Math.round(n * scale);
}
