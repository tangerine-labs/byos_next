import type { Meta, StoryObj } from "@storybook/react-vite";
import { Legend, Notice, ScreenHeader } from "..";
import { sampleCalendar } from "./sample-data";
import { Canvas, px } from "./story-helpers";

const meta: Meta = { title: "Components/Header, Legend, Notice" };
export default meta;

export const Header: StoryObj = {
	render: () => (
		<Canvas width={1000} height={100}>
			<div className="flex w-full flex-col">
				<ScreenHeader
					title="juni 2026"
					subtitle="Uge 23 · Google Kalender"
					px={px}
				/>
			</div>
		</Canvas>
	),
};

export const CalendarLegend: StoryObj = {
	render: () => (
		<Canvas width={240} height={170}>
			<Legend items={sampleCalendar.calendars} px={px} />
		</Canvas>
	),
};

export const NotConnected: StoryObj = {
	render: () => (
		<Canvas width={700} height={180}>
			<Notice
				title="Google Kalender"
				message="Forbind din Google-konto i dashboardet for at se dine begivenheder her."
				px={px}
			/>
		</Canvas>
	),
};
