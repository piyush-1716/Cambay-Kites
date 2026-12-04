/**
 * backend/src/routes/admin.routes.js — every route here needs a valid JWT AND admin role.
 */

import { Router } from "express";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import {
  listProducts, createProduct, updateProduct, deleteProduct, createUploadUrl, listOrders, setOrderStatus,
} from "../controllers/admin.controller.js";

const router = Router();
router.use(requireAuth, requireAdmin);

router.get("/products", listProducts);
router.post("/products", createProduct);
router.patch("/products/:id", updateProduct);
router.delete("/products/:id", deleteProduct);
router.post("/upload-url", createUploadUrl);
router.get("/orders", listOrders);
router.patch("/orders/:id/status", setOrderStatus);

export default router;
