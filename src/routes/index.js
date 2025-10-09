import express from "express";
import productRouter from "./products.js";
import ordersRouter from "./orders.js";
import orderDetailsRouter from "./orderDetails.js";
import enums from "./enums.js";


const initRoutes = (app) => {

    // Cho phép public/images truy cập trực tiếp
    app.use("/images", express.static("public/images"));
    app.use("/api", enums);
    app.use('/api', productRouter);
    app.use('/api', ordersRouter);
    app.use('/api', orderDetailsRouter);

    return app.use('/', (req, res) => {
        res.send("server on ...");
    })
}

export default initRoutes;