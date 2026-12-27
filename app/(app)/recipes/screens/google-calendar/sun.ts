const rad = Math.PI / 180;

/**
 * Sunrise and sunset in decimal UTC hours, from the standard low-precision
 * solar equations. Good to a couple of minutes at Danish latitudes, which do
 * not have midnight sun, so there is always a sunrise.
 */
export function sunTimes(
	year: number,
	month: number,
	day: number,
	latitude = 55.68,
	longitude = 12.57,
): { rise: number; set: number } {
	const days = Date.UTC(year, month - 1, day, 12) / 86_400_000 - 10_957.5;
	const anomaly = (357.5291 + 0.98560028 * days) * rad;
	const centre = 1.9148 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly);
	const sunLongitude = (280.459 + 0.98564736 * days + centre) * rad;
	const declination = Math.asin(Math.sin(sunLongitude) * Math.sin(23.44 * rad));
	// Equation of time in hours: mean longitude minus right ascension.
	const ascension = Math.atan2(
		Math.cos(23.44 * rad) * Math.sin(sunLongitude),
		Math.cos(sunLongitude),
	);
	const meanLongitude = (280.459 + 0.98564736 * days) * rad;
	const difference = meanLongitude - ascension;
	const equationOfTime =
		Math.atan2(Math.sin(difference), Math.cos(difference)) / rad / 15;
	const noon = 12 - longitude / 15 - equationOfTime;
	const half =
		Math.acos(
			(Math.sin(-0.833 * rad) -
				Math.sin(latitude * rad) * Math.sin(declination)) /
				(Math.cos(latitude * rad) * Math.cos(declination)),
		) /
		rad /
		15;
	return { rise: noon - half, set: noon + half };
}
