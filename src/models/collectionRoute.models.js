import mongoose from "mongoose";

const collectionRouteSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  district: String,
  zone: String,
  points: [{
    address: String,
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true
      }
    },
    estimatedWasteVolume: Number,
    collectionFrequency: {
      type: String,
      enum: ['daily', 'weekly', 'biweekly', 'monthly']
    },
   }],
  scheduledDays: [{
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  }],
  assignedCollectors: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'WasteCollector'
  }],
  assignedVehicle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle'
  },
  estimatedDuration: Number, // in minutes
  totalDistance: Number, // in kilometers
  isActive: {
    type: Boolean,
    default: true
  }
}, {timestamps: true});

// Index for geospatial queries
collectionRouteSchema.index({ 'points.location': '2dsphere' });

export const CollectionRoute = mongoose.model("CollectionRoute", collectionRouteSchema);