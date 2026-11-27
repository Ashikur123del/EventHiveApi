
import express, { type Application, type Request, type Response } from "express"
import config from "./config/env";
import cors from "cors"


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

app.listen(config.port, () => {
    console.log(`Server is Running Here ${config.port}`)
})

export default app