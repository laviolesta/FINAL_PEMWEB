const prisma = require("../config/prisma");
const { parseListQuery, safeSortField, paginationMeta } = require("../utils/list");

exports.createProject = async (req, res) => {
  try {
    const { name, description } = req.body;

    const project = await prisma.project.create({
      data: {
        name,
        description,
        ownerId: req.user.userId,
      },
    });

    res.status(201).json({
      success: true,
      message: "Project created",
      data: project,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create project",
    });
  }
};

exports.getProjects = async (req, res) => {
  try {
    const { page, limit, skip, search, sortBy, order } = parseListQuery(req.query);

    const sortField = safeSortField(sortBy, ["createdAt", "id", "name"], "createdAt");

    const { ownerId, from, to } = req.query;
    const where = {
      ...(req.user.role === "ADMIN"
        ? (ownerId ? { ownerId: Number(ownerId) } : {})
        : { ownerId: req.user.userId }),
    };

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
      ];
    }

    if (from || to) {
      where.createdAt = {
        ...(from ? { gte: new Date(from) } : {}),
        ...(to ? { lte: new Date(to) } : {}),
      };
    }

    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortField]: order },
      }),
      prisma.project.count({ where }),
    ]);

    res.status(200).json({
      success: true,
      message: "Projects fetched",
      data: projects,
      pagination: paginationMeta(total, page, limit),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch projects",
    });
  }
};

exports.getProjectById = async (req, res) => {
  try {
    const projectId = parseInt(req.params.id);

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        tasks: {
          include: {
            labels: { include: { label: true } },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Project detail",
      data: project,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch project",
    });
  }
};

exports.updateProject = async (req, res) => {
  try {
    const projectId = parseInt(req.params.id);
    const { name, description } = req.body;

    const project = await prisma.project.update({
      where: { id: projectId },
      data: { name, description },
    });

    res.status(200).json({
      success: true,
      message: "Project updated",
      data: project,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update project",
    });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    const projectId = parseInt(req.params.id);

    await prisma.project.delete({
      where: { id: projectId },
    });

    res.status(204).send();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete project",
    });
  }
};
