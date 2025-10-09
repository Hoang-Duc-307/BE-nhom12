import express from 'express';
import * as orderDetailController from '../controllers/orderDetail.js';

const router = express.Router();

// Note: creating order-details is done via POST /api/orders (aggregate root).
// Only allow read/update/delete on individual order-detail resources here.
router.get('/order-details', orderDetailController.getOrderDetails);
router.get('/order-details/:id', orderDetailController.getOrderDetailById);
router.put('/order-details/:id', orderDetailController.updateOrderDetail);
router.delete('/order-details/:id', orderDetailController.deleteOrderDetail);

export default router;
