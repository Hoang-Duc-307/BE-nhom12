import express from 'express';
import dotenv from "dotenv";
import cors from 'cors';

import initRoutes from "./src/routes/index.js";
import sequelize from "./src/config/connectDB.js";

// Biến môi trường hỗ trợ:
// - RUN_CREATE_TABLE: 'true' để cố gắng chạy file SQL khi server khởi động (mặc định: không)
// - ADMIN_TOKEN: token bí mật để gọi endpoint /admin/run-create-table (nên đặt trên server production)

const app = express();
app.use(cors(
    {origin: process.env.CLIENT_URL || "*",
        methods: ["GET", "POST", "PUT", "DELETE"],}
));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Route cơ bản
initRoutes(app)

// (Removed admin endpoint for running raw SQL file — schema managed by migrations)

const port = process.env.PORT || 8080;
(async () => {
    try {
        await sequelize.authenticate();
        console.log('✅ Kết nối database thành công!');

        // Schema is managed by migrations. Automatic raw-SQL creation was removed.
        console.log('ℹ️ Schema should be managed via sequelize migrations (use sequelize-cli).');

        const listener = app.listen(port, () => {
            console.log(`✅ Server đang chạy tại ${listener.address().port}`);
        });
    } catch (error) {
        console.error('❌ Không thể kết nối DB:', error);
    }
})();


