
import express, { type Application, type Request, type Response } from "express"
import config from "./config/env";
import cors from "cors"
import globalErrorHandler, { notFound } from "./middleware/globalErrorHandler";
import { authRouter } from "./modules/auth/auth.route";


const app : Application = express()

app.use(express.json())
app.use(cors())


app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "This is a home route",
    author: "PH",
  });
});

app.use('/api/v1/auth', authRouter)


app.use(globalErrorHandler)
app.use(notFound)

export default app