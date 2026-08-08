import { Request, Response } from "express";
import { redis } from "../config/redis";
import { prisma } from "../config/prisma";



export async function getLeaderboard(req:Request, res:Response){

   const leaderboard = [];

   const results = await redis.zrevrange(
      "leaderboard",
      0,
      4,
      "WITHSCORES"
   )

   const userIds = results.filter((_,index) => index%2===0).map(Number)

   const users = await prisma.user.findMany({
      where:{
         id:{
            in:userIds
         }
      },
      select:{
         id:true,
         name:true
      }
   })

   const userMap = new Map(
      users.map(user => [user.id, user])
   );

   for (let i = 0; i < results.length; i += 2) {

        const userId = Number(results[i]);
        const points = Number(results[i + 1]);

        const user = userMap.get(userId);

        if (!user) continue;

        leaderboard.push({
            userId,
            name: user.name,
            points
        });
    }


   return res.json(leaderboard)
}