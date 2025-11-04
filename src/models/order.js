export default (sequelize, DataTypes) => {
    const Order = sequelize.define('Order', {
            name: {type: DataTypes.STRING, allowNull: false},
            phoneNumber: {type: DataTypes.STRING, allowNull: false},
            email: {type: DataTypes.STRING, allowNull: true},
            address: {type: DataTypes.STRING, allowNull: true},
            gia: {type: DataTypes.DECIMAL(10, 0), allowNull: false},
            notes: {type: DataTypes.STRING, allowNull: true},
        },
        {
            sequelize,
            modelName: "Order",
            tableName: "orders",
            timestamps: true,
        })
    Order.associate = (models) => {
        Order.hasMany(models.OrderDetail, {foreignKey: 'orderId', as: 'details'});
    }
    return Order;
}