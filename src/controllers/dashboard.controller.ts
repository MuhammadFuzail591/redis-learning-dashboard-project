import { Request, Response } from "express";
import { redis } from "../config/redis";
import { prisma } from "../config/prisma";


export async function getDashboard(req: Request, res:Response){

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

      // //Total Users Query
      // const totalUsers = await prisma.user.count();
      // //Total Activities Query
      // const totalActivities = await prisma.activity.count();
      // //Latest Users Query
      // const latestUsers = await prisma.user.findMany({
      //    take:5,
      //    orderBy:{
      //       createdAt:"desc"
      //    }
      // })
      // //top Users Query  
      // const topUsers = await prisma.user.findMany({
      //    take:5,
      //    orderBy:{
      //       points:"desc"
      //    }
      // })

      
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
            }

         }),

         prisma.user.findMany({

            take:5,

            orderBy:{
                  points:"desc"
            }

         })

      ]);

      return res.json({
         totalUsers,
         totalActivities,
         latestUsers,
         topUsers
      })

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