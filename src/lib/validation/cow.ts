import { z } from "zod";
import { getEmptyStringMessage, getInvalidMessage } from "./utilities";

export type NewCow = z.infer<typeof cowSchema>;
export type NewLocation = z.infer<typeof cowLocationSchema>;

export const cowLocationSchema = z.object({
	name: z
		.string()
		.trim()
		.nonempty({ error: getEmptyStringMessage("Location name") }),
});

export const cowSchema = z.object({
	name: z
		.string()
		.trim()
		.nonempty({ error: getEmptyStringMessage("Name") }),
	type: z
		.string()
		.trim()
		.nonempty({ error: getEmptyStringMessage("Cow type") }),
	tag: z.preprocess(
		value =>
			typeof value === "string" && value.trim() === "" ? null : value,
		z.string().trim().nullish(),
	),
	dob: z.iso.date({ error: getInvalidMessage("Date of Birth") }),
	location: cowLocationSchema.extend({
		id: z
			.string({ error: "Location ID is not a string" })
			.nonempty({ error: getEmptyStringMessage("Cow type") }),
	}),
});
