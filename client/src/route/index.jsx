
import { createBrowserRouter, Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

import App from "../App";
import { useGlobalContext } from "../provider/GlobalProvider";

import Home from "../pages/Home";
import SearchPage from "../pages/SearchPage";
import Register from "../pages/Register";
import Login from "../pages/Login";
import ForgotPassword from "../pages/ForgotPassword";
import OtpVerification from "../pages/OtpVerification";
import VerifyEmailOtp from "../pages/VerifyEmailOtp";
import ResetPassword from "../pages/ResetPassword";
import UserMenuMobile from "../pages/UserMenuMobile";

import Dashboard from "../layouts/Dashboard";
import Profile from "../pages/Profile";
import MyOrders from "../pages/MyOrders";
import Address from "../pages/Address";

import ProductAdmin from "../pages/ProductAdmin";
import CategoryPage from "../pages/CategoryPage";
import SubCategoryPage from "../pages/SubCategoryPage";
import UploadProduct from "../pages/UploadProduct";
import AdminPermision from "../layouts/AdminPermission";

import ProductListPage from "../pages/ProductListPage";
import ProductDisplayPage from "../pages/ProductDisplayPage";
import CartMobile from "../pages/CartMobile";
import CheckoutPage from "../pages/CheckoutPage";
import Success from "../pages/Success";
import Cancel from "../pages/Cancel";

// Customer address protection
const AddressRequired = ({ children }) => {
    const user = useSelector(state => state.user);
    const { selectedAddress, addressLoading } = useGlobalContext();
    const location = useLocation();

    // Allow visitors who are not logged in
    if (!user?._id) {
        return children;
    }

    // Admin does not need customer delivery-address protection
    if (user.role === "ADMIN") {
        return children;
    }

    // Wait until customer addresses are fetched
    if (addressLoading) {
        return (
            <div className="flex justify-center items-center min-h-[50vh]">
                Checking delivery address...
            </div>
        );
    }

    // Customer must select an address
    if (!selectedAddress) {
        return (
            <Navigate
                to="/dashboard/address"
                replace
                state={{ from: location }}
            />
        );
    }

    return children;
};

const router = createBrowserRouter([
    {
        path: "/",
        element: <App />,
        children: [
            {
                path: "/",
                element: (
                    <AddressRequired>
                        <Home />
                    </AddressRequired>
                )
            },
            {
                path: "search",
                element: (
                    <AddressRequired>
                        <SearchPage />
                    </AddressRequired>
                )
            },
            {
                path: "/login",
                element: <Login />
            },
            {
                path: "/register",
                element: <Register />
            },
            {
                path: "/verify-email-otp",
                element: <VerifyEmailOtp />
            },
            {
                path: "/verify-email",
                element: <VerifyEmailOtp />
            },
            {
                path: "/forgot-password",
                element: <ForgotPassword />
            },
            {
                path: "/verification-otp",
                element: <OtpVerification />
            },
            {
                path: "reset-password",
                element: <ResetPassword />
            },
            {
                path: "user",
                element: <UserMenuMobile />
            },
            {
                path: "dashboard",
                element: <Dashboard />,
                children: [
                    {
                        path: "profile",
                        element: <Profile />
                    },
                    {
                        path: "myorders",
                        element: <MyOrders />
                    },
                    {
                        path: "address",
                        element: <Address />
                    },
                    {
                        path: "category",
                        element: <AdminPermision><CategoryPage /></AdminPermision>
                    },
                    {
                        path: "subcategory",
                        element: <AdminPermision><SubCategoryPage /></AdminPermision>
                    },
                    {
                        path: "upload-product",
                        element: <AdminPermision><UploadProduct /></AdminPermision>
                    },
                    {
                        path: "product",
                        element: <AdminPermision><ProductAdmin /></AdminPermision>
                    }
                ]
            },
            {
                path: ":category",
                children: [
                    {
                        path: ":subCategory",
                        element: (
                            <AddressRequired>
                                <ProductListPage />
                            </AddressRequired>
                        )
                    }
                ]
            },
            {
                path: "product/:product",
                element: (
                    <AddressRequired>
                        <ProductDisplayPage />
                    </AddressRequired>
                )
            },
            {
                path: "cart",
                element: (
                    <AddressRequired>
                        <CartMobile />
                    </AddressRequired>
                )
            },
            {
                path: "checkout",
                element: (
                    <AddressRequired>
                        <CheckoutPage />
                    </AddressRequired>
                )
            },
            {
                path: "success",
                element: <Success />
            },
            {
                path: "cancel",
                element: <Cancel />
            }
        ]
    }
]);

export default router;
