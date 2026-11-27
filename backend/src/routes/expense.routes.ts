import { Router } from 'express';
import {
  createExpense,
  getExpenses,
  patchExpense,
  removeExpense,
} from '../controllers/expense.controller';

const router = Router();

router.get('/', getExpenses);
router.post('/', createExpense);
router.patch('/:id', patchExpense);
router.delete('/:id', removeExpense);

export default router;
