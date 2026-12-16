"use server";

import neon from "@/lib/third-party/clients/neon";
import { User } from "better-auth";
import { headers } from "next/headers";
import { forbidden, redirect } from "next/navigation";
import { auth } from "../../../auth";

export async function isAuthorized(user: User) {
	const results =
		await neon()`SELECT * FROM "UserRole" WHERE user_email = ${user.email}`;
	if (results.rowCount != 0) return true;
	return false;
}

export async function getProtectedResource<T>(
	resource: () => T,
	resourceEndpoint: string,
) {
	const user = await getUser();
	if (
		process.env.VERCEL_ENV !== "production" && //TODO: Revisit
		process.env.IS_PROTECTION_OFF
	)
		return resource();
	if (!user) redirect(`/sign-in?endpoint=${resourceEndpoint}`);

	if (await isAuthorized(user)) {
		return resource();
	}
	forbidden();
}

export async function getUser() {
	const session = await auth.api.getSession({
		headers: await headers(),
	});
	const user = session == null ? null : session.user;
	return user;
}
