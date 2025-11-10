import type { Article } from '@prisma/client';

import { ArticleRepository, type ArticleWithAuthor } from '../repositories/article.repository';
import { getFromCache, setCache, deleteCache } from '../utils/cache';
import { SocketManager } from '../socket/socket-manager';

const ARTICLES_CACHE_KEY = 'articles:all';

interface CreateArticleInput {
  title: string;
  content: string;
  authorId: string;
}

export class ArticleService {
  static async listArticles(): Promise<ArticleWithAuthor[]> {
    const cached = await getFromCache<ArticleWithAuthor[]>(ARTICLES_CACHE_KEY);
    if (cached) {
      return cached;
    }

    const articles = await ArticleRepository.findMany();
    await setCache(ARTICLES_CACHE_KEY, articles, 60);
    return articles;
  }

  static async createArticle({ title, content, authorId }: CreateArticleInput): Promise<Article> {
    const article = await ArticleRepository.create({
      title,
      content,
      author: { connect: { id: authorId } }
    });

    await deleteCache(ARTICLES_CACHE_KEY);

    SocketManager.emitArticleCreated(article);

    return article;
  }
}

