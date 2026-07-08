import { Response } from 'express';

// Every endpoint in this project replies using one of these three
// helpers, so the JSON shape stays consistent across the whole API.

export function ok(res: Response, data: unknown, meta?: object) {
  if (meta) {
    return res.status(200).json({ data, meta });
  }
  return res.status(200).json({ data });
}

export function created(res: Response, data: unknown) {
  return res.status(201).json({ data });
}

export function fail(res: Response, statusCode: number, message: string) {
  return res.status(statusCode).json({ error: { message } });
}
