const express = require("express");
const router = express.Router();

const authController = require("../controllers/auth.controller");
const authMiddleware = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const { registerBody, loginBody, refreshBody } = require("../validators/auth.schema");

router.post("/register", validate({ body: registerBody }), authController.register);
router.post("/login", validate({ body: loginBody }), authController.login);
router.post("/refresh", validate({ body: refreshBody }), authController.refresh);
router.get("/me", authMiddleware, authController.me);

module.exports = router;
