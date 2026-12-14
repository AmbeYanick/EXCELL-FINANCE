import express from "express";
import {
  getAllPostsAdmin, getPostByIdAdmin, createPost, updatePost, togglePublishStatus, deletePost,
} from "../controllers/postController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();
router.use(protect);
router.get("/", getAllPostsAdmin);
router.get("/:id", getPostByIdAdmin);
router.post("/", createPost);
router.put("/:id", updatePost);
router.patch("/:id/publish", togglePublishStatus);
router.delete("/:id", deletePost);
export default router;