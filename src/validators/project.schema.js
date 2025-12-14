const { z } = require('zod');

const projectCreateBody = z.object({
  name: z.string().min(2, 'Project name is required').max(120),
  description: z.string().max(500).optional().nullable(),
});

const projectUpdateBody = z.object({
  name: z.string().min(2).max(120).optional(),
  description: z.string().max(500).optional().nullable(),
}).refine((obj) => Object.keys(obj).length > 0, 'At least one field must be provided');

const idParams = z.object({
  id: z.coerce.number().int().positive(),
});

const listProjectsQuery = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
  sortBy: z.string().optional(),
  order: z.enum(['asc', 'desc']).optional(),
  search: z.string().optional(),
  ownerId: z.coerce.number().int().positive().optional(),
  from: z.string().optional(),
  to: z.string().optional(),
});

module.exports = {
  projectCreateBody,
  projectUpdateBody,
  idParams,
  listProjectsQuery,
};
