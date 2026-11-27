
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

        // Get authenticated user ID
        const userId = request.userId;

        if (!userId) {
            return response.status(401).json({
                message: "Authentication required",
                error: true,
                success: false
            });
        }

        // Verify that the logged-in user is an ADMIN
        const admin = await UserModel.findById(userId).select("role status");

        if (!admin || admin.role !== "ADMIN" || admin.status !== "Active") {
            return response.status(403).json({
                message: "Only active admins can create products",
                error: true,
                success: false
            });
        }

        // Validate required fields
        if (
            !name?.trim() ||
            !Array.isArray(image) ||
            !image.length ||
            !Array.isArray(category) ||
            !category.length ||
            !Array.isArray(subCategory) ||
            !subCategory.length ||
            !unit ||
            price == null ||
            !description?.trim()
        ) {
            return response.status(400).json({
                message: "Please enter all required product fields",
                error: true,
                success: false
            });
        }

        // Create product with ADMIN as owner
        const product = new ProductModel({
            name: name.trim(),
            image,
            category,
            subCategory,
            unit,
            stock: stock ?? 0,
            price,
            discount: discount ?? 0,
            description,
            more_details,
            userId: admin._id
        });

        const savedProduct = await product.save();

        return response.status(201).json({
            message: "Product created successfully",
            data: savedProduct,
            error: false,
            success: true
        });

    } catch (error) {
        console.error("Create Product Error:", error);

        return response.status(500).json({
            message: error.message || "Internal server error",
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
            limit = 20,
            search
        } = request.body;

        if (!userId) {
            return response.status(401).json({
                success: false,
                message: "Please login first"
            });
        }

        if (!addressId) {
            return response.status(400).json({
                success: false,
                message: "Please select a delivery address"
            });
        }

        // Get customer's selected address
        const selectedAddress = await AddressModel.findOne({
            _id: addressId,
            userId
        });

        if (!selectedAddress) {
            return response.status(404).json({
                success: false,
                message: "Selected address not found"
            });
        }

        const pincode = String(selectedAddress.pincode || "").trim();

        if (!pincode) {
            return response.status(400).json({
                success: false,
                message: "Selected address has no pincode"
            });
        }

        // Support pincode saved as either String or Number
        const pincodeValues = [pincode];

        if (/^\d+$/.test(pincode)) {
            pincodeValues.push(Number(pincode));
        }

        // Find admin addresses matching customer's pincode.
        // Include older addresses where status is missing.
        const matchingAddresses = await AddressModel.find({
            pincode: { $in: pincodeValues },
            $or: [
                { status: true },
                { status: { $exists: false } }
            ]
        }).select("userId");

        const adminAddressUserIds = matchingAddresses
            .map(address => address.userId)
            .filter(Boolean);

        // Find admins who own these addresses
        const admins = await UserModel.find({
            _id: { $in: adminAddressUserIds },
            role: "ADMIN"
        }).select("_id");

        const adminIds = admins.map(admin => admin._id);

        // Products created by matching admins
        const query = {
            userId: { $in: adminIds },

            // Include existing products where publish is missing.
            publish: { $ne: false }
        };

        if (categoryId) {
            query.category = categoryId;
        }

        if (subCategoryId) {
            query.subCategory = subCategoryId;
        }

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

        const currentPage = Math.max(1, Number(page) || 1);
        const pageLimit = Math.min(50, Math.max(1, Number(limit) || 20));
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
            success: true,
            error: false,
            message: "Products fetched successfully",
            pincode,
            matchingAdminCount: adminIds.length,
            totalCount,
            totalPages: Math.ceil(totalCount / pageLimit),
            currentPage,
            limit: pageLimit,
            data: products
        });

    } catch (error) {
        console.error("Products by pincode error:", error);

        return response.status(500).json({
            success: false,
            error: true,
            message: error.message || "Server error"
        });
    }
};
