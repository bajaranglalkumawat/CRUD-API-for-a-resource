import express from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/product.controller.js';

const router = express.Router();

// Base routes: /api/products
router.route('/')
  .get(getProducts)
  .post(createProduct);

// ID-based routes: /api/products/:id
router.route('/:id')
  .get(getProductById)
  .put(updateProduct)
  .patch(updateProduct)
  .delete(deleteProduct);

export default router;
