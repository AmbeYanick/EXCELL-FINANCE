import Post from "../models/Post.js";

export const getPublishedPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 9;
    const skip = (page - 1) * limit;
    const filter = { status: "published" };
    if (req.query.category) filter.category = req.query.category;

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .select("title slug excerpt coverImage category tags publishedAt")
        .sort({ publishedAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("author", "name"),
      Post.countDocuments(filter),
    ]);

    res.json({ posts, page, totalPages: Math.ceil(total / limit), totalPosts: total });
  } catch (error) {
    res.status(500).json({ message: "Error fetching posts", error: error.message });
  }
};

export const getPublishedPostBySlug = async (req, res) => {
  try {
    const post = await Post.findOne({ slug: req.params.slug, status: "published" }).populate("author", "name");
    if (!post) return res.status(404).json({ message: "Post not found" });
    res.json(post);
  } catch (error) {
    res.status(500).json({ message: "Error fetching post", error: error.message });
  }
};

export const getAllPostsAdmin = async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 }).populate("author", "name email");
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: "Error fetching posts", error: error.message });
  }
};

export const getPostByIdAdmin = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate("author", "name email");
    if (!post) return res.status(404).json({ message: "Post not found" });
    res.json(post);
  } catch (error) {
    res.status(500).json({ message: "Error fetching post", error: error.message });
  }
};

export const createPost = async (req, res) => {
  try {
    const { title, excerpt, content, coverImage, category, tags, status } = req.body;
    const post = await Post.create({
      title, excerpt, content, coverImage, category, tags,
      status: status || "draft",
      author: req.admin._id,
    });
    res.status(201).json(post);
  } catch (error) {
    res.status(400).json({ message: "Error creating post", error: error.message });
  }
};

export const updatePost = async (req, res) => {
  try {
    const { title, excerpt, content, coverImage, category, tags, status } = req.body;
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    if (title !== undefined) post.title = title;
    if (excerpt !== undefined) post.excerpt = excerpt;
    if (content !== undefined) post.content = content;
    if (coverImage !== undefined) post.coverImage = coverImage;
    if (category !== undefined) post.category = category;
    if (tags !== undefined) post.tags = tags;
    if (status !== undefined) post.status = status;

    await post.save();
    res.json(post);
  } catch (error) {
    res.status(400).json({ message: "Error updating post", error: error.message });
  }
};

export const togglePublishStatus = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    post.status = post.status === "published" ? "draft" : "published";
    await post.save();
    res.json(post);
  } catch (error) {
    res.status(400).json({ message: "Error updating post status", error: error.message });
  }
};

export const deletePost = async (req, res) => {
  try {
    const post = await Post.findByIdAndDelete(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    res.json({ message: "Post deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting post", error: error.message });
  }
};