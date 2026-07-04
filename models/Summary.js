import mongoose from "mongoose";

const summarySchema = new mongoose.Schema(
  {
    meetingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Meeting",
      required: true,
    },

    transcript: {
      type: String,
      default: "",
    },

    summary: {
      type: String,
      default: "",
    },

    actionItems: [
      {
        task: String,
        assignedTo: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Summary", summarySchema);
