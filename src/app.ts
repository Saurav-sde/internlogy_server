import express from 'express';
import routes from "./routes/index.js";
import cors from 'cors';
import { globalErrorHandler } from './middlewares/error.middleware.js';
import cookieParser from 'cookie-parser';

const app = express();

// Razorpay signs the exact request bytes, so the webhook must get the raw body.
// This has to run BEFORE express.json(), otherwise the body is already parsed into an object.
app.use("/api/v1/payments/webhook", express.raw({ type: "application/json" }));
app.use(express.json());
app.use(cookieParser());
app.use(
    cors({
        origin: [
            "http://localhost:5173",
            'https://vqi0xw4pbds8.shares.zrok.io'
        ],
        credentials: true,
    }
));



app.use("/api", routes)
app.get("/api/v1/health", (req, res) => {
    res.json({ message: "Backend is working!" });
});

app.use(globalErrorHandler);

export default app;