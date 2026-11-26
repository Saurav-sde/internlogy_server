import "dotenv/config"
import { Google } from "arctic";
import { env } from "./env.js";


const clientId = env.GOOGLE_CLIENT_ID;
const clientSecret = env.GOOGLE_CLIENT_SECRET;
const callbackURL = env.GOOGLE_CALLBACK_URL;

if(!clientId || !clientSecret || !callbackURL)
    throw new Error("Missing Google OAuth environment variables");

export const google = new Google(
    clientId,
    clientSecret,
    callbackURL
);


