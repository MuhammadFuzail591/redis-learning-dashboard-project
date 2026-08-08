import { prisma } from "../config/prisma";
import { redis } from "../config/redis";

const CACHE_KEY = "dashboard:stats";
const CACHE_TTL = 60;

export async function buildDashboard() {
    const [
        totalUsers,
        totalActivities,
        latestUsers,
        topUsers
    ] = await Promise.all([
        prisma.user.count(),

        prisma.activity.count(),

        prisma.user.findMany({
            take: 5,
            orderBy: {
                createdAt: "desc"
            },
            omit:{
               password:true
            }
        }),

        prisma.user.findMany({
            take: 5,
            orderBy: {
                points: "desc"
            },
            omit:{
               password:true
            }
        })
    ]);

    return {
        totalUsers,
        totalActivities,
        latestUsers,
        topUsers
    };
}

export async function cacheDashboard() {
    const dashboard = await buildDashboard();

    await redis.set(
        CACHE_KEY,
        JSON.stringify(dashboard),
        "EX",
        CACHE_TTL
    );

    return dashboard;
}

export async function warmDashboardCache() {

    await cacheDashboard();

    console.log("Dashboard cache warmed");
}