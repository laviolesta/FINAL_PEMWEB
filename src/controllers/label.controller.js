const prisma = require("../config/prisma");
const { parseListQuery, safeSortField, paginationMeta } = require("../utils/list");

exports.createLabel = async (req, res) => {
  try {
    const { name } = req.body;

    const label = await prisma.label.create({
      data: { name },
    });

    res.status(201).json({
      success: true,
      message: "Label created",
      data: label,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Label already exists",
      });
    }

    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Label not found",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to create label",
    });
  }
};

exports.getLabels = async (req, res) => {
  try {
    const { page, limit, skip, search, sortBy, order } = parseListQuery(req.query);
    const sortField = safeSortField(sortBy, ["createdAt", "id", "name"], "createdAt");

    const where = {
      ...(search ? { name: { contains: search } } : {}),
    };

    const [labels, total] = await Promise.all([
      prisma.label.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortField]: order },
      }),
      prisma.label.count({ where }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Labels fetched",
      data: labels,
      pagination: paginationMeta(total, page, limit),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch labels",
    });
  }
};

exports.getLabelById = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    const label = await prisma.label.findUnique({
      where: { id },
    });

    if (!label) {
      return res.status(404).json({
        success: false,
        message: "Label not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Label detail",
      data: label,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch label",
    });
  }
};

exports.updateLabel = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { name } = req.body;

    const updated = await prisma.label.update({
      where: { id },
      data: { name },
    });

    return res.status(200).json({
      success: true,
      message: "Label updated",
      data: updated,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Label already exists",
      });
    }

    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Label not found",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update label",
    });
  }
};

exports.deleteLabel = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    await prisma.label.delete({ where: { id } });

    return res.status(204).send();
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Label not found",
      });
    }
    return res.status(500).json({
      success: false,
      message: "Failed to delete label",
    });
  }
};

exports.attachLabelToTask = async (req, res) => {
  try {
    const taskId = parseInt(req.params.taskId);
    const labelId = parseInt(req.params.labelId);

    const label = await prisma.label.findUnique({ where: { id: labelId } });
    if (!label) {
      return res.status(404).json({
        success: false,
        message: "Label not found",
      });
    }

    await prisma.taskLabel.create({
      data: { taskId, labelId },
    });

    res.status(200).json({
      success: true,
      message: "Label attached to task",
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Label already attached to task",
      });
    }
    res.status(500).json({
      success: false,
      message: "Failed to attach label",
    });
  }
};

exports.detachLabelFromTask = async (req, res) => {
  try {
    const taskId = parseInt(req.params.taskId, 10);
    const labelId = parseInt(req.params.labelId, 10);

    await prisma.taskLabel.delete({
      where: { taskId_labelId: { taskId, labelId } },
    });

    return res.status(204).send();
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Task-label relation not found",
      });
    }
    return res.status(500).json({
      success: false,
      message: "Failed to detach label",
    });
  }
};
