import mongoose, { Schema } from "mongoose";
const followUpSchema = new Schema({
    lead: {
        type: Schema.Types.ObjectId,
        ref: "Lead",
        required: true,
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    title: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        trim: true,
        default: "",
    },
    dueAt: {
        type: Date,
        required: true,
    },
    status: {
        type: String,
        enum: ["Pending", "Completed"],
        default: "Pending",
    },
    completedAt: {
        type: Date,
    },
}, {
    timestamps: true,
});
const FollowUp = mongoose.model("FollowUp", followUpSchema);
export default FollowUp;
