-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('HMC Admin', 'FOH Manager');

-- CreateTable
CREATE TABLE "user" (
    "id" UUID NOT NULL,
    "userName" VARCHAR(255) NOT NULL,
    "email" VARCHAR(255),
    "firstName" VARCHAR(255) NOT NULL,
    "lastName" VARCHAR(255) NOT NULL,
    "role" "UserRole" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_userName_key" ON "user"("userName");
