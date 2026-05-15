const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true
    },

    password: {
      type: String,
      required: true,
      minlength: 6
    },

    role: {
      type: String,
      enum: ['volunteer', 'organization'],
      required: true
    },

    phone: {
      type: String
    },

    skills: {
      type: [String],
      default: []
    },

    bio: {
      type: String,
      default: ''
    },

    organizationName: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);








// userSchema.pre('save', async function (next) {

//     // Only hash if password modified
//     if (!this.isModified('password')) {
//       return next();
//     }
  
//     // Generate salt
//     const salt = await bcrypt.genSalt(10);
  
//     // Hash password
//     this.password = await bcrypt.hash(this.password, salt);
  
//     next();
//   });





  userSchema.pre('save', async function () {

    if (!this.isModified('password')) {
      return;
    }
  
    const salt = await bcrypt.genSalt(10);
  
    this.password = await bcrypt.hash(this.password, salt);
  });




module.exports = mongoose.model('User', userSchema);