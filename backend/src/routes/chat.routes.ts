import { Router } from 'express';
import {
  sendMessage,
  getConversations,
  getMessages,
  removeConversation,
} from '../controllers/chat.controller';

const router = Router();

router.post('/', sendMessage);
router.get('/conversations', getConversations);
router.get('/conversations/:id/messages', getMessages);
router.delete('/conversations/:id', removeConversation);

export default router;
