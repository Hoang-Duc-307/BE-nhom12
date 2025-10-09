// src/config/database.js
import { Sequelize } from "sequelize";

const sequelize = new Sequelize(
    'nhom12quanan', // tên database
    'root',      // user
    '090909',      // mật khẩu
    {
        host: 'localhost',
        port: 3306,
        dialect: 'mysql', // hoặc 'postgres', 'sqlite', 'mssql'
        logging: false,   // tắt log SQL trong console

    }
);

export default sequelize;
