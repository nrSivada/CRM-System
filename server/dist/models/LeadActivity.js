import mongoose, { Schema } from "mongoose";
const leadActivitySchema = new Schema({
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
    type: {
        type: String,
        enum: ["Call", "Email", "Meeting", "Note"],
        required: true,
    },
    description: {
        type: String,
        required: true,
        trim: true,
    },
    activityDate: {
        type: Date,
        default: Date.now,
        required: true,
    },
}, {
    timestamps: true,
});
const LeadActivity = mongoose.model("LeadActivity", leadActivitySchema);
export default LeadActivity;
