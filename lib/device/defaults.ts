import type { RefreshSchedule } from "@/lib/types";

export const DEFAULT_DEVICE_SCREEN = "simple-text";

export const DEVICE_SETUP_REFRESH_SECONDS = 60;
export const DISPLAY_FALLBACK_REFRESH_SECONDS = 180;
export const DEVICE_SLEEP_REFRESH_SECONDS = 3600;
export const UI_REFRESH_FALLBACK_SECONDS = 300;

export const DEFAULT_DEVICE_TIMEZONE = "UTC";
export const DEFAULT_DEVICE_SLEEP_START = "00:00";
export const DEFAULT_DEVICE_SLEEP_END = "07:00";

export function createDefaultRefreshSchedule(): RefreshSchedule {
	return {
		default_refresh_rate: DEVICE_SETUP_REFRESH_SECONDS,
		time_ranges: [
			{
				start_time: DEFAULT_DEVICE_SLEEP_START,
				end_time: DEFAULT_DEVICE_SLEEP_END,
				refresh_rate: DEVICE_SLEEP_REFRESH_SECONDS,
			},
		],
	};
}

export function serializeRefreshSchedule(schedule: RefreshSchedule): string {
	return JSON.stringify(schedule);
}

/** Positive int, or null. Older rows stored form values as numeric strings. */
function parseRefreshRate(value: unknown): number | null {
	const rate = Math.trunc(Number(value));
	return Number.isFinite(rate) && rate > 0 ? rate : null;
}

export function normalizeRefreshSchedule(
	value: unknown,
): RefreshSchedule | null {
	if (!value) return null;
	if (typeof value === "string") {
		try {
			return normalizeRefreshSchedule(JSON.parse(value));
		} catch {
			return null;
		}
	}
	if (typeof value !== "object" || Array.isArray(value)) return null;
	const candidate = value as Partial<RefreshSchedule>;
	const defaultRate = parseRefreshRate(candidate.default_refresh_rate);
	if (defaultRate === null) return null;
	const timeRanges = Array.isArray(candidate.time_ranges)
		? candidate.time_ranges.flatMap((range) => {
				const refreshRate = parseRefreshRate(range?.refresh_rate);
				if (
					refreshRate === null ||
					typeof range.start_time !== "string" ||
					typeof range.end_time !== "string"
				) {
					return [];
				}
				return [{ ...range, refresh_rate: refreshRate }];
			})
		: [];
	return {
		default_refresh_rate: defaultRate,
		time_ranges: timeRanges,
	};
}
