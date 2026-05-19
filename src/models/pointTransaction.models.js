import mongoose from "mongoose";

const pointTransactionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['earned', 'redeemed', 'expired', 'bonus', 'adjustment'],
    required: true
  },
  points: {
    type: Number,
    required: true
  },
  balanceAfter: {
    type: Number,
    required: true
  },
  source: {
    type: String,
    enum: ['collection', 'pickup', 'admin', 'system', 'referral', 'promotion'],
    required: true
  },
  description: {
    type: String,
    required: true
  },
  referenceId: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'referenceModel'
  },
  referenceModel: {
    type: String,
    enum: ['Collection', 'PickupRequest', 'User', 'Promotion', 'RewardCatalog']
  },
  expiryDate: {
    type: Date
  },
  issuedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, { timestamps: true });

pointTransactionSchema.index(
  { user: 1, source: 1, referenceModel: 1, referenceId: 1, type: 1 },
  {
    unique: true,
    partialFilterExpression: {
      source: 'pickup',
      referenceModel: 'PickupRequest',
      type: 'earned',
      referenceId: { $exists: true }
    }
  }
);

export const PointTransaction = mongoose.model("PointTransaction", pointTransactionSchema);
