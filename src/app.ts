import express, { Request, Response } from 'express'
import authRoutes from "./routes/auth.routes";
import dashboardRoutes from "./routes/dashboard.routes"
const app = express()

app.use(express.json())

app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'API is running'
  })
})


app.use("/auth", authRoutes);
app.use("/dashboard", dashboardRoutes)
export default app;

