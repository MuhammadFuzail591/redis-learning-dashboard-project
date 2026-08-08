import { Request, Response } from 'express';
import bcrypt from 'bcrypt'
import {prisma} from '../config/prisma'
import crypto from 'crypto'
import {redis} from '../config/redis'

export async function register(req:Request, res:Response) {
   try{
         const { name, email, password } = req.body;

         const existing = await prisma.user.findUnique({
            where: { email }
         });

         if (existing) {
            return res.status(400).json({
                  message: "Email already exists"
            });
         }

         const hashedPassword = await bcrypt.hash(password, 10);

         const user = await prisma.user.create({
            data: {
                  name,
                  email,
                  password: hashedPassword
            }
         });

         redis.del("dashboard:stats")

            const { password: _pw, ...safeUser } = user;


         return res.status(201).json(safeUser);
   }
   catch(error)
   {
      console.error("Register Error:",error)
      
      return res.status(500).json({
         message:"Something went wrong"
      })
   
   }
}

export async function login(req:Request, res:Response) {

   try{

      const { email, password } = req.body;

      if(!email || !password){
         return res.status(400).json({
            message:"email and password are required"
         })
      }

      const user = await prisma.user.findUnique({
         where:{
            email
         }
      })

      if(!user){
         return res.status(401).json({
            message:"Invalid Credentials"
         })
      }

      const valid = await bcrypt.compare(password, user.password)

      if(!valid){
         return res.status(401).json(
            {
               message: "Invalid credentials"
            }
         );
      }

      const sessionId = crypto.randomUUID();

      await redis.set(
         `session:${sessionId}`,
         JSON.stringify({
           userId: user.id
         }),
         "EX",
         3600
      )

      return res.json({
         sessionId
      })
   }
   catch(err){
      console.log("Login Error:", err)

      return res.status(500).json(
         {
            message:"Something went wrong"
         }
      )
   }

}

export async function logout(req:Request, res:Response){
   try{
      const sessionId = req.headers["x-session-id"] as string | undefined;

   if(!sessionId){
      return res.status(400).json({
         message:"Missing Session Id"
      })
   }

   await redis.del(`session:${sessionId}`)

   return res.json({
      message:"Logged Out"
   })
   }
   catch(err) {
      console.error("Logout Error:",err)
      return res.status(500).json({
         message:"Something went wrong"
      })
   }
}

export async function profile(req: Request, res: Response) {
    try {
        const sessionId = req.headers["x-session-id"] as string | undefined;
 
        if (!sessionId) {
            return res.status(401).json({ message: "Not authenticated" });
        }
 
        const session = await redis.get(`session:${sessionId}`);
 
        if (!session) {
            return res.status(401).json({ message: "Not authenticated" });
        }
 
        const data = JSON.parse(session) as { userId: number };
 
        const user = await prisma.user.findUnique({
            where: { id: data.userId }
        });
 
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
 
        const { password: _pw, ...safeUser } = user;
 
        return res.json(safeUser);
    } 
    catch (err) {
        console.error("profile error:", err);
        return res.status(500).json({ message: "Something went wrong" });
    } 
}