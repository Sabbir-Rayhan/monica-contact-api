import { Contact } from '@prisma/client';

// Converts our Prisma contact (camelCase) into the snake_case shape
// used by Monica's own API responses, e.g. is_favorite, personal_note.
export function serializeContact(contact: Contact) {
  return {
    id: contact.id,
    first_name: contact.firstName,
    last_name: contact.lastName,
    is_favorite: contact.isFavorite,
    personal_note: contact.personalNote,
    created_at: contact.createdAt,
    updated_at: contact.updatedAt,
  };
}
