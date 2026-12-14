import express from "express";
import { loginAdmin, getCurrentAdmin } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();
router.post("/login", loginAdmin);
router.get("/me", protect, getCurrentAdmin);
export default router;