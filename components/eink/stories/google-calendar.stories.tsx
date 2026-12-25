import type { Meta, StoryObj } from "@storybook/react-vite";
import GoogleCalendar from "@/app/(app)/recipes/screens/google-calendar/google-calendar-view";
import { sampleCalendar } from "./sample-data";

const meta: Meta<typeof GoogleCalendar> = {
	title: "Screens/Google Calendar",
	component: GoogleCalendar,
	args: { ...sampleCalendar, width: 1600, height: 1200 },
	// Screens render at 2× for sharper text; shrink to a third of that here.
	render: ({ width = 1600, height = 1200, ...args }) => (
		<div
			style={{
				width: (width * 2) / 3,
				height: (height * 2) / 3,
				overflow: "hidden",
				border: "1px solid #999",
			}}
		>
			<div style={{ transform: "scale(0.3333)", transformOrigin: "top left" }}>
				<GoogleCalendar {...args} width={width} height={height} />
			</div>
		</div>
	),
};
export default meta;
type Story = StoryObj<typeof GoogleCalendar>;

export const Connected: Story = {};
export const NotConnected: Story = {
	args: { connected: false, spanningEvents: [], calendars: [] },
};
