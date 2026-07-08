import { PrismaClient } from '@prisma/client';

// One shared PrismaClient instance, used everywhere in the app.
const prisma = new PrismaClient();

export default prisma;
