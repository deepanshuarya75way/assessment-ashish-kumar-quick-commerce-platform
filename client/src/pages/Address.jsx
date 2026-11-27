
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import AddAddress from '../components/AddAddress';
import EditAddressDetails from '../components/EditAddressDetails';

import { MdDelete, MdEdit, MdLocationOn } from "react-icons/md";

import Axios from '../utils/Axios';
import SummaryApi from '../common/SummaryApi';

import toast from 'react-hot-toast';
import AxiosToastError from '../utils/AxiosToastError';

import { useGlobalContext } from '../provider/GlobalProvider';

const Address = () => {

    const addressList = useSelector(
        state => state.addresses.addressList
    );

    const {
        fetchAddress,
        selectedAddress,
        changeSelectedAddress,
        addressLoading
    } = useGlobalContext();

    const [openAddress, setOpenAddress] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);
    const [editData, setEditData] = useState({});

    // Automatically open address form for first-time customers
    useEffect(() => {
        if (!addressLoading && addressList.length === 0) {
            setOpenAddress(true);
        }
    }, [addressLoading, addressList.length]);

    // Delete address
    const handleDisableAddress = async (id) => {
        try {
            const response = await Axios({
                ...SummaryApi.disableAddress,
                data: {
                    _id: id
                }
            });

            if (response.data.success) {
                toast.success("Address removed successfully");
                await fetchAddress();
            }

        } catch (error) {
            AxiosToastError(error);
        }
    };

    const activeAddresses = addressList.filter(
        address => address.status !== false
    );

    return (
        <div className="min-h-[70vh]">

            {/* Header */}
            <div className="bg-white shadow px-4 py-3 flex justify-between items-center gap-4">

                <div>
                    <h2 className="font-semibold text-lg">
                        Delivery Address
                    </h2>

                    <p className="text-xs text-gray-500">
                        Select where you want your order delivered.
                    </p>
                </div>

                {activeAddresses.length > 0 && (
                    <button
                        onClick={() => setOpenAddress(true)}
                        className="border border-primary-200 text-primary-200 px-4 py-2 rounded-full hover:bg-primary-200 hover:text-black"
                    >
                        Add Address
                    </button>
                )}

            </div>

            {/* Address List */}
            <div className="bg-blue-50 p-3 grid gap-3">

                {addressLoading ? (

                    <div className="text-center py-10 text-gray-500">
                        Loading your delivery addresses...
                    </div>

                ) : activeAddresses.length === 0 ? (

                    <div className="text-center py-10">
                        <MdLocationOn
                            size={45}
                            className="mx-auto text-primary"
                        />

                        <h3 className="font-semibold mt-2">
                            Add your delivery location
                        </h3>

                        <p className="text-sm text-gray-500 mt-1">
                            Select your location to see available products.
                        </p>

                        <button
                            onClick={() => setOpenAddress(true)}
                            className="bg-primary text-white px-5 py-2 rounded-lg mt-4"
                        >
                            Add Delivery Address
                        </button>
                    </div>

                ) : (

                    activeAddresses.map((address) => {

                        const isSelected =
                            selectedAddress?._id === address._id;

                        return (
                            <div
                                key={address._id}
                                onClick={() => changeSelectedAddress(address)}
                                className={`border rounded-xl p-4 flex gap-3 bg-white cursor-pointer transition ${
                                    isSelected
                                        ? 'border-primary ring-2 ring-primary/20'
                                        : 'border-gray-200'
                                }`}
                            >

                                <div className="flex-1">

                                    <div className="flex items-center gap-2 mb-2">

                                        <MdLocationOn
                                            className="text-primary"
                                            size={22}
                                        />

                                        <span className="font-semibold">
                                            Delivery Address
                                        </span>

                                        {isSelected && (
                                            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                                                Selected
                                            </span>
                                        )}

                                    </div>

                                    <p>{address.address_line}</p>
                                    <p>{address.city}</p>
                                    <p>{address.state}</p>
                                    <p>
                                        {address.country} - {address.pincode}
                                    </p>
                                    <p className="text-gray-500 text-sm mt-1">
                                        Mobile: {address.mobile}
                                    </p>

                                    {!isSelected && (
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                changeSelectedAddress(address);
                                                toast.success("Delivery location updated");
                                            }}
                                            className="mt-3 text-primary font-semibold text-sm"
                                        >
                                            Deliver Here
                                        </button>
                                    )}

                                </div>

                                <div className="flex flex-col justify-between gap-4">

                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setEditData(address);
                                            setOpenEdit(true);
                                        }}
                                        className="bg-primary/20 p-2 rounded hover:bg-primary hover:text-white"
                                    >
                                        <MdEdit />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDisableAddress(address._id);
                                        }}
                                        className="bg-red-100 p-2 rounded hover:bg-red-600 hover:text-white"
                                    >
                                        <MdDelete size={20} />
                                    </button>

                                </div>

                            </div>
                        );
                    })

                )}

            </div>

            {/* Add Address Modal */}
            {openAddress && (
                <AddAddress
                    close={() => {
                        if (activeAddresses.length > 0) {
                            setOpenAddress(false);
                        }
                    }}
                />
            )}

            {/* Edit Address Modal */}
            {openEdit && (
                <EditAddressDetails
                    data={editData}
                    close={() => setOpenEdit(false)}
                />
            )}

        </div>
    );
};

export default Address;
