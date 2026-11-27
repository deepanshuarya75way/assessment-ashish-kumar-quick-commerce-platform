
import React, { useEffect, useState } from 'react';
import Axios from '../utils/Axios';
import SummaryApi from '../common/SummaryApi';
import { Link, useParams } from 'react-router-dom';
import AxiosToastError from '../utils/AxiosToastError';
import Loading from '../components/Loading';
import CardProduct from '../components/CardProduct';
import { useSelector } from 'react-redux';
import { valideURLConvert } from '../utils/valideURLConvert';
import { useGlobalContext } from '../provider/GlobalProvider';

const ProductListPage = () => {

    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);

    const params = useParams();

    const AllSubCategory = useSelector(
        state => state.product.allSubCategory
    );

    const {
        selectedAddress,
        addressLoading
    } = useGlobalContext();

    const categoryId = params?.category?.split("-").pop();
    const subCategoryId = params?.subCategory?.split("-").pop();

    const subCategoryName = params?.subCategory
        ?.split("-")
        .slice(0, -1)
        .join(" ");

    // Fetch products according to selected pincode
    const fetchProductdata = async () => {

        if (!selectedAddress?._id) {
            setData([]);
            return;
        }

        try {
            setLoading(true);

            const response = await Axios({
                ...SummaryApi.getProductsByPincode,
                data: {
                    addressId: selectedAddress._id,
                    categoryId,
                    subCategoryId,
                    page: 1,
                    limit: 50
                }
            });

            const responseData = response.data;

            if (responseData.success) {
                setData(responseData.data || []);
            } else {
                setData([]);
            }

        } catch (error) {
            setData([]);
            AxiosToastError(error);
        } finally {
            setLoading(false);
        }
    };

    // Refetch whenever category, subcategory or address changes
    useEffect(() => {

        if (addressLoading) return;

        fetchProductdata();

    }, [
        categoryId,
        subCategoryId,
        selectedAddress?._id,
        addressLoading
    ]);

    // Get related subcategories
    const DisplaySubCategory = AllSubCategory.filter(sub => {
        return sub.category?.some(
            category => category._id === categoryId
        );
    });

    if (addressLoading) {
        return (
            <div className="min-h-[50vh] flex justify-center items-center">
                <Loading />
            </div>
        );
    }

    if (!selectedAddress?._id) {
        return (
            <div className="min-h-[50vh] flex flex-col justify-center items-center gap-3">
                <h2 className="text-xl font-semibold">
                    Select your delivery location
                </h2>

                <p className="text-gray-500">
                    Choose your address to see available products.
                </p>

                <Link
                    to="/dashboard/address"
                    className="bg-primary text-white px-5 py-2 rounded-lg"
                >
                    Select Address
                </Link>
            </div>
        );
    }

    return (
        <section className="bg-gray-50 min-h-screen">

            <div className="container mx-auto px-2 md:px-4">

                <div className="flex gap-2 md:gap-4">

                    {/* Subcategory sidebar */}
                    <div className="w-20 md:w-48 lg:w-64 flex-shrink-0">

                        <div className="sticky top-24 lg:top-20">

                            <div className="bg-white rounded-lg shadow-sm overflow-hidden">

                                <div className="max-h-[calc(100vh-120px)] overflow-y-auto scrollbarCustom">

                                    {DisplaySubCategory.map(sub => {

                                        const link = `/${valideURLConvert(sub?.category?.[0]?.name)}-${sub?.category?.[0]?._id}/${valideURLConvert(sub.name)}-${sub._id}`;

                                        return (
                                            <Link
                                                key={sub._id}
                                                to={link}
                                                className={`flex flex-col md:flex-row items-center gap-2 md:gap-3 p-2 md:p-3 border-b border-gray-100 hover:bg-primary/10 transition-colors ${
                                                    subCategoryId === sub._id
                                                        ? "bg-primary/20 border-l-4 border-l-green-600"
                                                        : ""
                                                }`}
                                            >

                                                <div className="w-12 h-12 md:w-14 md:h-14 flex-shrink-0 bg-gray-50 rounded-lg p-1 flex items-center justify-center">

                                                    <img
                                                        src={sub.image}
                                                        alt={sub.name}
                                                        className="w-full h-full object-contain"
                                                    />

                                                </div>

                                                <p className="text-[10px] md:text-sm lg:text-base text-center md:text-left font-medium text-gray-700 line-clamp-2">
                                                    {sub.name}
                                                </p>

                                            </Link>
                                        );
                                    })}

                                </div>

                            </div>

                        </div>

                    </div>

                    {/* Products */}
                    <div className="flex-1 min-w-0">

                        <div className="sticky top-24 lg:top-20 z-10 bg-white rounded-lg shadow-sm mb-4 p-3 md:p-4">

                            <h3 className="text-lg md:text-xl lg:text-2xl font-semibold text-gray-800 capitalize">
                                {subCategoryName}
                            </h3>

                            <p className="text-xs text-gray-500 mt-1">
                                Delivering to pincode: {selectedAddress.pincode}
                            </p>

                        </div>

                        <div className="bg-white rounded-lg shadow-sm p-2 md:p-4">

                            {loading ? (

                                <div className="py-8">
                                    <Loading />
                                </div>

                            ) : data.length > 0 ? (

                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 md:gap-4 justify-items-center">

                                    {data.map(product => (
                                        <CardProduct
                                            data={product}
                                            key={product._id}
                                        />
                                    ))}

                                </div>

                            ) : (

                                <div className="text-center py-12">

                                    <p className="text-gray-500 text-lg">
                                        No products available in this delivery area.
                                    </p>

                                    <p className="text-gray-400 text-sm mt-2">
                                        Try changing your delivery address.
                                    </p>

                                </div>

                            )}

                        </div>

                    </div>

                </div>

            </div>

        </section>
    );
};

export default ProductListPage;
