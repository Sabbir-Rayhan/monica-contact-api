import prisma from '../lib/prisma';


interface ListContactsOptions {
  accountId: number;
  favoriteOnly?: boolean;
  search?: string;
  page?: number;
  perPage?: number;
  sortBy?: string;
  sortDir?: string;
}

const ALLOWED_SORT_FIELDS = ['firstName', 'lastName', 'createdAt'];

export async function listContacts(options: ListContactsOptions) {
  const page = options.page && options.page > 0 ? options.page : 1;

  let perPage = options.perPage && options.perPage > 0 ? options.perPage : 15;
  if (perPage > 100) {
    perPage = 100;
  }

  let sortBy = options.sortBy;
  if (!sortBy || !ALLOWED_SORT_FIELDS.includes(sortBy)) {
    sortBy = 'createdAt';
  }

  let sortDir = options.sortDir;
  if (sortDir !== 'asc' && sortDir !== 'desc') {
    sortDir = 'desc';
  }

  // Build the "where" filter once, and reuse it for both the count
  // query and the actual data query below.
  const where: any = { accountId: options.accountId };

  if (options.favoriteOnly) {
    where.isFavorite = true;
  }

  if (options.search && options.search.trim().length > 0) {
    const term = options.search.trim();
    where.OR = [
      { firstName: { contains: term, mode: 'insensitive' } },
      { lastName: { contains: term, mode: 'insensitive' } },
    ];
  }

  const total = await prisma.contact.count({ where });

  const contacts = await prisma.contact.findMany({
    where,
    orderBy: { [sortBy]: sortDir },
    skip: (page - 1) * perPage,
    take: perPage,
  });

  return {
    contacts,
    meta: {
      current_page: page,
      per_page: perPage,
      total,
      last_page: Math.max(1, Math.ceil(total / perPage)),
    },
  };
}

export async function getContactStats(accountId: number) {
  // Three small COUNT queries instead of loading every contact into memory.
  const totalContacts = await prisma.contact.count({
    where: { accountId },
  });

  const favoriteContacts = await prisma.contact.count({
    where: { accountId, isFavorite: true },
  });

  const contactsWithNotes = await prisma.contact.count({
    where: { accountId, personalNote: { not: null } },
  });

  return {
    total_contacts: totalContacts,
    favorite_contacts: favoriteContacts,
    contacts_with_notes: contactsWithNotes,
  };
}
