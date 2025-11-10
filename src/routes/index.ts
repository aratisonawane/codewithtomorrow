import { Router } from 'express';

import { authRouter } from './auth.routes';
import { articleRouter } from './article.routes';

const router = Router();

router.use('/auth', authRouter);
router.use('/articles', articleRouter);

export const apiRouter = router;

