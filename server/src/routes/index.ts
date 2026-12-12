import { Router } from 'express';
import { protect } from '../middleware/auth';
import * as auth from '../controllers/auth.controller';
import * as user from '../controllers/user.controller';
import * as product from '../controllers/product.controller';
import * as review from '../controllers/review.controller';
import * as cart from '../controllers/cart.controller';
import * as wishlist from '../controllers/wishlist.controller';
import * as order from '../controllers/order.controller';

const router = Router();

router.get('/health', (_req, res) => res.json({ status: 'ok' }));

router.post('/auth/register', auth.register);
router.post('/auth/login', auth.login);
router.post('/auth/logout', auth.logout);
router.get('/auth/me', protect, auth.me);

router.patch('/users/me', protect, user.updateProfile);
router.post('/users/addresses', protect, user.addAddress);
router.put('/users/addresses/:id', protect, user.updateAddress);
router.delete('/users/addresses/:id', protect, user.removeAddress);

router.get('/products', product.listProducts);
router.get('/products/filters', product.getFilters);
router.get('/products/:slug/reviews', review.listReviews);
router.post('/products/:slug/reviews', protect, review.saveReview);
router.get('/products/:slug', product.getProduct);

router.get('/cart', protect, cart.getCart);
router.post('/cart/items', protect, cart.addToCart);
router.patch('/cart/items/:productId', protect, cart.updateQuantity);
router.delete('/cart/items/:productId', protect, cart.removeFromCart);
router.delete('/cart', protect, cart.emptyCart);

router.get('/wishlist', protect, wishlist.getWishlist);
router.post('/wishlist/:productId', protect, wishlist.addToWishlist);
router.delete('/wishlist/:productId', protect, wishlist.removeFromWishlist);
router.post('/wishlist/:productId/move-to-cart', protect, wishlist.moveToCart);

router.post('/orders', protect, order.createOrder);
router.get('/orders', protect, order.listOrders);
router.get('/orders/:id', protect, order.getOrder);
router.post('/orders/:id/cancel', protect, order.cancelOrder);

export default router;
