/*
  Warnings:

  - The values [PENDING] on the enum `userStatus` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `facebook_id` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `google_id` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `password` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `provider` on the `users` table. All the data in the column will be lost.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "userStatus_new" AS ENUM ('ACTIVE', 'BLOCKED', 'DELETED');
ALTER TABLE "public"."users" ALTER COLUMN "user_status" DROP DEFAULT;
ALTER TABLE "users" ALTER COLUMN "user_status" TYPE "userStatus_new" USING ("user_status"::text::"userStatus_new");
ALTER TYPE "userStatus" RENAME TO "userStatus_old";
ALTER TYPE "userStatus_new" RENAME TO "userStatus";
DROP TYPE "public"."userStatus_old";
ALTER TABLE "users" ALTER COLUMN "user_status" SET DEFAULT 'ACTIVE';
COMMIT;

-- DropIndex
DROP INDEX "users_facebook_id_key";

-- DropIndex
DROP INDEX "users_google_id_key";

-- AlterTable
ALTER TABLE "users" DROP COLUMN "facebook_id",
DROP COLUMN "google_id",
DROP COLUMN "password",
DROP COLUMN "provider",
ALTER COLUMN "user_status" SET DEFAULT 'ACTIVE';

-- DropEnum
DROP TYPE "AuthProvider";

-- CreateIndex
CREATE INDEX "users_user_status_idx" ON "users"("user_status");
