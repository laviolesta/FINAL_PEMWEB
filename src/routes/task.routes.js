const express = require("express");
const router = express.Router();

const taskController = require("../controllers/task.controller");
const authMiddleware = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const taskOwnership = require("../middleware/taskOwnership.middleware");
const {
  createTaskBody,
  createTaskDirectBody,
  updateTaskBody,
  taskIdParams,
  projectIdParams,
  listTasksQuery,
} = require("../validators/task.schema");

router.use(authMiddleware);

router.get("/tasks", validate({ query: listTasksQuery }), taskController.getTasks);
router.post("/tasks", validate({ body: createTaskDirectBody }), taskController.createTaskDirect);
router.get("/tasks/:id", validate({ params: taskIdParams }), taskController.getTaskById);

router.post(
  "/projects/:projectId/tasks",
  validate({ params: projectIdParams, body: createTaskBody }),
  taskController.createTask
);
router.get(
  "/projects/:projectId/tasks",
  validate({ params: projectIdParams, query: listTasksQuery }),
  taskController.getTasksByProject
);

router.put(
  "/tasks/:id",
  validate({ params: taskIdParams, body: updateTaskBody }),
  taskOwnership,
  taskController.updateTask
);
router.patch(
  "/tasks/:id",
  validate({ params: taskIdParams, body: updateTaskBody }),
  taskOwnership,
  taskController.updateTask
);
router.delete(
  "/tasks/:id",
  validate({ params: taskIdParams }),
  taskOwnership,
  taskController.deleteTask
);

module.exports = router;
