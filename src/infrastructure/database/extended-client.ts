import { PrismaClient } from "prisma/generated/client";
import { softDeleteExtension } from "./extensions/prisma-soft-delete.extension";

const extendClient = (client: PrismaClient) =>
  client.$extends(softDeleteExtension);

class UntypedExtendedClient extends PrismaClient {
  constructor(options?: ConstructorParameters<typeof PrismaClient>[0]) {
    super(options);

    return extendClient(this) as this;
  }
}

export const ExtendedPrismaClient = UntypedExtendedClient as new (
  options?: ConstructorParameters<typeof PrismaClient>[0],
) => ReturnType<typeof extendClient>;
