import mongoose from "mongoose";
import slugify from "slugify";

const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Title is required"], trim: true, maxlength: 180 },
    slug: { type: String, unique: true, lowercase: true, index: true },
    excerpt: { type: String, required: [true, "Excerpt is required"], trim: true, maxlength: 300 },
    content: { type: String, required: [true, "Content is required"] },
    coverImage: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    category: { type: String, required: [true, "Category is required"], trim: true },
    tags: { type: [String], default: [] },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "Admin", required: true },
    publishedAt: { type: Date },
  },
  { timestamps: true }
);

postSchema.pre("validate", async function () {
  if (!this.isModified("title") && this.slug) return;

  const baseSlug = slugify(this.title, { lower: true, strict: true });
  let slug = baseSlug;
  let counter = 1;

  const Post = mongoose.model("Post");
  while (await Post.findOne({ slug, _id: { $ne: this._id } })) {
    slug = `${baseSlug}-${counter}`;
    counter += 1;
  }

  this.slug = slug;
});

postSchema.pre("save", function () {
  if (this.isModified("status") && this.status === "published" && !this.publishedAt) {
    this.publishedAt = new Date();
  }
});

postSchema.index({ status: 1, publishedAt: -1 });
postSchema.index({ category: 1 });

const Post = mongoose.model("Post", postSchema);
export default Post;