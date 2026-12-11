const mongoose = require("mongoose");

const attendeeRegistrationSchema = new mongoose.Schema(
  {
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    ticketCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TicketCategory",
      required: true,
    },
    answers: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    status: {
      type: String,
      enum: ["confirmed", "cancelled"],
      default: "confirmed",
    },
    checkedIn: {
      type: Boolean,
      default: false,
    },
    checkedInAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

attendeeRegistrationSchema.index({ event: 1, createdAt: -1 });
attendeeRegistrationSchema.index({ ticketCategory: 1, status: 1 });
attendeeRegistrationSchema.index({ event: 1, checkedIn: 1 });

module.exports = mongoose.model(
  "AttendeeRegistration",
  attendeeRegistrationSchema
);