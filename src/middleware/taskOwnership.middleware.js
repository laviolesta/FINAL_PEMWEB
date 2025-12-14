const prisma = require('../config/prisma');

module.exports = async (req, res, next) => {
  try {
    const taskId = parseInt(req.params.id || req.params.taskId, 10);

    if (Number.isNaN(taskId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid task id',
      });
    }

    const task = await prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    if (req.user.role === 'ADMIN') {
      req.task = task;
      return next();
    }

    if (task.ownerId !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: not task owner',
      });
    }

    req.task = task;
    return next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Task ownership check failed',
    });
  }
};
