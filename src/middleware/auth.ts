import { Request, Response, NextFunction } from 'express';
import prisma from '../lib/prisma';

// Monica normally logs users in with a session or token. To keep this
// assignment focused on the Contact feature, we treat a request as
// "authenticated" if it sends a valid user id in the x-user-id header.
// This assumption is explained in the README.

export interface AuthedRequest extends Request {
  user?: {
    id: number;
    accountId: number;
  };
}

export async function requireAuth(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
) {
  const userIdHeader = req.header('x-user-id');
  const userId = Number(userIdHeader);

  if (!userIdHeader || Number.isNaN(userId)) {
    res.status(401).json({ error: { message: 'Missing or invalid x-user-id header' } });
    return;
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) {
    res.status(401).json({ error: { message: 'User not found' } });
    return;
  }

  req.user = { id: user.id, accountId: user.accountId };
  next();
}
