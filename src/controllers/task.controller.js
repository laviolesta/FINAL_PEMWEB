const prisma = require("../config/prisma");
const { parseListQuery, safeSortField, paginationMeta } = require("../utils/list");

async function assertProjectAccessible({ projectId, user }) {
  const project = await prisma.project.findUnique({ where: { id: projectId } });

  if (!project) {
    return { ok: false, status: 404, message: "Project not found" };
  }

  if (user.role === "ADMIN" || project.ownerId === user.userId) {
    return { ok: true, project };
  }

  return { ok: false, status: 403, message: "Forbidden" };
}

exports.createTask = async (req, res) => {
  try {
    const projectId = parseInt(req.params.projectId);
    const { title, description, status } = req.body;

    const access = await assertProjectAccessible({ projectId, user: req.user });
    if (!access.ok) {
      return res.status(access.status).json({
        success: false,
        message: access.message,
      });
    }

    const task = await prisma.task.create({
      data: {
        title,
        description,
        status,
        projectId,
        ownerId: req.user.role === "ADMIN" ? access.project.ownerId : req.user.userId,
      },
    });

    res.status(201).json({
      success: true,
      message: "Task created",
      data: task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create task",
    });
  }
};

exports.createTaskDirect = async (req, res) => {
  try {
    const { projectId, title, description, status } = req.body;

    const access = await assertProjectAccessible({ projectId, user: req.user });
    if (!access.ok) {
      return res.status(access.status).json({
        success: false,
        message: access.message,
      });
    }

    const task = await prisma.task.create({
      data: {
        title,
        description,
        status,
        projectId,
        ownerId: req.user.role === "ADMIN" ? access.project.ownerId : req.user.userId,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Task created",
      data: task,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create task",
    });
  }
};

exports.getTasksByProject = async (req, res) => {
  try {
    const projectId = parseInt(req.params.projectId);

    const { page, limit, skip, search, sortBy, order } = parseListQuery(req.query);
    const sortField = safeSortField(sortBy, ["createdAt", "id", "title", "status"], "createdAt");

    const { status } = req.query;

    const where = {
      projectId,
      ...(req.user.role === "ADMIN" ? {} : { ownerId: req.user.userId }),
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search } },
              { description: { contains: search } },
            ],
          }
        : {}),
    };

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortField]: order },
        include: {
          labels: { include: { label: true } },
        },
      }),
      prisma.task.count({ where }),
    ]);

    res.status(200).json({
      success: true,
      message: "Tasks fetched",
      data: tasks,
      pagination: paginationMeta(total, page, limit),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch tasks",
    });
  }
};

exports.getTasks = async (req, res) => {
  try {
    const { page, limit, skip, search, sortBy, order } = parseListQuery(req.query);
    const sortField = safeSortField(sortBy, ["createdAt", "id", "title", "status"], "createdAt");

    const { status, projectId, labelId, from, to } = req.query;

    const where = {
      ...(req.user.role === "ADMIN" ? {} : { ownerId: req.user.userId }),
      ...(status ? { status } : {}),
      ...(projectId ? { projectId: Number(projectId) } : {}),
      ...(labelId ? { labels: { some: { labelId: Number(labelId) } } } : {}),
    };

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
      ];
    }

    if (from || to) {
      where.createdAt = {
        ...(from ? { gte: new Date(from) } : {}),
        ...(to ? { lte: new Date(to) } : {}),
      };
    }

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortField]: order },
        include: {
          project: true,
          labels: { include: { label: true } },
        },
      }),
      prisma.task.count({ where }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Tasks fetched",
      data: tasks,
      pagination: paginationMeta(total, page, limit),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch tasks",
    });
  }
};

exports.getTaskById = async (req, res) => {
  try {
    const taskId = parseInt(req.params.id, 10);

    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: {
        project: true,
        labels: { include: { label: true } },
      },
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    if (req.user.role !== "ADMIN" && task.ownerId !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: "Forbidden",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task detail",
      data: task,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch task",
    });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const taskId = parseInt(req.params.id);
    const { title, description, status } = req.body;

    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: { title, description, status },
    });

    res.status(200).json({
      success: true,
      message: "Task updated",
      data: updatedTask,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update task",
    });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const taskId = parseInt(req.params.id);

    await prisma.task.delete({
      where: { id: taskId },
    });

    res.status(204).send();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete task",
    });
  }
};
