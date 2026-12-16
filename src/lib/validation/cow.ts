import { z } from "zod";

export type NewCow = z.infer<typeof cowSchema>;
export type NewLocation = z.infer<typeof cowLocationSchema>;

export const cowLocationSchema = z.object({
	name: z.string().trim().nonempty(),
});

export const cowSchema = z.object({
	name: z.string().trim().nonempty(),
	type: z.string().trim().nonempty(),
	tag: z.preprocess(
		value =>
			typeof value === "string" && value.trim() === "" ? null : value,
		z.string().trim().nullish(),
	),
	dob: z.iso.date(),
	locationId: z.string().nonempty(),
});
