
import { Router } from 'express';
import auth from '../middleware/auth.js';

import {
    createProductController,
    deleteProductDetails,
    getProductByCategory,
    getProductByCategoryAndSubCategory,
    getProductController,
    getProductDetails,
    searchProduct,
    updateProductDetails,
    getProductsByPincodeController
} from '../controllers/product.controller.js';

const productRouter = Router();

// Create product
productRouter.post("/create", auth, createProductController);

// Get products
productRouter.post('/get', getProductController);

// Get products by category
productRouter.post("/get-product-by-category", getProductByCategory);

// Get products by category and subcategory
productRouter.post(
    '/get-product-by-category-and-subcategory',
    getProductByCategoryAndSubCategory
);

// Get product details
productRouter.post('/get-product-details', getProductDetails);

// Get products based on selected address pincode
productRouter.post(
    '/get-products-by-pincode',
    auth,
    getProductsByPincodeController
);

// Update product
productRouter.put('/update-product-details', auth, updateProductDetails);

// Delete product
productRouter.delete('/delete-product', auth, deleteProductDetails);

// Search product
productRouter.post('/search-product', searchProduct);

export default productRouter;
