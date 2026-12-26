import type { Preview } from "@storybook/react-vite";
import "../app/globals.css";
import "./preview.css";

const preview: Preview = {
	tags: ["autodocs"],
	// A scaling function, not something to edit by hand.
	argTypes: { px: { control: false } },
	parameters: {
		layout: "padded",
		options: {
			storySort: {
				order: [
					"Start here",
					"The real panel",
					"Foundations",
					"Components",
					"Screens",
					"Concepts",
				],
			},
		},
	},
};

export default preview;
