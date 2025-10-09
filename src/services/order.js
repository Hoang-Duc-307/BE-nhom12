import db from '../models/index.js';

export const createOrderService = async (body) => {
    // Thực hiện tạo order + details trong transaction để đảm bảo atomicity
    const transaction = await db.sequelize.transaction();
    try {
        const newOrder = await db.Order.create({
            name: body.name,
            phoneNumber: body.phoneNumber,
            email: body.email || null,
            address: body.address || null,
            gia: 0,
            notes: body.notes || null,
        }, { transaction });

        // Nếu client gửi chi tiết (mảng { sanPhamId, quantity, price }), tạo chúng
        if (Array.isArray(body.details) && body.details.length > 0) {
            const detailsToCreate = body.details.map(d => ({
                orderId: newOrder.id,
                sanPhamId: d.sanPhamId,
                quantity: d.quantity || 1,
                price: d.price,
            }));
            await db.OrderDetail.bulkCreate(detailsToCreate, { transaction });

            // Tính tổng và cập nhật order.gia
            const createdDetails = await db.OrderDetail.findAll({ where: { orderId: newOrder.id }, transaction });
            const total = createdDetails.reduce((sum, it) => sum + Number(it.price) * Number(it.quantity), 0);
            await newOrder.update({ gia: total }, { transaction });
            newOrder.gia = total;
        }

        await transaction.commit();
        return { message: 'Tạo order thành công', data: newOrder };
    } catch (error) {
        await transaction.rollback();
        throw { message: 'Lỗi khi tạo order', error: error.message };
    }
};

export const getOrdersService = async () => {
    try {
        const orders = await db.Order.findAll({ include: [{ model: db.OrderDetail, as: 'details' }] });
        return { message: 'Lấy orders thành công', data: orders };
    } catch (error) {
        throw { message: 'Lỗi khi lấy orders', error: error.message };
    }
};

export const getOrderByIdService = async (id) => {
    try {
        const order = await db.Order.findByPk(id, { include: [{ model: db.OrderDetail, as: 'details', include: [{ model: db.SanPham, as: 'sanPham' }] }] });
        if (!order) throw new Error('Order không tồn tại');
        return { message: 'Lấy order thành công', data: order };
    } catch (error) {
        throw { message: 'Lỗi khi lấy order', error: error.message };
    }
};

export const updateOrderService = async (id, body) => {
    // Thực hiện cập nhật order + details trong transaction
    const transaction = await db.sequelize.transaction();
    try {
        const order = await db.Order.findByPk(id, { transaction, lock: true });
        if (!order) throw new Error('Order không tồn tại');

        // Cập nhật thông tin cơ bản
        await order.update({
            name: body.name || order.name,
            phoneNumber: body.phoneNumber || order.phoneNumber,
            email: body.email !== undefined ? body.email : order.email,
            address: body.address !== undefined ? body.address : order.address,
            notes: body.notes !== undefined ? body.notes : order.notes,
        }, { transaction });

        // Nếu client gửi details (thay thế toàn bộ chi tiết), hãy xóa chi tiết cũ và tạo mới
        if (Array.isArray(body.details)) {
            // Xóa chi tiết cũ
            await db.OrderDetail.destroy({ where: { orderId: order.id }, transaction });

            // Tạo chi tiết mới nếu có
            if (body.details.length > 0) {
                const detailsToCreate = body.details.map(d => ({
                    orderId: order.id,
                    sanPhamId: d.sanPhamId,
                    quantity: d.quantity || 1,
                    price: d.price,
                }));
                await db.OrderDetail.bulkCreate(detailsToCreate, { transaction });
            }
        }

        // Luôn tính lại tổng tiền dựa trên các order details hiện tại
        const currentDetails = await db.OrderDetail.findAll({ where: { orderId: order.id }, transaction });
        const total = currentDetails.reduce((sum, it) => sum + Number(it.price) * Number(it.quantity), 0);
        await order.update({ gia: total }, { transaction });
        order.gia = total;

        await transaction.commit();
        return { message: 'Cập nhật order thành công', data: order };
    } catch (error) {
        await transaction.rollback();
        throw { message: 'Lỗi khi cập nhật order', error: error.message };
    }
};

export const deleteOrderService = async (id) => {
    try {
        const order = await db.Order.findByPk(id);
        if (!order) throw new Error('Order không tồn tại');
        await order.destroy();
        return { message: 'Xoá order thành công', data: id };
    } catch (error) {
        throw { message: 'Lỗi khi xoá order', error: error.message };
    }
};
