/**
 * backend/src/routes/admin.routes.js — every route here needs a valid JWT AND admin role.
 */

import { Router } from "express";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import {
  listProducts, createProduct, updateProduct, deleteProduct, createUploadUrl, setProductOrder, setBulkPrices, listOrders, setOrderStatus, setItemNote, setCourierCost, setOrderDone,
} from "../controllers/admin.controller.js";
import { updateSettings } from "../controllers/settings.controller.js";
import { getAllReviews, adminSubmitReview, adminUpdateReview, adminDeleteReview, adminReorderReviews } from "../controllers/reviews.controller.js";

const router = Router();
router.use(requireAuth, requireAdmin);

router.get("/products", listProducts);
router.post("/products", createProduct);
router.put("/products/order", setProductOrder);
router.patch("/products/prices", setBulkPrices); // before /:id
router.patch("/products/:id", updateProduct);
router.delete("/products/:id", deleteProduct);
router.post("/upload-url", createUploadUrl);
router.get("/orders", listOrders);
router.patch("/orders/:id/status", setOrderStatus);
router.patch("/order-items/:id/note", setItemNote);
router.patch("/orders/:id/courier", setCourierCost);
router.patch("/orders/:id/done", setOrderDone);
router.get("/reviews", getAllReviews);
router.post("/reviews", adminSubmitReview);
router.put("/reviews/order", adminReorderReviews);
router.patch("/reviews/:id", adminUpdateReview);
router.delete("/reviews/:id", adminDeleteReview);
router.put("/settings", updateSettings);

export default router;
