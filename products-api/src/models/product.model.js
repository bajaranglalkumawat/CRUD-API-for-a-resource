import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      unique: true,
      maxlength: [100, 'Product name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
      maxlength: [1000, 'Product description cannot exceed 1000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price cannot be negative'],
    },
    category: {
      type: String,
      required: [true, 'Product category is required'],
      trim: true,
      enum: {
        values: ['Electronics', 'Clothing', 'Books', 'Home & Kitchen', 'Beauty', 'Sports & Outdoors', 'Other'],
        message: '{VALUE} is not a supported product category',
      },
    },
    stock: {
      type: Number,
      required: [true, 'Product stock quantity is required'],
      min: [0, 'Stock cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Stock must be an integer value',
      },
      default: 0,
    },
    sku: {
      type: String,
      required: [true, 'Product SKU (Stock Keeping Unit) is required'],
      unique: true,
      trim: true,
      validate: {
        validator: function (v) {
          // Format pattern: 3 uppercase letters - 5 digits - 3 uppercase letters (e.g. ELE-10023-WES)
          return /^[A-Z0-9]{3}-\d{5}-[A-Z0-9]{3}$/i.test(v);
        },
        message: (props) => `${props.value} is not a valid SKU! Format must be XXX-YYYYY-ZZZ (e.g., PRD-12345-ABC)`,
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // Automatically manages createdAt and updatedAt fields
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Pre-save middleware to ensure SKU is always stored in uppercase
productSchema.pre('save', function (next) {
  if (this.sku) {
    this.sku = this.sku.toUpperCase();
  }
  next();
});

// Pre-update middleware to ensure SKU is uppercase on update too
productSchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate();
  if (update && update.sku) {
    update.sku = update.sku.toUpperCase();
  }
  next();
});

const Product = mongoose.model('Product', productSchema);

export default Product;
