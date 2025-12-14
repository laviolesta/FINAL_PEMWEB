const { z } = require('zod');

const statusEnum = z.enum(['TODO', 'IN_PROGRESS', 'DONE']);

const createTaskBody = z.object({
  projectId: z.coerce.number().int().positive().optional(),
  title: z.string().min(2, 'Title is required').max(200),
  description: z.string().max(1000).optional().nullable(),
  status: statusEnum.optional(),
});

const createTaskDirectBody = createTaskBody.extend({
  projectId: z.coerce.number().int().positive(),
});

const updateTaskBody = z.object({
  title: z.string().min(2).max(200).optional(),
  description: z.string().max(1000).optional().nullable(),
  status: statusEnum.optional(),
}).refine((obj) => Object.keys(obj).length > 0, 'At least one field must be provided');

const taskIdParams = z.object({
  id: z.coerce.number().int().positive(),
});

const projectIdParams = z.object({
  projectId: z.coerce.number().int().positive(),
});

const listTasksQuery = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
  sortBy: z.string().optional(),
  order: z.enum(['asc', 'desc']).optional(),
  search: z.string().optional(),
  status: statusEnum.optional(),
  projectId: z.coerce.number().int().positive().optional(),
  labelId: z.coerce.number().int().positive().optional(),
  from: z.string().optional(),
  to: z.string().optional(),
});

module.exports = {
  statusEnum,
  createTaskBody,
  createTaskDirectBody,
  updateTaskBody,
  taskIdParams,
  projectIdParams,
  listTasksQuery,
};
