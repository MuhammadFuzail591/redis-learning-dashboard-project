import { Router } from "express";
import { createActivity, getActivities } from "../controllers/activity.controller";

const router = Router();

router.post("/",createActivity)
router.get("/", getActivities)

export default router;


