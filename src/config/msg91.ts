import axios from "axios";
import { env } from "./env.js";


export const msg91Client = axios.create({
    baseURL: "https://control.msg91.com/api/v5",
    headers: {
        Accept: 'application/json',
        authKey: env.MSG91_AUTH_KEY,
        'Content-Type': 'application/json'
    }
});

