import { Request, Response, NextFunction } from "express";
import { redis } from "../config/redis";


export async function rateLimiter(req:Request, res:Response, next:NextFunction) {

   const ip = req.ip;
   const key = `rate-limiter:${ip}`

   const count = await redis.incr(key)

   if(count === 1) {
      await redis.expire(key, 60)
   }

   if(count > 5){
      return res.status(429).json({
         message:"Too many requests"
      })
   }

   next();
   
}