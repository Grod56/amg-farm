import { betterAuth } from "better-auth";
import { Pool } from "pg";

export const auth = betterAuth({
	database: new Pool({
		connectionString: process.env.DATABASE_URL!,
	}),
	session: {
		expiresIn: 60 * 60 * 24 * 365,
	},
	socialProviders: {
		google: {
			clientId: process.env.GOOGLE_CLIENT_ID!,
			clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
		},
	},
	trustedOrigins: [
		"http://localhost:3000",
		...(process.env.VERCEL_URL
			? [`https://${process.env.VERCEL_URL}`]
			: []),
	],
});
