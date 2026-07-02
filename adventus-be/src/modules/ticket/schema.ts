import Joi from 'joi';
import { TicketPriority, TicketCategory, TicketStatus } from '../../generated/prisma/client';

export const createTicketSchema = Joi.object({
  title: Joi.string().min(1).max(150).required().messages({
    'string.empty': 'Title is required',
    'string.max': 'Title must be at most 150 characters',
    'any.required': 'Title is required',
  }),
  description: Joi.string().min(1).max(5000).required().messages({
    'string.empty': 'Description is required',
    'string.max': 'Description must be at most 5000 characters',
    'any.required': 'Description is required',
  }),
  priority: Joi.string().valid(...Object.values(TicketPriority)).required().messages({
    'any.only': 'Priority must be one of: LOW, MEDIUM, HIGH, CRITICAL',
    'any.required': 'Priority is required',
  }),
  category: Joi.string().valid(...Object.values(TicketCategory)).required().messages({
    'any.only': 'Category must be one of: IT, HR, FACILITIES',
    'any.required': 'Category is required',
  }),
  requesterName: Joi.string().min(1).max(100).required().messages({
    'string.empty': 'Requester name is required',
    'string.max': 'Requester name must be at most 100 characters',
    'any.required': 'Requester name is required',
  }),
});

export const updateStatusSchema = Joi.object({
  status: Joi.string().valid(...Object.values(TicketStatus)).required().messages({
    'any.only': 'Status must be one of: OPEN, IN_PROGRESS, RESOLVED',
    'any.required': 'Status is required',
  }),
});

export const assignAgentSchema = Joi.object({
  agentId: Joi.string().uuid().allow(null).required().messages({
    'string.guid': 'Agent ID must be a valid UUID',
    'any.required': 'Agent ID is required',
  }),
});

export const ticketQuerySchema = Joi.object({
  status: Joi.string().valid(...Object.values(TicketStatus)).optional(),
  priority: Joi.string().valid(...Object.values(TicketPriority)).optional(),
});
