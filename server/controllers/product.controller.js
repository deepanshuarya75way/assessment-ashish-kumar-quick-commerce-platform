
import AddressModel from "../models/address.model.js";
import UserModel from "../models/user.model.js";
import ProductModel from "../models/product.model.js";

export const createProductController = async (request, response) => {
    try {
        const {
            name,
            image,
            category,
            subCategory,
            unit,
            stock,
            price,
            discount,
            description,
            more_details,
        } = request.body;

        // Get vendor/user ID from authentication middleware
        const userId = request.userId;

        if (!userId) {
            return response.status(401).json({
                message: "User authentication required",
                error: true,
                success: false
            });
        }

        if (
            !name ||
            !image?.[0] ||
            !category?.[0] ||
            !subCategory?.[0] ||
            !unit ||
            price == null ||
            !description
        ) {
            return response.status(400).json({
                message: "Enter required fields",
                error: true,
                success: false
            });
        }

        const product = new ProductModel({
            name,
            image,
            category,
            subCategory,
            unit,
            stock,
            price,
            discount,
            description,
            more_details,

            // Save product owner
            userId: userId
        });

        const saveProduct = await product.save();

        return response.json({
            message: "Product Created Successfully",
            data: saveProduct,
            error: false,
            success: true
        });

    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        });
    }
};


export const getProductController = async (request, response) => {
    try {

        let { page, limit, search } = request.body

        if (!page) {
            page = 1
        }

        if (!limit) {
            limit = 10
        }

        const query = search ? {
            $or: [
                { name: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } }
            ]
        } : {}

        const skip = (page - 1) * limit

        const [data, totalCount] = await Promise.all([
            ProductModel.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('category subCategory'),
            ProductModel.countDocuments(query)
        ])

        return response.json({
            message: "Product data",
            error: false,
            success: true,
            totalCount: totalCount,
            totalNoPage: Math.ceil(totalCount / limit),
            data: data
        })
    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}

export const getProductByCategory = async (request, response) => {
    try {
        const { id } = request.body

        if (!id) {
            return response.status(400).json({
                message: "provide category id",
                error: true,
                success: false
            })
        }

        const product = await ProductModel.find({
            category: { $in: id }
        }).limit(15)

        return response.json({
            message: "category product list",
            data: product,
            error: false,
            success: true
        })
    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}

export const getProductByCategoryAndSubCategory = async (request, response) => {
    try {
       const {
    categoryId,
    subCategoryId,
    page = 1,
    limit = 10
} = request.body;

        //         console.log("BODY 👉", request.body);
        // console.log("categoryId 👉", categoryId, typeof categoryId);
        // console.log("subCategoryId 👉", subCategoryId, typeof subCategoryId);


        if (!categoryId || !subCategoryId) {
            return response.status(400).json({
                message: "Provide categoryId and subCategoryId",
                error: true,
                success: false
            })
        }

        if (!page) {
            page = 1
        }

        if (!limit) {
            limit = 10
        }

        const query = {
            category: { $in: categoryId },
            subCategory: { $in: subCategoryId }
        }
        // const query = {
        //     category: categoryId,
        //     subCategory: subCategoryId
        // }


        const skip = (page - 1) * limit

        const [data, dataCount] = await Promise.all([
            ProductModel.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
            ProductModel.countDocuments(query)
        ])

        return response.json({
            message: "Product list",
            data: data,
            totalCount: dataCount,
            page: page,
            limit: limit,
            success: true,
            error: false
        })

    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}

export const getProductDetails = async (request, response) => {
    try {
        const { productId } = request.body

        const product = await ProductModel.findOne({ _id: productId })


        return response.json({
            message: "product details",
            data: product,
            error: false,
            success: true
        })

    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}

//update product
export const updateProductDetails = async (request, response) => {
    try {
        const { _id } = request.body

        if (!_id) {
            return response.status(400).json({
                message: "provide product _id",
                error: true,
                success: false
            })
        }

        const updateProduct = await ProductModel.updateOne({ _id: _id }, {
            ...request.body
        })

        return response.json({
            message: "updated successfully",
            data: updateProduct,
            error: false,
            success: true
        })

    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}

//delete product
export const deleteProductDetails = async (request, response) => {
    try {
        const { _id } = request.body

        if (!_id) {
            return response.status(400).json({
                message: "provide _id ",
                error: true,
                success: false
            })
        }

        const deleteProduct = await ProductModel.deleteOne({ _id: _id })

        return response.json({
            message: "Delete successfully",
            error: false,
            success: true,
            data: deleteProduct
        })
    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}

//search product
export const searchProduct = async (request, response) => {
    try {
        let { search, page, limit } = request.body

        if (!page) {
            page = 1
        }
        if (!limit) {
            limit = 10
        }

        const query = search ? {
            $or: [
                { name: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } }
            ]
        } : {}

        const skip = (page - 1) * limit

        const [data, dataCount] = await Promise.all([
            ProductModel.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('category subCategory'),
            ProductModel.countDocuments(query)
        ])

        return response.json({
            message: "Product data",
            error: false,
            success: true,
            data: data,
            totalCount: dataCount,
            totalPage: Math.ceil(dataCount / limit),
            page: page,
            limit: limit
        })


    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}


export const getProductsByPincodeController = async (request, response) => {
    try {
        const userId = request.userId;

        const {
            addressId,
            categoryId,
            subCategoryId,
            page = 1,
            limit = 10,
            search
        } = request.body;

        // Validate authentication
        if (!userId) {
            return response.status(401).json({
                message: "Authentication required",
                error: true,
                success: false
            });
        }

        // Validate selected address
        if (!addressId) {
            return response.status(400).json({
                message: "Please select an address",
                error: true,
                success: false
            });
        }

        // Find the customer's active address
        const selectedAddress = await AddressModel.findOne({
            _id: addressId,
            userId,
            status: true
        });

        if (!selectedAddress) {
            return response.status(404).json({
                message: "Address not found",
                error: true,
                success: false
            });
        }

        const pincode = String(selectedAddress.pincode).trim();

        // Find users having an active address in this pincode
        const matchingAddresses = await AddressModel.distinct("userId", {
            pincode,
            status: true
        });

        const activeUsers = await UserModel.distinct("_id", {
            _id: { $in: matchingAddresses },
            status: "Active"
        });

        // Base product query
        const query = {
            userId: { $in: activeUsers },
            publish: true
        };

        // Category filter
        if (categoryId) {
            query.category = categoryId;
        }

        // Subcategory filter
        if (subCategoryId) {
            query.subCategory = subCategoryId;
        }

        // Search filter
        if (search?.trim()) {
            const safeSearch = search.trim().replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            query.$or = [
                { name: { $regex: safeSearch, $options: "i" } },
                { description: { $regex: safeSearch, $options: "i" } }
            ];
        }

        // Pagination
        const currentPage = Math.max(1, Number(page) || 1);
        const pageLimit = Math.min(50, Math.max(1, Number(limit) || 10));
        const skip = (currentPage - 1) * pageLimit;

        const [products, totalCount] = await Promise.all([
            ProductModel.find(query)
                .populate("category subCategory")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageLimit),

            ProductModel.countDocuments(query)
        ]);

        return response.status(200).json({
            message: "Products fetched successfully",
            success: true,
            error: false,
            pincode,
            totalCount,
            totalPages: Math.ceil(totalCount / pageLimit),
            currentPage,
            limit: pageLimit,
            data: products
        });

    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        });
    }
};
