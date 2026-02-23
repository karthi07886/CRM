import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: false }, // Optional for OAuth users
  phone: { type: String },
  role: { type: String, enum: ['admin', 'sales', 'manager'], default: 'sales' },
  provider: { type: String, default: 'local' }, // 'local', 'google', 'linkedin'
  googleId: { type: String },
  linkedinId: { type: String },
  profilePicture: { type: String }
}, { timestamps: true });

export default mongoose.model("User", userSchema);
