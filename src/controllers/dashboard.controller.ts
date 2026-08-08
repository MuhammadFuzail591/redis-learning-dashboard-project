import { Request, Response } from "express";
import { redis } from "../config/redis";
import { cacheDashboard } from "../services/dashboard.service";


export async function getDashboard(req: Request, res:Response){

   const cacheKey = "dashboard:stats";

   try{

      const sessionId = req.headers["x-session-id"] as string | undefined;

      if(!sessionId) {
         return res.status(401).json(
            {
               message:"Not Authenticated"
            }
         )
      }

      const session = await redis.get(`session:${sessionId}`);
      
      if(!session) {
         return res.status(401).json(
            {
               message:"Not Authenticated"
            }
         )
      }

      const cached = await redis.get(cacheKey)
      
      if(cached) {

         console.log("CACHE HIT");

         return res.json(JSON.parse(cached))
      }

      console.log("CACHE MISS")

      const dashboard = await cacheDashboard();

      return res.json(dashboard)

   }
   catch(err){
      console.error("Dashboard Error", err)
      return res.status(500).json(
         {
            message:"Something went Wrong"
         }
      )
   }
}