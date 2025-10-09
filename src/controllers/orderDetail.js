import * as orderDetailService from '../services/orderDetail.js';

export const createOrderDetail = async (req, res) => {
    try {
        const body = req.body;
        const result = await orderDetailService.createOrderDetailService(body);
        return res.status(201).json(result);
    } catch (err) {
        return res.status(500).json(err);
    }
};

export const getOrderDetails = async (req, res) => {
    try {
        const result = await orderDetailService.getOrderDetailsService();
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json(err);
    }
};

export const getOrderDetailById = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await orderDetailService.getOrderDetailByIdService(id);
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json(err);
    }
};

export const updateOrderDetail = async (req, res) => {
    try {
        const { id } = req.params;
        const body = req.body;
        const result = await orderDetailService.updateOrderDetailService(id, body);
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json(err);
    }
};

export const deleteOrderDetail = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await orderDetailService.deleteOrderDetailService(id);
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json(err);
    }
};
