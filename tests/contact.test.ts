import request from 'supertest';
import app from '../src/app';
import prisma from '../src/lib/prisma';

async function createAccountWithUser() {
  const account = await prisma.account.create({ data: { name: 'Test Account' } });
  const user = await prisma.user.create({
    data: { email: 'test@example.com', name: 'Test User', accountId: account.id },
  });
  return { account, user };
}

beforeEach(async () => {
  await prisma.contact.deleteMany();
  await prisma.user.deleteMany();
  await prisma.account.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Contact favorite and notes feature', () => {
  it('marks a contact as favorite', async () => {
    const { account, user } = await createAccountWithUser();
    const contact = await prisma.contact.create({
      data: { accountId: account.id, firstName: 'John', lastName: 'Doe' },
    });

    const res = await request(app)
      .post(`/api/contacts/${contact.id}/favorite`)
      .set('x-user-id', String(user.id));

    expect(res.status).toBe(200);
    expect(res.body.data.is_favorite).toBe(true);
  });

  it('updates a personal note', async () => {
    const { account, user } = await createAccountWithUser();
    const contact = await prisma.contact.create({
      data: { accountId: account.id, firstName: 'Jane', lastName: 'Smith' },
    });

    const res = await request(app)
      .put(`/api/contacts/${contact.id}/note`)
      .set('x-user-id', String(user.id))
      .send({ personal_note: 'Met at the conference' });

    expect(res.status).toBe(200);
    expect(res.body.data.personal_note).toBe('Met at the conference');
  });

  it('filters contacts using favorite=1', async () => {
    const { account, user } = await createAccountWithUser();
    await prisma.contact.createMany({
      data: [
        { accountId: account.id, firstName: 'Favorited', isFavorite: true },
        { accountId: account.id, firstName: 'NotFavorited', isFavorite: false },
      ],
    });

    const res = await request(app)
      .get('/api/contacts?favorite=1')
      .set('x-user-id', String(user.id));

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].first_name).toBe('Favorited');
  });

  it('returns stats scoped to the authenticated account only', async () => {
    const { account, user } = await createAccountWithUser();
    const otherAccount = await prisma.account.create({ data: { name: 'Other Account' } });

    await prisma.contact.createMany({
      data: [
        { accountId: account.id, firstName: 'A', isFavorite: true, personalNote: 'note' },
        { accountId: account.id, firstName: 'B', isFavorite: false },
        { accountId: otherAccount.id, firstName: 'C', isFavorite: true },
      ],
    });

    const res = await request(app)
      .get('/api/contacts/stats')
      .set('x-user-id', String(user.id));

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({
      total_contacts: 2,
      favorite_contacts: 1,
      contacts_with_notes: 1,
    });
  });

  it('rejects requests without a valid x-user-id header', async () => {
    const res = await request(app).get('/api/contacts');
    expect(res.status).toBe(401);
  });
});
