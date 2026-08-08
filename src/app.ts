import express, { Request, Response } from 'express'
import authRoutes from "./routes/auth.routes";
import dashboardRoutes from "./routes/dashboard.routes"
import leaderboardRoutes from "./routes/leaderboard.routes"
import activityRoutes from "./routes/activity.routes"
const app = express()

app.use(express.json())

app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'API is running'
  })
})


app.use("/auth", authRoutes);
app.use("/dashboard", dashboardRoutes)
app.use("/leaderboard", leaderboardRoutes)
app.use("/activity", activityRoutes)


export default app;

