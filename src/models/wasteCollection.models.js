import mongoose from "mongoose";

const collectionSchema = new mongoose.Schema({
  collector: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  collectionItems: [{
    wasteCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'WasteCategory',
      required: true
    },
    quantity: {
      type: Number,  // in kilograms
      required: true,
      min: 0.1
    },
    pointsEarned: {
      type: Number,
      required: true,
      min: 0
    }
  }],
  totalWeight: {
    type: Number,  // total weight in kg
    required: true,
    min: 0.1
  },
  totalPoints: {
    type: Number,
    required: true,
    min: 0
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],  // [longitude, latitude]
      required: true
    },
    address: String
  },
  images: [{
    url: {
      type: String,
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  verificationStatus: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'pending'
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  verificationDate: {
    type: Date
  },
  verificationNotes: {
    type: String
  },
  rejectionReason: {
    type: String
  }
}, { timestamps: true });

// Index for geospatial queries
collectionSchema.index({ location: '2dsphere' });

export const Collection = mongoose.model("Collection", collectionSchema);