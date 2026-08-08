import app from "./app";
import { warmDashboardCache } from "./services/dashboard.service";


app.listen(3000, async() => {

   await warmDashboardCache();


   console.log('Server is Running')
})