
import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import Axios from "../utils/Axios";
import SummaryApi from "../common/SummaryApi";

import { useDispatch, useSelector } from "react-redux";

import { handleAddItemCart } from "../store/cartProduct";
import {
    handleAddAddress,
    setSelectedAddress,
    clearAddress
} from "../store/addressSlice";

import { setOrder } from "../store/orderSlice";

import AxiosToastError from "../utils/AxiosToastError";
import toast from "react-hot-toast";
import { pricewithDiscount } from "../utils/PriceWithDiscount";

export const GlobalContext = createContext(null);

export const useGlobalContext = () => useContext(GlobalContext);

const GlobalProvider = ({ children }) => {

    const dispatch = useDispatch();

    const [totalPrice, setTotalPrice] = useState(0);
    const [notDiscountTotalPrice, setNotDiscountTotalPrice] = useState(0);
    const [totalQty, setTotalQty] = useState(0);

    const [addressLoading, setAddressLoading] = useState(false);

    const cartItem = useSelector(state => state.cartItem.cart);
    const user = useSelector(state => state.user);

    const addressList = useSelector(
        state => state.addresses.addressList
    );

    const selectedAddress = useSelector(
        state => state.addresses.selectedAddress
    );

    // Fetch cart items
    const fetchCartItem = async () => {
        try {
            const response = await Axios({
                ...SummaryApi.getCartItem
            });

            const responseData = response.data;

            if (responseData.success) {
                dispatch(handleAddItemCart(responseData.data));
            }

        } catch (error) {
            console.log(error);
        }
    };

    // Update cart quantity
    const updateCartItem = async (id, qty) => {
        try {
            const response = await Axios({
                ...SummaryApi.updateCartItemQty,
                data: {
                    _id: id,
                    qty: qty
                }
            });

            const responseData = response.data;

            if (responseData.success) {
                fetchCartItem();
                return responseData;
            }

        } catch (error) {
            AxiosToastError(error);
            return error;
        }
    };

    // Delete cart item
    const deleteCartItem = async (cartId) => {
        try {
            const response = await Axios({
                ...SummaryApi.deleteCartItem,
                data: {
                    _id: cartId
                }
            });

            const responseData = response.data;

            if (responseData.success) {
                toast.success(responseData.message);
                fetchCartItem();
            }

        } catch (error) {
            AxiosToastError(error);
        }
    };

    // Calculate cart totals
    useEffect(() => {

        const qty = cartItem.reduce((previous, current) => {
            return previous + current.quantity;
        }, 0);

        setTotalQty(qty);

        const discountedPrice = cartItem.reduce((previous, current) => {
            const price = pricewithDiscount(
                current?.productId?.price,
                current?.productId?.discount
            );

            return previous + (price * current.quantity);
        }, 0);

        setTotalPrice(discountedPrice);

        const originalPrice = cartItem.reduce((previous, current) => {
            return previous + (
                current?.productId?.price * current.quantity
            );
        }, 0);

        setNotDiscountTotalPrice(originalPrice);

    }, [cartItem]);

    // Fetch customer addresses
    const fetchAddress = async () => {

        if (!user?._id) return [];

        setAddressLoading(true);

        try {
            const response = await Axios({
                ...SummaryApi.getAddress
            });

            const responseData = response.data;

            if (responseData.success) {

                const addresses = responseData.data || [];

                dispatch(handleAddAddress(addresses));

                // Restore previously selected address for this user
                const storageKey = `selectedAddress_${user._id}`;

                const savedAddressId = localStorage.getItem(storageKey);

                const savedAddress = addresses.find(
                    address => address._id === savedAddressId
                );

                const currentAddress = addresses.find(
                    address => address._id === selectedAddress?._id
                );

                const activeAddress =
                    savedAddress ||
                    currentAddress ||
                    addresses[0] ||
                    null;

                dispatch(setSelectedAddress(activeAddress));

                if (activeAddress) {
                    localStorage.setItem(
                        storageKey,
                        activeAddress._id
                    );
                } else {
                    localStorage.removeItem(storageKey);
                }

                return addresses;
            }

            return [];

        } catch (error) {
            console.log(error);
            return [];

        } finally {
            setAddressLoading(false);
        }
    };

    // Change selected delivery address
    const changeSelectedAddress = (address) => {

        if (!address?._id || !user?._id) return;

        dispatch(setSelectedAddress(address));

        localStorage.setItem(
            `selectedAddress_${user._id}`,
            address._id
        );
    };

    // Fetch orders
    const fetchOrder = async () => {
        try {
            const response = await Axios({
                ...SummaryApi.getOrderItems
            });

            const responseData = response.data;

            if (responseData.success) {
                dispatch(setOrder(responseData.data));
            }

        } catch (error) {
            console.log(error);
        }
    };

    // Handle login and logout
    useEffect(() => {

        if (!user?._id) {
            dispatch(handleAddItemCart([]));
            dispatch(clearAddress());
            return;
        }

        fetchCartItem();
        fetchAddress();
        fetchOrder();

    }, [user?._id]);

    return (
        <GlobalContext.Provider
            value={{
                fetchCartItem,
                updateCartItem,
                deleteCartItem,

                fetchAddress,
                fetchOrder,

                totalPrice,
                totalQty,
                notDiscountTotalPrice,

                addressList,
                selectedAddress,
                changeSelectedAddress,

                addressLoading,
                hasAddress: addressList.length > 0
            }}
        >
            {children}
        </GlobalContext.Provider>
    );
};

export default GlobalProvider;
