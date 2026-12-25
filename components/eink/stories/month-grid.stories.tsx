import type { Meta, StoryObj } from "@storybook/react-vite";
import { MonthGrid } from "..";
import { sampleCalendar, weekdayInitials } from "./sample-data";
import { Canvas, px } from "./story-helpers";

const meta: Meta<typeof MonthGrid> = {
	title: "Components/MonthGrid",
	component: MonthGrid,
	args: {
		cells: sampleCalendar.monthCells,
		weeks: sampleCalendar.monthWeeks,
		weekdayInitials,
		px,
	},
	render: (args) => (
		<Canvas width={230} height={190}>
			<MonthGrid {...args} />
		</Canvas>
	),
};
export default meta;
type Story = StoryObj<typeof MonthGrid>;

export const CurrentMonth: Story = {};
export const NextMonth: Story = {
	args: {
		variant: "dotted",
		cells: sampleCalendar.nextMonthCells,
		weeks: sampleCalendar.nextMonthWeeks,
	},
};
