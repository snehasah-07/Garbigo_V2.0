import mongoose from "mongoose";
const { Schema } = mongoose;

// Define the waste type as a sub-schema
const wasteTypeSchema = new Schema({
  name: {
    type: String,
    required: [true, 'Waste type name is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true
  },
  imageUrl: {
    type: String,
    trim: true,
    validate: {
      validator: function(v) {
        return !v || /^https?:\/\/.+/i.test(v);
      },
      message: 'Image URL must be a valid URL'
    }
  },
  points: {
    type: Number,
    required: [true, 'Points value is required'],
    min: [0, 'Points cannot be negative']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  weight: {
    average: {
      type: Number,
      min: [0, 'Weight cannot be negative'],
      comment: 'Average weight in grams'
    },
    unit: {
      type: String,
      default: 'g',
      enum: ['g', 'kg']
    }
  },
  recyclability: {
    type: Number,
    min: 0,
    max: 100,
    comment: 'Percentage indicating how recyclable this waste type is'
  },
  commonBrands: [{
    type: String,
    trim: true
  }],
  decompositionTime: {
    value: Number,
    unit: {
      type: String,
      enum: ['days', 'months', 'years']
    }
  }
}, { timestamps: true });

// Main waste category schema that includes waste types
const wasteCategorySchema = new Schema({
  name: {
    type: String,
    required: [true, 'Category name is required'],
    unique: true,
    trim: true
  },
  type: {
    type: String,
    required: true,
    enum: ['Recyclable', 'Organic', 'Electronic', 'Hazardous', 'Other'],
    default: 'Other'
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true
  },
  pointsPerKg: {
    type: Number,
    required: [true, 'Points per kg is required'],
    min: [0, 'Points cannot be negative']
  },
  icon: {
    type: String,
    trim: true
  },
  color: {
    type: String,
    default: "#4CAF50",
    trim: true,
    validate: {
      validator: function(v) {
        return /^#([0-9A-F]{3}){1,2}$/i.test(v);
      },
      message: 'Color must be a valid hex code'
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  requiresVerification: {
    type: Boolean,
    default: false
  },
  examples: [{
    type: String,
    trim: true
  }],
  handlingInstructions: {
    type: String,
    trim: true
  },
  disposalMethod: {
    type: String,
    trim: true,
    enum: ['Recycle', 'Compost', 'Special Processing', 'Landfill', 'Incineration']
  },
  environmentalImpact: {
    type: String,
    trim: true
  },
  // Embed waste types directly in the category
  wasteTypes: [wasteTypeSchema]
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual to get routes that accept this waste category
wasteCategorySchema.virtual('collectionRoutes', {
  ref: 'CollectionRoute',
  localField: '_id',
  foreignField: 'acceptedWasteCategories'
});

// Index for efficient queries
wasteCategorySchema.index({ name: 1 }, { unique: true });
wasteCategorySchema.index({ 'wasteTypes.name': 1 });
wasteCategorySchema.index({ isActive: 1 });

// Static methods
wasteCategorySchema.statics.findActive = function() {
  return this.find({ isActive: true });
};

wasteCategorySchema.statics.findByWasteTypeName = function(typeName) {
  return this.find({ 'wasteTypes.name': typeName });
};

// Instance methods
wasteCategorySchema.methods.findWasteType = function(typeName) {
  return this.wasteTypes.find(type => type.name === typeName);
};

wasteCategorySchema.methods.addWasteType = function(wasteTypeData) {
  this.wasteTypes.push(wasteTypeData);
  return this.save();
};

export const WasteCategory = mongoose.model("WasteCategory", wasteCategorySchema);