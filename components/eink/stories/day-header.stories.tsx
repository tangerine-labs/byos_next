import type { Meta, StoryObj } from "@storybook/react-vite";
import { DayHeader } from "..";
import { Canvas, px } from "./story-helpers";

const plain = {
	isToday: false,
	isHoliday: false,
	isWeekend: false,
	isVacation: false,
};

const meta: Meta<typeof DayHeader> = {
	title: "Components/DayHeader",
	component: DayHeader,
	args: { weekday: "ons.", dayNumber: 3, day: plain, px },
	render: (args) => (
		<Canvas width={180} height={100}>
			<DayHeader {...args} />
		</Canvas>
	),
};
export default meta;
type Story = StoryObj<typeof DayHeader>;

export const Weekday: Story = {};
export const DayOff: Story = { args: { day: { ...plain, isWeekend: true } } };
export const Holiday: Story = { args: { day: { ...plain, isHoliday: true } } };
export const Today: Story = { args: { day: { ...plain, isToday: true } } };

/** Breaks rules 1 and 2: green text on black. */
export const TodayDayOff: Story = {
	args: { day: { ...plain, isToday: true, isWeekend: true } },
};
/** Breaks rules 1 and 2: red text on black. */
export const TodayHoliday: Story = {
	args: { day: { ...plain, isToday: true, isHoliday: true } },
};
