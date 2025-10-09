import db from '../models/index.js';

export const createOrderDetailService = async (body) => {
    try {
        // Validate referenced ids exist
        const order = await db.Order.findByPk(body.orderId);
        if (!order) throw new Error('Order không tồn tại');

        const sanPham = await db.SanPham.findByPk(body.sanPhamId);
        if (!sanPham) throw new Error('SanPham không tồn tại');

        const newDetail = await db.OrderDetail.create({
            quantity: body.quantity || 1,
            price: body.price,
            orderId: body.orderId,
            sanPhamId: body.sanPhamId,
        });

        // Cập nhật lại tổng tiền của order
        const details = await db.OrderDetail.findAll({ where: { orderId: body.orderId } });
        const total = details.reduce((sum, it) => sum + Number(it.price) * Number(it.quantity), 0);
        await order.update({ gia: total });

        return { message: 'Tạo order detail thành công', data: newDetail };
    } catch (error) {
        throw { message: 'Lỗi khi tạo order detail', error: error.message };
    }
};

export const getOrderDetailsService = async () => {
    try {
        const details = await db.OrderDetail.findAll({ include: [{ model: db.Order, as: 'order' }, { model: db.SanPham, as: 'sanPham' }] });
        return { message: 'Lấy order details thành công', data: details };
    } catch (error) {
        throw { message: 'Lỗi khi lấy order details', error: error.message };
    }
};

export const getOrderDetailByIdService = async (id) => {
    try {
        const detail = await db.OrderDetail.findByPk(id, { include: [{ model: db.Order, as: 'order' }, { model: db.SanPham, as: 'sanPham' }] });
        if (!detail) throw new Error('Order detail không tồn tại');
        return { message: 'Lấy order detail thành công', data: detail };
    } catch (error) {
        throw { message: 'Lỗi khi lấy order detail', error: error.message };
    }
};

export const updateOrderDetailService = async (id, body) => {
    // Thực hiện cập nhật chi tiết trong transaction và khóa hàng để tránh race condition
    const transaction = await db.sequelize.transaction();
    try {
        // Khóa dòng order_detail để update an toàn
        const detail = await db.OrderDetail.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
        if (!detail) throw new Error('Order detail không tồn tại');

        if (body.orderId) {
            const order = await db.Order.findByPk(body.orderId, { transaction, lock: transaction.LOCK.UPDATE });
            if (!order) throw new Error('Order tham chiếu không tồn tại');
        }
        if (body.sanPhamId) {
            const sp = await db.SanPham.findByPk(body.sanPhamId, { transaction, lock: transaction.LOCK.UPDATE });
            if (!sp) throw new Error('SanPham tham chiếu không tồn tại');
        }

        await detail.update({
            quantity: body.quantity !== undefined ? body.quantity : detail.quantity,
            price: body.price !== undefined ? body.price : detail.price,
            orderId: body.orderId !== undefined ? body.orderId : detail.orderId,
            sanPhamId: body.sanPhamId !== undefined ? body.sanPhamId : detail.sanPhamId,
        }, { transaction });

        // Cập nhật lại tổng tiền của order (lấy orderId hiện tại của detail)
        const parentOrderId = detail.orderId;
        const details = await db.OrderDetail.findAll({ where: { orderId: parentOrderId }, transaction, lock: transaction.LOCK.UPDATE });
        const total = details.reduce((sum, it) => sum + Number(it.price) * Number(it.quantity), 0);
        const order = await db.Order.findByPk(parentOrderId, { transaction, lock: transaction.LOCK.UPDATE });
        if (order) await order.update({ gia: total }, { transaction });

        await transaction.commit();
        return { message: 'Cập nhật order detail thành công', data: detail };
    } catch (error) {
        await transaction.rollback();
        throw { message: 'Lỗi khi cập nhật order detail', error: error.message };
    }
};

export const deleteOrderDetailService = async (id) => {
    // Sử dụng transaction + khóa để xóa an toàn
    const transaction = await db.sequelize.transaction();
    try {
        const detail = await db.OrderDetail.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
        if (!detail) throw new Error('Order detail không tồn tại');
        const parentOrderId = detail.orderId;
        await detail.destroy({ transaction });

        // Cập nhật lại tổng tiền của order
        const details = await db.OrderDetail.findAll({ where: { orderId: parentOrderId }, transaction, lock: transaction.LOCK.UPDATE });
        const total = details.reduce((sum, it) => sum + Number(it.price) * Number(it.quantity), 0);
        const order = await db.Order.findByPk(parentOrderId, { transaction, lock: transaction.LOCK.UPDATE });
        if (order) await order.update({ gia: total }, { transaction });

        await transaction.commit();
        return { message: 'Xoá order detail thành công', data: id };
    } catch (error) {
        await transaction.rollback();
        throw { message: 'Lỗi khi xoá order detail', error: error.message };
    }
};
