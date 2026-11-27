import mongoose, { Schema } from "mongoose";
const customerSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
    },
    phone: {
        type: String,
        trim: true,
    },
    company: {
        type: String,
        trim: true,
    },
    source: {
        type: String,
        required: true,
    },
    lead: {
        type: Schema.Types.ObjectId,
        ref: "Lead",
        required: true,
        unique: true,
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
}, { timestamps: true });
const Customer = mongoose.model("Customer", customerSchema);
export default Customer;
