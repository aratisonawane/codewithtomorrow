import type { Request, Response } from 'express';

import { ArticleService } from '../services/article.service';

export class ArticleController {
  static async list(req: Request, res: Response): Promise<void> {
    const articles = await ArticleService.listArticles();
    res.status(200).json({
      status: 'success',
      data: articles
    });
  }

  static async create(req: Request, res: Response): Promise<void> {
    const { title, content } = req.body;
    const article = await ArticleService.createArticle({
      title,
      content,
      authorId: req.user!.sub
    });

    res.status(201).json({
      status: 'success',
      data: article
    });
  }
}

