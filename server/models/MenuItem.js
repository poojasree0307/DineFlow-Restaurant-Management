const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true,
      minlength: [2, 'Item name must be at least 2 characters'],
      maxlength: [120, 'Item name cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [600, 'Description cannot exceed 600 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'Starters',
        'Main Course',
        'Pasta',
        'Pizza',
        'Burgers',
        'Desserts',
        'Beverages',
        'Special Offers',
      ],
      default: 'Main Course',
    },
    image: {
      type: String,
      default: '',
    },
    ingredients: {
      type: [String],
      default: [],
    },
    availability: {
      type: Boolean,
      default: true,
    },
    preparationTime: {
      type: Number,
      min: [1, 'Preparation time must be at least 1 minute'],
      default: 20,
    },
    rating: {
      type: Number,
      min: [0, 'Rating cannot be below 0'],
      max: [5, 'Rating cannot exceed 5'],
      default: 0,
    },
  },
  { timestamps: true }
);

menuItemSchema.index({ name: 'text', description: 'text', category: 'text' });

module.exports = mongoose.model('MenuItem', menuItemSchema);
