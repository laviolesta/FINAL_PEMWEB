const { z } = require('zod');

const labelCreateBody = z.object({
  name: z.string().min(1, 'Label name is required').max(50),
});

const labelUpdateBody = z.object({
  name: z.string().min(1).max(50).optional(),
}).refine((obj) => Object.keys(obj).length > 0, 'At least one field must be provided');

const idParams = z.object({
  id: z.coerce.number().int().positive(),
});

const taskLabelParams = z.object({
  taskId: z.coerce.number().int().positive(),
  labelId: z.coerce.number().int().positive(),
});

const listLabelsQuery = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
  sortBy: z.string().optional(),
  order: z.enum(['asc', 'desc']).optional(),
  search: z.string().optional(),
});

module.exports = {
  labelCreateBody,
  labelUpdateBody,
  idParams,
  taskLabelParams,
  listLabelsQuery,
};
