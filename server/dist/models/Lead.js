import mongoose, { Schema } from "mongoose";
const leadSchema = new Schema({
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
        enum: [
            "Website",
            "Referral",
            "Social Media",
            "Advertisement",
            "Other",
        ],
        required: true,
    },
    status: {
        type: String,
        enum: [
            "New",
            "Contacted",
            "Qualified",
            "Converted",
            "Lost",
        ],
        default: "New",
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    isDeleted: {
        type: Boolean,
        default: false,
    },
}, {
    timestamps: true,
});
const Lead = mongoose.model("Lead", leadSchema);
export default Lead;
