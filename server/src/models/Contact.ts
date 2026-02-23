import mongoose from "mongoose";

const contactSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    subject: { type: String },
    message: { type: String, required: true },
    company: { type: String },
    status: {
        type: String,
        enum: ['new', 'contacted', 'qualified', 'converted', 'closed'],
        default: 'new'
    },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

export default mongoose.model("Contact", contactSchema);
