import express from "express";
import { getPublishedPosts, getPublishedPostBySlug } from "../controllers/postController.js";

const router = express.Router();
router.get("/", getPublishedPosts);
router.get("/:slug", getPublishedPostBySlug);
export default router;