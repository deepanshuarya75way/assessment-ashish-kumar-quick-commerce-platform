import { logout } from "../store/userSlice"

export const baseURL = import.meta.env.VITE_APP_URL
//   export const baseURL ="http://localhost:5000"


const SummaryApi = {
    send_registration_otp: {
        url: '/api/user/send-registration-otp',
        method: 'post'
    },
    verify_registration_otp: {
        url: '/api/user/verify-registration-otp',
        method: 'post'
    },
    register: {
        url: '/api/user/register',
        method: 'post'
    },
    verify_email_otp: {
        url: '/api/user/verify-email-otp',
        method: 'post'
    },
    resend_email_otp: {
        url: '/api/user/resend-email-otp',
        method: 'post'
    },
    verifyEmail: {
        url: '/api/user/verify-email',
        method: 'post'
    },
    login: {
        url: '/api/user/login',
        method: 'post'
    },
    forgot_password: {
        url: "/api/user/forgot-password",
        method: 'put'
    },
    verify_forgot_password_otp: {
        url: "/api/user/verify-forgot-password-otp",
        method: 'put'
    },
    resetPassword: {
        url: "/api/user/reset-password",
        method: 'put'
    },
    refreshToken: {
        url: 'api/user/refresh-token',
        method: 'post'
    },
    userDetails: {
        url: '/api/user/user-details',
        method: "get"
    },
    logout: {
        url: "/api/user/logout",
        method: 'get'
    },
    uploadAvatar:{
        url:"/api/user/upload-avatar",
        method:'put'
    },
    addCategory:{
        url:'/api/category/add-category',
        method:'post'
    },
    uploadImage:{
        url:'/api/file/upload',
        method:'post'
    },
    getCategory:{
        url:'/api/category/get',
        method:'get'
    },
    updateUserDetails:{
        url:'/api/user/update-user',
        method: 'put'
    },
    updateCategory : {
        url:'/api/category/update',
        method:'put'
    },
    deleteCategory:{
        url:'/api/category/delete',
        method:'delete'
    },
    createSubCategory:{
        url:'/api/subcategory/create',
        method:'post'
    },
    getSubCategory:{
        url:'/api/subcategory/get',
        method:'post'
    },
    updateSubCategory:{
        url:'api/subcategory/update',
        method:'put'
    },
    deleteSubCategory:{
        url:'/api/subcategory/delete',
        method:'delete'
    },
     createProduct : {
        url : '/api/product/create',
        method : 'post'
    },
    getProduct:{
        url:'/api/product/get',
        method:'post'
    },
    deleteProduct:{
        url:'/api/product/delete-product',
        method:'delete'
    },
        getProductByCategory : {
        url : '/api/product/get-product-by-category',
        method : 'post'
    },
        getCartItem : {
        url : '/api/cart/get',
        method : 'get'
    },
        addTocart : {
        url : "/api/cart/create",
        method : 'post'
    },
        getProductByCategoryAndSubCategory:{
        url:'/api/product/get-pruduct-by-category-and-subcategory',
        method:'post'
    },
     getProductDetails : {
        url : '/api/product/get-product-details',
        method : 'post'
    },
        updateProductDetails : {
        url : "/api/product/update-product-details",
        method : 'put'
    },
    searchProduct:{
        url:'/api/product/search-product',
        method:'post'
    },
   addTocart:{
        url:"/api/cart/create",
        method:'post'
    },
    getCartItems:{
        url:'/api/cart/get',
        method:'get'
    },
        updateCartItemQty : {
        url : '/api/cart/update-qty',
        method : 'put'
    },
    deleteCartItem : {
        url : '/api/cart/delete-cart-item',
        method : 'delete'
    },
    createAddress : {
        url : '/api/address/create',
        method : 'post'
    },
    getAddress : {
        url : '/api/address/get',
        method : 'get'
    },
    updateAddress : {
        url : '/api/address/update',
        method : 'put'
    },
    disableAddress : {
        url : '/api/address/disable',
        method : 'delete'
    },
    CashOnDeliveryOrder : {
        url : "/api/order/cash-on-delivery",
        method : 'post'
    },
    payment_url : {
        url : "/api/order/checkout",
        method : 'post'
    },
    getOrderItems : {
        url : '/api/order/order-list',
        method : 'get'
    },

getProductsByPincode: {
    url: '/api/product/get-products-by-pincode',
    method: 'post'
},


    
       
    
}
export default SummaryApi