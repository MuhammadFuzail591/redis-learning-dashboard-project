import { prisma } from "./config/prisma";

const users = await prisma.user.findMany()

console.log(users)