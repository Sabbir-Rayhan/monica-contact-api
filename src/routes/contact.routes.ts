import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import {
  index,
  favorites,
  stats,
  show,
  markFavorite,
  removeFavorite,
  toggleFavorite,
  updateNote,
} from '../controllers/contact.controller';

const router = Router();

router.use(requireAuth);


router.get('/favorites', favorites);
router.get('/stats', stats);

router.get('/', index);
router.get('/:id', show);

router.post('/:id/favorite', markFavorite);
router.delete('/:id/favorite', removeFavorite);
router.patch('/:id/favorite', toggleFavorite);
router.put('/:id/note', updateNote);

export default router;
