const mongoose = require('mongoose');

const opportunitySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true
    },

    category: {
      type: String,
      required: true
    },

    location: {
      type: String,
      required: true
    },

    date: {
      type: Date,
      required: true
    },

    requiredVolunteers: {
      type: Number,
      required: true
    },

    skillsRequired: {
      type: [String],
      default: []
    },

    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    applicants: [
      {
        volunteer: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User'
        },
    
        status: {
          type: String,
          enum: ['pending', 'accepted', 'rejected'],
          default: 'pending'
        },
    
        appliedAt: {
          type: Date,
          default: Date.now
        
        },


        volunteerHours: {
          type: Number,
          default: 0
        },
        
        attendanceConfirmed: {
          type: Boolean,
          default: false
        }



      }
    ],

    status: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  'Opportunity',
  opportunitySchema
);