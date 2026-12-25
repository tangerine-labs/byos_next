import type { Meta, StoryObj } from "@storybook/react-vite";
import { DayHeader } from "..";
import { Canvas, px } from "./story-helpers";

const meta: Meta<typeof DayHeader> = {
	title: "Components/DayHeader",
	component: DayHeader,
	args: { weekday: "ons.", dayNumber: 3, px },
	render: (args) => (
		<Canvas width={180} height={100}>
			<DayHeader {...args} />
		</Canvas>
	),
};
export default meta;
type Story = StoryObj<typeof DayHeader>;

export const Weekday: Story = {};
export const Today: Story = { args: { isToday: true } };
