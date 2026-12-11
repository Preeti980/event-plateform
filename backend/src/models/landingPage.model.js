
const mongoose = require("mongoose");

// Reusable landing page section schema
const landingPageSectionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: [
        "heading",
        "paragraph",
        "image",
        "agenda",
        "speakers",
        "custom",
      ],
      required: true,
    },

    content: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    order: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    _id: true,
  }
);

// Landing page schema
const landingPageSchema = new mongoose.Schema(
  {
    // Organization that owns the landing page
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },

    // Event associated with this landing page
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      unique: true,
    },

    // Selected landing page template
    template: {
      type: String,
      required: true,
      default: "default",
    },

    // Landing page title
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    // Editable page sections
    sections: {
      type: [landingPageSectionSchema],
      default: [],
    },

    // Page appearance settings
    theme: {
      primaryColor: {
        type: String,
        default: "#2563eb",
      },

      backgroundColor: {
        type: String,
        default: "#ffffff",
      },

      fontFamily: {
        type: String,
        default: "Arial",
      },
    },

    // Publication status
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
    },
  },
  {
    timestamps: true,
  }
);

const LandingPage = mongoose.model(
  "LandingPage",
  landingPageSchema
);

module.exports = LandingPage;
