import express from 'express';
import dotenv from "dotenv";
import cors from 'cors';

import initRoutes from "./src/routes/index.js";
import sequelize from "./src/config/connectDB.js";
import fs from 'fs';
import path from 'path';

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

// Endpoint admin để chạy create_sanphams_table.sql thủ công (chỉ khi ADMIN_TOKEN khớp)
app.post('/admin/run-create-table', async (req, res) => {
    const token = req.headers['x-admin-token'] || req.query.token;
    if (!process.env.ADMIN_TOKEN) {
        return res.status(403).json({ ok: false, message: 'ADMIN_TOKEN chưa cấu hình trên server.' });
    }
    if (!token || token !== process.env.ADMIN_TOKEN) {
        return res.status(401).json({ ok: false, message: 'Token không hợp lệ.' });
    }

    try {
        // Tái sử dụng hàm đã định nghĩa bên trên: runCreateSqlIfMissing
        // Vì hàm được định nghĩa trong IIFE, cần tái-định nghĩa tương tự ở đây.
        const sqlPath = path.resolve(process.cwd(), 'create_sanphams_table.sql');
        if (!fs.existsSync(sqlPath)) {
            return res.status(404).json({ ok: false, message: 'Không tìm thấy file create_sanphams_table.sql' });
        }

        // Kiểm tra tồn tại bảng
        const qi = sequelize.getQueryInterface();
        const tables = await qi.showAllTables();
        const normalized = tables.map(t => (typeof t === 'object' && t.tableName) ? t.tableName : t).map(String);
        if (normalized.includes('SanPhams')) {
            return res.json({ ok: true, message: 'Bảng SanPhams đã tồn tại, không tạo lại.' });
        }

        const sql = fs.readFileSync(sqlPath, { encoding: 'utf8' });
        const statements = sql
            .split(';')
            .map(s => s.trim())
            .filter(s => s.length > 0)
            .filter(s => !/^(DROP|TRUNCATE)\s+/i.test(s));

        const results = [];
        for (const stmt of statements) {
            try {
                const r = await sequelize.query(stmt);
                results.push({ stmt, ok: true });
            } catch (e) {
                results.push({ stmt, ok: false, error: e.message || e });
            }
        }

        return res.json({ ok: true, results });
    } catch (e) {
        return res.status(500).json({ ok: false, message: e.message || e });
    }
});

const port = process.env.PORT || 8080;
(async () => {
    try {
        await sequelize.authenticate();
        console.log('✅ Kết nối database thành công!');

        // Hàm thực thi file SQL một cách an toàn: chỉ chạy CREATE nếu bảng chưa tồn tại
        const runCreateSqlIfMissing = async () => {
            const sqlPath = path.resolve(process.cwd(), 'create_sanphams_table.sql');
            if (!fs.existsSync(sqlPath)) {
                console.log('ℹ️ Không tìm thấy create_sanphams_table.sql, bỏ qua bước tạo bảng.');
                return;
            }

            // Kiểm tra bảng đã tồn tại chưa
            try {
                const qi = sequelize.getQueryInterface();
                const tables = await qi.showAllTables();
                // showAllTables có thể trả về array string hoặc object tuỳ dialect
                const normalized = tables.map(t => (typeof t === 'object' && t.tableName) ? t.tableName : t).map(String);
                if (normalized.includes('SanPhams')) {
                    console.log('ℹ️ Bảng `SanPhams` đã tồn tại, bỏ qua tạo bảng để tránh mất dữ liệu.');
                    return;
                }
            } catch (chkErr) {
                console.warn('⚠️ Không thể kiểm tra tồn tại bảng bằng QueryInterface, sẽ chuyển sang kiểm tra khác nếu cần.', chkErr.message || chkErr);
            }

            // Đọc file SQL và tách câu lệnh, bỏ qua các câu DROP/TRUNCATE để tránh mất dữ liệu
            const sql = fs.readFileSync(sqlPath, { encoding: 'utf8' });
            if (!sql || !sql.trim()) {
                console.log('⚠️ File create_sanphams_table.sql rỗng, không thực thi.');
                return;
            }

            const statements = sql
                .split(';')
                .map(s => s.trim())
                .filter(s => s.length > 0)
                // Bỏ qua DROP/TRUNCATE để tránh xóa dữ liệu trên server
                .filter(s => !/^(DROP|TRUNCATE)\s+/i.test(s));

            if (statements.length === 0) {
                console.log('⚠️ Không có câu lệnh phù hợp để thực thi sau khi lọc (có thể file chỉ chứa DROP/TABLE).');
                return;
            }

            for (const stmt of statements) {
                try {
                    await sequelize.query(stmt);
                } catch (innerErr) {
                    console.error('❌ Lỗi khi thực thi câu lệnh SQL:', stmt, innerErr.message || innerErr);
                    // Ở môi trường production bạn có thể muốn throw để dừng
                }
            }

            console.log('✅ Đã thực thi các câu lệnh tạo bảng từ create_sanphams_table.sql');
        };

        // Nếu biến môi trường RUN_CREATE_TABLE=true thì cố gắng chạy khi khởi động
        if (String(process.env.RUN_CREATE_TABLE).toLowerCase() === 'true') {
            await runCreateSqlIfMissing();
        } else {
            console.log('ℹ️ RUN_CREATE_TABLE không bật; không tự động tạo bảng khi khởi động.');
        }

        const listener = app.listen(port, () => {
            console.log(`✅ Server đang chạy tại ${listener.address().port}`);
        });
    } catch (error) {
        console.error('❌ Không thể kết nối DB:', error);
    }
})();


