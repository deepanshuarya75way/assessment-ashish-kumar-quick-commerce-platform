
import { createSlice } from "@reduxjs/toolkit";

const initialValue = {
    addressList: [],
    selectedAddress: null
};

const addressSlice = createSlice({
    name: "address",
    initialState: initialValue,
    reducers: {
        handleAddAddress: (state, action) => {
            state.addressList = [...action.payload];

            // Keep selected address if it still exists
            if (state.selectedAddress) {
                const updatedAddress = state.addressList.find(
                    address => address._id === state.selectedAddress._id
                );

                state.selectedAddress = updatedAddress || state.addressList[0] || null;
            } else {
                state.selectedAddress = state.addressList[0] || null;
            }
        },

        setSelectedAddress: (state, action) => {
            state.selectedAddress = action.payload;
        },

        clearAddress: (state) => {
            state.addressList = [];
            state.selectedAddress = null;
        }
    }
});

export const {
    handleAddAddress,
    setSelectedAddress,
    clearAddress
} = addressSlice.actions;

export default addressSlice.reducer;
