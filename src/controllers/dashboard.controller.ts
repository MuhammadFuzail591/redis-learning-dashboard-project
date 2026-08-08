import { Request, Response } from "express";
import { redis } from "../config/redis";
import { prisma } from "../config/prisma";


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

      const cachedDashboard = await redis.get(cacheKey)
      
      if(cachedDashboard) {

         console.log("CACHE HIT");

         return res.json(JSON.parse(cachedDashboard))
      }

      console.log("CACHE MISS")

      const [

         totalUsers,

         totalActivities,

         latestUsers,

         topUsers

      ] = await Promise.all([

         prisma.user.count(),

         prisma.activity.count(),

         prisma.user.findMany({

            take:5,

            orderBy:{
                  createdAt:"desc"
            },
            omit:{
               password:true
            }

         }),

         prisma.user.findMany({

            take:5,

            orderBy:{
                  points:"desc"
            },
            omit:{
               password:true
            }

         })

      ]);

      const dashboard = {
         totalUsers,
         totalActivities,
         latestUsers,
         topUsers
      }

      await redis.set(
         cacheKey,
         JSON.stringify(dashboard),
         "EX",
         10
      )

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