const express = require("express");
const router = express.Router();

const labelController = require("../controllers/label.controller");
const authMiddleware = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const taskOwnership = require("../middleware/taskOwnership.middleware");
const { requireRole } = require("../middleware/rbac.middleware");
const {
  labelCreateBody,
  labelUpdateBody,
  idParams,
  taskLabelParams,
  listLabelsQuery,
} = require("../validators/label.schema");

router.use(authMiddleware);

router.get("/labels", validate({ query: listLabelsQuery }), labelController.getLabels);
router.get("/labels/:id", validate({ params: idParams }), labelController.getLabelById);

router.post(
  "/labels",
  requireRole("ADMIN"),
  validate({ body: labelCreateBody }),
  labelController.createLabel
);
router.put(
  "/labels/:id",
  requireRole("ADMIN"),
  validate({ params: idParams, body: labelUpdateBody }),
  labelController.updateLabel
);
router.patch(
  "/labels/:id",
  requireRole("ADMIN"),
  validate({ params: idParams, body: labelUpdateBody }),
  labelController.updateLabel
);
router.delete(
  "/labels/:id",
  requireRole("ADMIN"),
  validate({ params: idParams }),
  labelController.deleteLabel
);

router.post(
  "/tasks/:taskId/labels/:labelId",
  validate({ params: taskLabelParams }),
  taskOwnership,
  labelController.attachLabelToTask
);
router.delete(
  "/tasks/:taskId/labels/:labelId",
  validate({ params: taskLabelParams }),
  taskOwnership,
  labelController.detachLabelFromTask
);

module.exports = router;
