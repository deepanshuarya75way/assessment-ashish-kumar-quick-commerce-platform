
import AddressModel from "../models/address.model.js";
import UserModel from "../models/user.model.js";

// ADD ADDRESS
export const addAddressController = async (request, response) => {
    try {
        const userId = request.userId;

        const {
            address_line,
            city,
            state,
            pincode,
            country,
            mobile
        } = request.body;

        if (!pincode || !/^\d{4,10}$/.test(String(pincode).trim())) {
            return response.status(400).json({
                message: "Please provide a valid pincode",
                error: true,
                success: false
            });
        }

        const createAddress = new AddressModel({
            address_line,
            city,
            state,
            country,
            pincode: String(pincode).trim(),
            mobile,
            userId
        });

        const saveAddress = await createAddress.save();

        await UserModel.findByIdAndUpdate(userId, {
            $addToSet: {
                address_details: saveAddress._id
            }
        });

        return response.status(201).json({
            message: "Address Created Successfully",
            error: false,
            success: true,
            data: saveAddress
        });

    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        });
    }
};


// GET USER ADDRESSES
export const getAddressController = async (request, response) => {
    try {
        const userId = request.userId;

        const data = await AddressModel.find({
            userId,
            status: true
        }).sort({ createdAt: -1 });

        return response.json({
            data,
            message: "List of addresses",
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


// UPDATE ADDRESS
export const updateAddressController = async (request, response) => {
    try {
        const userId = request.userId;

        const {
            _id,
            address_line,
            city,
            state,
            country,
            pincode,
            mobile
        } = request.body;

        if (!_id) {
            return response.status(400).json({
                message: "Address ID is required",
                error: true,
                success: false
            });
        }

        if (!pincode || !/^\d{4,10}$/.test(String(pincode).trim())) {
            return response.status(400).json({
                message: "Please provide a valid pincode",
                error: true,
                success: false
            });
        }

        const updateAddress = await AddressModel.findOneAndUpdate(
            {
                _id,
                userId,
                status: true
            },
            {
                address_line,
                city,
                state,
                country,
                mobile,
                pincode: String(pincode).trim()
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updateAddress) {
            return response.status(404).json({
                message: "Address not found",
                error: true,
                success: false
            });
        }

        return response.json({
            message: "Address Updated Successfully",
            error: false,
            success: true,
            data: updateAddress
        });

    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        });
    }
};


// DELETE ADDRESS (SOFT DELETE)
export const deleteAddresscontroller = async (request, response) => {
    try {
        const userId = request.userId;
        const { _id } = request.body;

        if (!_id) {
            return response.status(400).json({
                message: "Address ID is required",
                error: true,
                success: false
            });
        }

        const disableAddress = await AddressModel.findOneAndUpdate(
            {
                _id,
                userId,
                status: true
            },
            {
                status: false
            },
            {
                new: true
            }
        );

        if (!disableAddress) {
            return response.status(404).json({
                message: "Address not found",
                error: true,
                success: false
            });
        }

        await UserModel.findByIdAndUpdate(userId, {
            $pull: {
                address_details: disableAddress._id
            }
        });

        return response.json({
            message: "Address removed successfully",
            error: false,
            success: true,
            data: disableAddress
        });

    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        });
    }
};
