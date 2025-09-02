import mongoose from 'mongoose';

const EnquirySchema = new mongoose.Schema({
  property: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: [true, 'Property reference is required']
  },
  enquirer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Enquirer reference is required']
  },
  propertyOwner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Property owner reference is required']
  },
  message: {
    type: String,
    required: [true, 'Enquiry message is required'],
    maxlength: [500, 'Message cannot be more than 500 characters']
  },
  contactMethod: {
    type: String,
    enum: ['email', 'phone', 'both'],
    default: 'email'
  },
  status: {
    type: String,
    enum: ['pending', 'responded', 'closed'],
    default: 'pending'
  },
  response: {
    message: String,
    respondedAt: Date,
    respondedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  }
}, {
  timestamps: true
});

// Indexes for better query performance
EnquirySchema.index({ property: 1 });
EnquirySchema.index({ enquirer: 1 });
EnquirySchema.index({ propertyOwner: 1 });
EnquirySchema.index({ status: 1 });
EnquirySchema.index({ createdAt: -1 });

export default mongoose.models.Enquiry || mongoose.model('Enquiry', EnquirySchema);
