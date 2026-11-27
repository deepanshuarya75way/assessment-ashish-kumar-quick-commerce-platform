
import React, { useState } from 'react';
import { useForm } from "react-hook-form";
import Axios from '../utils/Axios';
import SummaryApi from '../common/SummaryApi';
import toast from 'react-hot-toast';
import AxiosToastError from '../utils/AxiosToastError';
import { IoClose } from "react-icons/io5";
import { FaLocationCrosshairs } from "react-icons/fa6";
import { useGlobalContext } from '../provider/GlobalProvider';

const AddAddress = ({ close }) => {
    const {
        register,
        handleSubmit,
        reset,
        setValue,
        formState: { errors }
    } = useForm();

    const { fetchAddress, changeSelectedAddress } = useGlobalContext();

    const [locationLoading, setLocationLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    // Detect current location and fill address fields
    const detectCurrentLocation = () => {
        if (!navigator.geolocation) {
            toast.error("Location is not supported by your browser");
            return;
        }

        setLocationLoading(true);

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    const { latitude, longitude } = position.coords;

                    const response = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&addressdetails=1`,
                        {
                            headers: {
                                "Accept": "application/json"
                            }
                        }
                    );

                    if (!response.ok) {
                        throw new Error("Unable to detect address");
                    }

                    const result = await response.json();
                    const address = result.address || {};

                    const addressLine = [
                        address.house_number,
                        address.road || address.pedestrian,
                        address.neighbourhood || address.suburb
                    ].filter(Boolean).join(", ");

                    setValue(
                        "addressline",
                        addressLine || result.display_name || "",
                        { shouldValidate: true }
                    );

                    setValue(
                        "city",
                        address.city || address.town || address.village || address.county || "",
                        { shouldValidate: true }
                    );

                    setValue("state", address.state || "", { shouldValidate: true });
                    setValue("country", address.country || "", { shouldValidate: true });
                    setValue("pincode", address.postcode || "", { shouldValidate: true });

                    if (!address.postcode) {
                        toast.error("Pincode not detected. Please enter it manually.");
                    } else {
                        toast.success("Location detected successfully!");
                    }

                } catch (error) {
                    console.error(error);
                    toast.error("Could not get your address. Please enter it manually.");
                } finally {
                    setLocationLoading(false);
                }
            },
            (error) => {
                setLocationLoading(false);

                if (error.code === error.PERMISSION_DENIED) {
                    toast.error("Please allow location permission in your browser.");
                } else if (error.code === error.TIMEOUT) {
                    toast.error("Location request timed out. Try again.");
                } else {
                    toast.error("Unable to detect your location.");
                }
            },
            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0
            }
        );
    };

    // Save address
    const onSubmit = async (data) => {
        try {
            setSaving(true);

            const response = await Axios({
                ...SummaryApi.createAddress,
                data: {
                    address_line: data.addressline,
                    city: data.city,
                    state: data.state,
                    country: data.country,
                    pincode: data.pincode.trim(),
                    mobile: data.mobile
                }
            });

            const responseData = response.data;

            if (responseData.success) {
                const addresses = await fetchAddress();

                if (addresses?.length > 0) {
                    changeSelectedAddress(addresses[0]);
                }

                toast.success(responseData.message || "Address saved successfully");
                reset();

                if (close) close();
            }
        } catch (error) {
            AxiosToastError(error);
        } finally {
            setSaving(false);
        }
    };

    return (
        <section className="bg-black fixed inset-0 z-50 bg-opacity-70 h-screen overflow-auto p-3">

            <div className="bg-white p-5 w-full max-w-lg mt-8 mx-auto rounded-xl">

                <div className="flex justify-between items-center">
                    <h2 className="font-semibold text-lg">
                        Add Delivery Address
                    </h2>

                    <button type="button" onClick={close}>
                        <IoClose size={25} />
                    </button>
                </div>

                {/* Current location button */}
                <button
                    type="button"
                    onClick={detectCurrentLocation}
                    disabled={locationLoading}
                    className="w-full mt-5 flex items-center justify-center gap-3 border border-primary text-primary rounded-lg py-3 font-semibold hover:bg-primary hover:text-white transition disabled:opacity-50"
                >
                    <FaLocationCrosshairs size={20} />

                    {locationLoading
                        ? "Detecting your location..."
                        : "Use Current Location"
                    }
                </button>

                <p className="text-xs text-gray-500 text-center mt-2">
                    Allow location permission to automatically fill your address.
                </p>

                <div className="flex items-center gap-3 my-5">
                    <div className="flex-1 border-t"></div>
                    <span className="text-xs text-gray-400">
                        OR ENTER MANUALLY
                    </span>
                    <div className="flex-1 border-t"></div>
                </div>

                <form
                    className="grid gap-4"
                    onSubmit={handleSubmit(onSubmit)}
                >
                    <div className="grid gap-1">
                        <label>Address Line:</label>
                        <input
                            type="text"
                            className="border bg-blue-50 p-2 rounded"
                            placeholder="House no, street, area"
                            {...register("addressline", { required: "Address is required" })}
                        />
                        {errors.addressline && (
                            <p className="text-red-500 text-xs">{errors.addressline.message}</p>
                        )}
                    </div>

                    <div className="grid gap-1">
                        <label>City:</label>
                        <input
                            type="text"
                            className="border bg-blue-50 p-2 rounded"
                            {...register("city", { required: "City is required" })}
                        />
                        {errors.city && (
                            <p className="text-red-500 text-xs">{errors.city.message}</p>
                        )}
                    </div>

                    <div className="grid gap-1">
                        <label>State:</label>
                        <input
                            type="text"
                            className="border bg-blue-50 p-2 rounded"
                            {...register("state", { required: "State is required" })}
                        />
                        {errors.state && (
                            <p className="text-red-500 text-xs">{errors.state.message}</p>
                        )}
                    </div>

                    <div className="grid gap-1">
                        <label>Pincode:</label>
                        <input
                            type="text"
                            maxLength={6}
                            placeholder="Enter 6 digit pincode"
                            className="border bg-blue-50 p-2 rounded"
                            {...register("pincode", {
                                required: "Pincode is required",
                                pattern: {
                                    value: /^\d{6}$/,
                                    message: "Enter a valid 6 digit pincode"
                                }
                            })}
                        />
                        {errors.pincode && (
                            <p className="text-red-500 text-xs">{errors.pincode.message}</p>
                        )}
                    </div>

                    <div className="grid gap-1">
                        <label>Country:</label>
                        <input
                            type="text"
                            className="border bg-blue-50 p-2 rounded"
                            {...register("country", { required: "Country is required" })}
                        />
                    </div>

                    <div className="grid gap-1">
                        <label>Mobile No.:</label>
                        <input
                            type="tel"
                            maxLength={15}
                            className="border bg-blue-50 p-2 rounded"
                            {...register("mobile", {
                                required: "Mobile number is required",
                                pattern: {
                                    value: /^\d{7,15}$/,
                                    message: "Enter a valid mobile number"
                                }
                            })}
                        />
                        {errors.mobile && (
                            <p className="text-red-500 text-xs">{errors.mobile.message}</p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={saving || locationLoading}
                        className="bg-primary-200 w-full py-3 rounded-lg font-semibold mt-2 hover:bg-primary-100 disabled:opacity-50"
                    >
                        {saving ? "Saving..." : "Save Delivery Address"}
                    </button>
                </form>
            </div>
        </section>
    );
};

export default AddAddress;
