import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
  username: { type: String, required: true },
  text: { type: String, required: true, maxlength: 1000 },
  createdAt: { type: Date, default: Date.now },
});

const postSchema = new mongoose.Schema(
  {
    username: { type: String, required: true },
    authorName: { type: String, required: true },
    text: { type: String, default: "", maxlength: 2000 },
    image: { type: String, default: "" },
    likes: { type: [String], default: [] },
    comments: { type: [commentSchema], default: [] },
  },
  { timestamps: true },
);

export const Post = mongoose.model("Post", postSchema);
