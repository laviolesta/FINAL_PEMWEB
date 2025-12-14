const prisma = require("../config/prisma");

module.exports = async (req, res, next) => {
  try {
    const projectId = parseInt(req.params.id);

    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    if (req.user.role === "ADMIN") {
      return next();
    }

    if (project.ownerId !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: not project owner",
      });
    }

    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Ownership check failed",
    });
  }
};
