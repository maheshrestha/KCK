import * as Joi from "joi";

export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string().valid("development", "production", "test").required(),

  PORT: Joi.number().required(),

  DATABASE_URL: Joi.string().required(),

  AWS_REGION: Joi.string().required(),

  SQS_QUEUE_URL: Joi.string().required(),
});
