import { Router } from "express";
import {
    register,
    login,
    logout,
    profile
} from "../controllers/auth.controller";
import { rateLimiter } from "../middlewares/rateLimiter.middleware";

const router = Router();

router.post("/register", register);
router.post("/login", rateLimiter, login);
router.post("/logout", logout);
router.get("/profile",profile);


export default router;