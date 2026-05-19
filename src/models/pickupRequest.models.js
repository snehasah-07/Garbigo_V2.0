import mongoose from "mongoose";

const pickupRequestSchema = new mongoose.Schema({
  requestor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  pointsToRedeem: {
    type: Number,
    required: true,
    min: 0,
    default: 10
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'scheduled', 'in-progress', 'completed', 'missed', 'cancelled', 'rejected'],
    default: 'pending'
  },
  pickupLocation: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],  // [longitude, latitude]
      required: true
    },
    address: {
      street: {
        type: String,
        required: true
      },
      city: {
        type: String,
        required: true
      },
      state: {
        type: String,
        required: true
      },
      zipCode: {
        type: String,
        required: true
      },
      additionalInfo: String
    }
  },
  scheduledDate: {
    type: Date,
    required: true
  },
  scheduledTimeSlot: {
    type: String,
    enum: ['morning', 'afternoon', 'evening'],
    required: true
  },
  wasteDetails: {
    type: String,
    required: true
  },
  wasteType: {
    type: String,
    enum: ['recyclable', 'organic', 'electronic', 'hazardous', 'mixed', 'general'],
    default: 'general'
  },
  estimatedSize: {
    type: String,
    enum: ['small', 'medium', 'large'],
    required: true
  },
  estimatedWeight: {
    type: Number,
    min: 0
  },
  assignedDriver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedTime: {
    type: Date
  },
  completionDetails: {
    completionTime: Date,
    collectedItems: [{
      wasteCategory: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'WasteCategory'
      },
      quantity: Number
    }],
    notes: String,
    images: [String],
    proofImages: [{
      url: String,
      publicId: String,
      uploadedAt: {
        type: Date,
        default: Date.now
      }
    }]
  },
  missedReason: String,
  rating: {
    stars: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String,
    submittedDate: Date
  },
  cancellationReason: {
    type: String
  },
  rejectionReason: {
    type: String
  },
  notificationsSent: [{
    type: {
      type: String,
      enum: ['confirmation', 'reminder', 'driver_assigned', 'on_the_way', 'completed']
    },
    sentAt: Date
  }]
}, { timestamps: true });

// Index for geospatial queries
pickupRequestSchema.index({ 'pickupLocation': '2dsphere' });

export const PickupRequest = mongoose.model("PickupRequest", pickupRequestSchema);
