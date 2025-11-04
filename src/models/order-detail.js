export default (sequelize, DataTypes) => {
    const OrderDetail = sequelize.define('OrderDetail', {
        quantity: {type: DataTypes.INTEGER, allowNull: false, defaultValue: 1},
        price: {type: DataTypes.DECIMAL(10, 0), allowNull: false},
        // Foreign keys
        orderId: {type: DataTypes.INTEGER, allowNull: false},
        sanPhamId: {type: DataTypes.INTEGER, allowNull: false},
    }, {
        sequelize,
        modelName: 'OrderDetail',
        tableName: 'order_details',
        timestamps: true,
    });

    OrderDetail.associate = (models) => {
        OrderDetail.belongsTo(models.Order, {foreignKey: 'orderId', as: 'order'});
        OrderDetail.belongsTo(models.SanPham, {foreignKey: 'sanPhamId', as: 'sanPham'});
    };

    return OrderDetail;
};
