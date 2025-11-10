import type { Article, Prisma, User } from '@prisma/client';

import { prisma } from '../config/prisma';

export type ArticleWithAuthor = Article & {
  author: Pick<User, 'id' | 'name' | 'email'>;
};

export class ArticleRepository {
  static create(data: Prisma.ArticleCreateInput): Promise<Article> {
    return prisma.article.create({ data });
  }

  static findMany(): Promise<ArticleWithAuthor[]> {
    return prisma.article.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });
  }
}

