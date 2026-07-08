import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthedRequest } from '../middleware/auth';
import { ok, fail } from '../utils/response';
import { serializeContact } from '../utils/serializeContact';
import { listContacts, getContactStats } from '../services/contact.service';

// Small helper so every endpoint below fetches a contact the same way,
// and always makes sure the contact belongs to the logged-in account.
async function findOwnedContact(accountId: number, id: number) {
  return prisma.contact.findFirst({ where: { id, accountId } });
}

// GET /api/contacts?favorite=1&search=john&page=1&per_page=15
export async function index(req: AuthedRequest, res: Response) {
  const accountId = req.user!.accountId;

  const favorite = req.query.favorite === '1' || req.query.favorite === 'true';
  const search = typeof req.query.search === 'string' ? req.query.search : undefined;
  const page = req.query.page ? Number(req.query.page) : undefined;
  const perPage = req.query.per_page ? Number(req.query.per_page) : undefined;
  const sortBy = typeof req.query.sort_by === 'string' ? req.query.sort_by : undefined;
  const sortDir = typeof req.query.sort_dir === 'string' ? req.query.sort_dir : undefined;

  const result = await listContacts({
    accountId,
    favoriteOnly: favorite,
    search,
    page,
    perPage,
    sortBy,
    sortDir,
  });

  const data = result.contacts.map(serializeContact);
  ok(res, data, result.meta);
}

// GET /api/contacts/favorites
export async function favorites(req: AuthedRequest, res: Response) {
  const accountId = req.user!.accountId;
  const page = req.query.page ? Number(req.query.page) : undefined;
  const perPage = req.query.per_page ? Number(req.query.per_page) : undefined;

  // Reuses the same listContacts function as index(), just with
  // favoriteOnly forced to true, so there is no separate query logic.
  const result = await listContacts({
    accountId,
    favoriteOnly: true,
    page,
    perPage,
  });

  const data = result.contacts.map(serializeContact);
  ok(res, data, result.meta);
}

// GET /api/contacts/:id
export async function show(req: AuthedRequest, res: Response) {
  const accountId = req.user!.accountId;
  const id = Number(req.params.id);

  const contact = await findOwnedContact(accountId, id);
  if (!contact) {
    fail(res, 404, 'Contact not found');
    return;
  }

  ok(res, serializeContact(contact));
}

// POST /api/contacts/:id/favorite
export async function markFavorite(req: AuthedRequest, res: Response) {
  const accountId = req.user!.accountId;
  const id = Number(req.params.id);

  const contact = await findOwnedContact(accountId, id);
  if (!contact) {
    fail(res, 404, 'Contact not found');
    return;
  }

  const updated = await prisma.contact.update({
    where: { id },
    data: { isFavorite: true },
  });

  ok(res, serializeContact(updated));
}

// DELETE /api/contacts/:id/favorite
export async function removeFavorite(req: AuthedRequest, res: Response) {
  const accountId = req.user!.accountId;
  const id = Number(req.params.id);

  const contact = await findOwnedContact(accountId, id);
  if (!contact) {
    fail(res, 404, 'Contact not found');
    return;
  }

  const updated = await prisma.contact.update({
    where: { id },
    data: { isFavorite: false },
  });

  ok(res, serializeContact(updated));
}

// PATCH /api/contacts/:id/favorite (toggle on/off)
export async function toggleFavorite(req: AuthedRequest, res: Response) {
  const accountId = req.user!.accountId;
  const id = Number(req.params.id);

  const contact = await findOwnedContact(accountId, id);
  if (!contact) {
    fail(res, 404, 'Contact not found');
    return;
  }

  const updated = await prisma.contact.update({
    where: { id },
    data: { isFavorite: !contact.isFavorite },
  });

  ok(res, serializeContact(updated));
}

// PUT /api/contacts/:id/note
export async function updateNote(req: AuthedRequest, res: Response) {
  const accountId = req.user!.accountId;
  const id = Number(req.params.id);
  const personalNote = req.body ? req.body.personal_note : undefined;

  if (personalNote !== null && personalNote !== undefined && typeof personalNote !== 'string') {
    fail(res, 422, 'personal_note must be a string or null');
    return;
  }

  const contact = await findOwnedContact(accountId, id);
  if (!contact) {
    fail(res, 404, 'Contact not found');
    return;
  }

  const updated = await prisma.contact.update({
    where: { id },
    data: { personalNote: personalNote ?? null },
  });

  ok(res, serializeContact(updated));
}

// GET /api/contacts/stats
export async function stats(req: AuthedRequest, res: Response) {
  const accountId = req.user!.accountId;
  const data = await getContactStats(accountId);
  ok(res, data);
}
