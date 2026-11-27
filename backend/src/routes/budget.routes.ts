import { Router } from 'express';
import {
  createBudget,
  getBudgets,
  patchBudget,
  removeBudget,
} from '../controllers/budget.controller';

const router = Router();

router.get('/', getBudgets);
router.post('/', createBudget);
router.patch('/:id', patchBudget);
router.delete('/:id', removeBudget);

export default router;
