import { Router } from 'express';

import { ArticleController } from '../controllers/article.controller';
import { requireAuth } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { createArticleSchema } from '../schemas/article.schema';

const router = Router();

router.get('/', requireAuth, ArticleController.list);
router.post('/', requireAuth, validate(createArticleSchema), ArticleController.create);

export const articleRouter = router;

