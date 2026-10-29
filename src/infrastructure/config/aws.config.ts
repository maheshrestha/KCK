import { registerAs } from "@nestjs/config";

export const awsConfig = registerAs("aws", () => ({
  region: process.env.AWS_REGION,
  sqsQueueUrl: process.env.SQS_QUEUE_URL,
}));
