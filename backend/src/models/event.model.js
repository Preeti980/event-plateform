const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    // Organization that owns this event
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },

    // Basic event details
    name: {
      type: String,
      required: [true, "Event name is required"],
      trim: true,
      minlength: [3, "Event name must be at least 3 characters"],
      maxlength: [150, "Event name cannot exceed 150 characters"],
    },

    description: {
      type: String,
      required: [true, "Event description is required"],
      trim: true,
      maxlength: [5000, "Description cannot exceed 5000 characters"],
    },

    category: {
      type: String,
      required: [true, "Event category is required"],
      trim: true,
    },

    // Event date and time
    eventDate: {
      type: Date,
      required: [true, "Event date is required"],
    },

    startTime: {
      type: String,
      required: [true, "Start time is required"],
    },

    endTime: {
      type: String,
      required: [true, "End time is required"],
    },

    // Online or offline event
    mode: {
      type: String,
      enum: ["online", "offline"],
      required: [true, "Event mode is required"],
    },

    venue: {
      type: String,
      trim: true,
      default: "",
    },

    // Organizer contact information for this event
    organizerName: {
      type: String,
      required: [true, "Organizer name is required"],
      trim: true,
    },

    organizerEmail: {
      type: String,
      required: [true, "Organizer email is required"],
      trim: true,
      lowercase: true,
    },

    organizerPhone: {
      type: String,
      required: [true, "Organizer phone is required"],
      trim: true,
    },

    // Event media
    banner: {
      type: String,
      default: null,
    },

    logo: {
      type: String,
      default: null,
    },

    // Initial event lifecycle status
    status: {
      type: String,
      enum: ["draft", "published", "cancelled"],
      default: "draft",
    },
    registrationStatus: {
      type: String,
      enum: ["open", "closed"],
      default: "open",
    },
  },
  {
    timestamps: true,
  },
);

const Event = mongoose.model("Event", eventSchema);

module.exports = Event;
