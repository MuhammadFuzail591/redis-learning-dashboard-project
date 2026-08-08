import { Request, Response } from "express";
import { redis } from "../config/redis";
import { prisma } from "../config/prisma";


export async function createActivity(req:Request, res:Response) {
   
   try {
        const {userId, action} = req.body;

        const activity = await prisma.activity.create({
         data:{
            userId,
            action
         }
        })

        const streamId = await redis.xadd(
         "activity-stream",
         "*",
         "userId",
         String(userId),
         "action",
         action
        )

        return res.status(201).json({
         activity,
         streamId
        })
 
        
    } 
    catch (err) {
        console.error("Create Activity Error:", err);
        return res.status(500).json({ message: "Something went wrong" });
    } 


}



export async function getActivities(req:Request, res:Response) {
   
   try {
        
      const activities = await redis.xrevrange(
         "activity-stream",
         "+",
         "-",
         "COUNT",
         20

      )

      return res.json(activities)
        
    } 
    catch (err) {
        console.error("Get activities Error:", err);
        return res.status(500).json({ message: "Something went wrong" });
    } 


}