import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  username: user.email.split("@")[0],
});

export function createToken(user) {
  return jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

export async function signUp({ name, email, password }) {
  if (
    !name?.trim() ||
    !/^\S+@\S+\.\S+$/.test(email || "") ||
    (password || "").length < 8
  ) {
    const error = new Error(
      "Add your name, a valid email, and a password of at least 8 characters",
    );
    error.status = 400;
    throw error;
  }
  const user = await User.create({
    name: name.trim(),
    email,
    passwordHash: await bcrypt.hash(password, 12),
  });
  return { token: createToken(user), user: publicUser(user) };
}

export async function logIn({ email, password }) {
  const user = await User.findOne({ email: (email || "").toLowerCase() });
  if (!user || !(await bcrypt.compare(password || "", user.passwordHash))) {
    const error = new Error("Email or password is incorrect");
    error.status = 401;
    throw error;
  }
  return { token: createToken(user), user: publicUser(user) };
}

export const toPublicUser = publicUser;
