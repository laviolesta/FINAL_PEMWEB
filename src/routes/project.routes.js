const express = require("express");
const router = express.Router();

const projectController = require("../controllers/project.controller");
const authMiddleware = require("../middleware/auth.middleware");
const ownershipMiddleware = require("../middleware/ownership.middleware");
const validate = require("../middleware/validate.middleware");
const {
  projectCreateBody,
  projectUpdateBody,
  idParams,
  listProjectsQuery,
} = require("../validators/project.schema");

router.use(authMiddleware);

router.post("/", validate({ body: projectCreateBody }), projectController.createProject);
router.get("/", validate({ query: listProjectsQuery }), projectController.getProjects);
router.get("/:id", validate({ params: idParams }), ownershipMiddleware, projectController.getProjectById);
router.put("/:id", validate({ params: idParams, body: projectUpdateBody }), ownershipMiddleware, projectController.updateProject);
router.patch("/:id", validate({ params: idParams, body: projectUpdateBody }), ownershipMiddleware, projectController.updateProject);
router.delete("/:id", validate({ params: idParams }), ownershipMiddleware, projectController.deleteProject);

module.exports = router;
