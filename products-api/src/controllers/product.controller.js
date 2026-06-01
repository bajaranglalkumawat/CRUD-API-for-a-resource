import Product from '../models/product.model.js';
import logger from '../config/logger.js';

/**
 * @desc    Get all products
 * @route   GET /api/products
 * @access  Public
 */
export const getProducts = async (req, res, next) => {
  try {
    const { category, search, page = 1, limit = 10, sortBy = 'createdAt', order = 'desc' } = req.query;

    // Build query filter
    const query = {};

    if (category) {
      query.category = category;
    }

    if (search) {
      // Case-insensitive search on product name
      query.name = { $regex: search, $options: 'i' };
    }

    // Pagination calculations
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Sorting
    const sortOrder = order === 'asc' ? 1 : -1;
    const sortQuery = { [sortBy]: sortOrder };

    // Execute queries in parallel
    const [products, total] = await Promise.all([
      Product.find(query).sort(sortQuery).skip(skip).limit(limitNum),
      Product.countDocuments(query),
    ]);

    const totalPages = Math.ceil(total / limitNum);

    logger.info(`Fetched ${products.length} products (Page: ${pageNum}/${totalPages || 1}, Total: ${total})`);

    res.status(200).json({
      success: true,
      count: products.length,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
      data: products,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single product by ID
 * @route   GET /api/products/:id
 * @access  Public
 */
export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      const err = new Error(`Product not found with id: ${req.params.id}`);
      err.statusCode = 404;
      return next(err);
    }

    logger.info(`Fetched product: ${product.name} (ID: ${product._id})`);

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new product
 * @route   POST /api/products
 * @access  Public
 */
export const createProduct = async (req, res, next) => {
  try {
    // Creating using schema model
    const newProduct = new Product(req.body);
    const savedProduct = await newProduct.save();

    logger.info(`Successfully created product: ${savedProduct.name} (SKU: ${savedProduct.sku})`);

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: savedProduct,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a product (Full or Partial)
 * @route   PUT/PATCH /api/products/:id
 * @access  Public
 */
export const updateProduct = async (req, res, next) => {
  try {
    // If it's a PUT request, we should validate that the required fields are present
    // However, findByIdAndUpdate normally only runs validators on fields present in the update object.
    // To make PUT strict, we could check for required fields, but since both routes use this,
    // we'll run update validators which Mongoose supports natively.
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true, // Returns the updated document instead of original
        runValidators: true, // Run schema validation on updates
      }
    );

    if (!product) {
      const err = new Error(`Product not found with id: ${req.params.id}`);
      err.statusCode = 404;
      return next(err);
    }

    logger.info(`Successfully updated product: ${product.name} (ID: ${product._id})`);

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a product
 * @route   DELETE /api/products/:id
 * @access  Public
 */
export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      const err = new Error(`Product not found with id: ${req.params.id}`);
      err.statusCode = 404;
      return next(err);
    }

    logger.info(`Successfully deleted product: ${product.name} (ID: ${product._id})`);

    res.status(200).json({
      success: true,
      message: `Product '${product.name}' was successfully deleted`,
      deletedId: product._id,
    });
  } catch (error) {
    next(error);
  }
};
