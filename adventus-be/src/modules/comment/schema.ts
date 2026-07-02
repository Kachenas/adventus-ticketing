import Joi from 'joi';

export const createCommentSchema = Joi.object({
  author: Joi.string().min(1).max(100).required().messages({
    'string.empty': 'Author name is required',
    'string.max': 'Author name must be at most 100 characters',
    'any.required': 'Author name is required',
  }),
  message: Joi.string().min(1).max(5000).required().messages({
    'string.empty': 'Message is required',
    'string.max': 'Message must be at most 5000 characters',
    'any.required': 'Message is required',
  }),
});
