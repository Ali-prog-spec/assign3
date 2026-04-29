import mongoose from "mongoose"

const LeadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: String,
    phone: String,
    propertyInterest: String,
    budget: { type: Number, required: true },

    status: {
      type: String,
      enum: ["New", "Contacted", "Closed"],
      default: "New"
    },

    notes: String,

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    score: {
      type: String,
      enum: ["High", "Medium", "Low"]
    },

    followUpDate: Date
  },
  { timestamps: true }
)


// 🔥 AUTO SCORING (VERY IMPORTANT FOR MARKS)
LeadSchema.pre("save", function () {
  if (this.budget > 20000000) {
    this.score = "High"
  } else if (this.budget >= 10000000) {
    this.score = "Medium"
  } else {
    this.score = "Low"
  }
})

export default mongoose.models.Lead || mongoose.model("Lead", LeadSchema)