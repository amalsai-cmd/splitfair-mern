import { Router } from 'express';
import {
  addExpense,
  createGroup,
  deleteExpense,
  getGroupById,
  listGroups,
  recordSettlement,
} from '../controllers/groupController.js';
import {
  validateAddExpense,
  validateCreateGroup,
  validateObjectId,
  validateRecordSettlement,
} from '../middleware/validateGroup.js';

const router = Router();

router.get('/', listGroups);
router.post('/', validateCreateGroup, createGroup);
router.get('/:groupId', validateObjectId('groupId'), getGroupById);
router.post('/:groupId/expenses', validateObjectId('groupId'), validateAddExpense, addExpense);
router.delete(
  '/:groupId/expenses/:expenseId',
  validateObjectId('groupId'),
  validateObjectId('expenseId'),
  deleteExpense
);
router.post(
  '/:groupId/settlements',
  validateObjectId('groupId'),
  validateRecordSettlement,
  recordSettlement
);

export default router;
