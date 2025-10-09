import * as orderService from '../services/order.js';

export const createOrder = async (req, res) => {
    try {
        const body = req.body;
        const result = await orderService.createOrderService(body);
        return res.status(201).json(result);
    } catch (err) {
        return res.status(500).json(err);
    }
};

export const getOrders = async (req, res) => {
    try {
        const result = await orderService.getOrdersService();
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json(err);
    }
};

export const getOrderById = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await orderService.getOrderByIdService(id);
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json(err);
    }
};

export const updateOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const body = req.body;
        const result = await orderService.updateOrderService(id, body);
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json(err);
    }
};

export const deleteOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await orderService.deleteOrderService(id);
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json(err);
    }
};
