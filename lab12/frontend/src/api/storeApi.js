import axiosClient from './axiosClient';

export const storeApi = {
  // Products
  getProducts: (category) =>
    axiosClient
      .get('/products', { params: category ? { category } : undefined })
      .then((res) => res.data),
  createProduct: (payload) =>
    axiosClient.post('/products', payload).then((res) => res.data),

  // Reviews
  getReviews: () => axiosClient.get('/reviews').then((res) => res.data),
  createReview: (payload) =>
    axiosClient.post('/reviews', payload).then((res) => res.data),

  // Auth
  signup: (payload) =>
    axiosClient.post('/signup', payload).then((res) => res.data),
  login: (payload) =>
    axiosClient.post('/login', payload).then((res) => res.data),
  getMe: () => axiosClient.get('/auth/me').then((res) => res.data),

  // Cart
  getCart: () => axiosClient.get('/cart').then((res) => res.data),
  addToCart: (productId, quantity = 1) =>
    axiosClient.post('/cart', { productId, quantity }).then((res) => res.data),
  updateCartItem: (productId, quantity) =>
    axiosClient
      .patch(`/cart/${encodeURIComponent(productId)}`, { quantity })
      .then((res) => res.data),
  removeCartItem: (productId) =>
    axiosClient
      .delete(`/cart/${encodeURIComponent(productId)}`)
      .then((res) => res.data),

  // Orders
  placeOrder: (payload) =>
    axiosClient.post('/orders', payload).then((res) => res.data),
  getOrders: () => axiosClient.get('/orders').then((res) => res.data),
};
