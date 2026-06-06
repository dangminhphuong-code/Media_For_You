import crypto from "node:crypto";
import bcrypt from "bcryptjs";

import { mapUser } from "./userRepository.js";

function createError(message, code) {
  const error = new Error(message);
  error.code = code;
  return error;
}

function normalizeEmail(email) {
  return String(email ?? "").trim().toLowerCase();
}

export function createUserService(userRepository) {
  return {
    async register({ full_name, email, password }) {
      const cleanName = String(full_name ?? "").trim();
      const cleanEmail = normalizeEmail(email);
      const cleanPassword = String(password ?? "");

      if (!cleanName || !cleanEmail || !cleanPassword) {
        throw createError("Full name, email and password are required", "INVALID_ARGUMENT");
      }

      const existing = await userRepository.findByEmailWithPassword(cleanEmail);
      if (existing) {
        throw createError("Email already exists", "ALREADY_EXISTS");
      }

      return userRepository.create({
        id: crypto.randomUUID(),
        full_name: cleanName,
        email: cleanEmail,
        password_hash: bcrypt.hashSync(cleanPassword, 10)
      });
    },

    async authenticate({ email, password }) {
      const user = await userRepository.findByEmailWithPassword(normalizeEmail(email));
      if (!user || !bcrypt.compareSync(String(password ?? ""), user.password_hash)) {
        return { success: false, user: null, message: "Invalid email or password" };
      }

      return { success: true, user: mapUser(user), message: "Authenticated" };
    },

    async getUser(id) {
      const user = await userRepository.findById(String(id ?? "").trim());
      if (!user) {
        throw createError("User not found", "NOT_FOUND");
      }
      return user;
    }
  };
}
