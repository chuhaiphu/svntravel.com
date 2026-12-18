import { Injectable } from '@nestjs/common';
import {
  ARTICLE_KIND,
  ERROR_RESOURCE,
  type ArticleKind,
  type ErrorResource,
  type ErrorViolation,
  type Province,
  type RichTextDocument,
  type Visibility,
} from '@svntravel/contract';

import type { AdditionalMediaKeyField } from '#src/_common/utils/generator/generate-media-key-list.js';
import { buildMediaKeyClause } from '#src/persistence/build-media-key-clause.prisma.js';
import { Prisma } from '#src/persistence/prisma/generated/client.js';
import { PrismaService } from '#src/persistence/prisma/prisma.service.js';
import { rethrowPersistenceError } from '#src/persistence/rethrow-persistence-error.prisma.js';

import type {
  ArticleListParam,
  CreateArticleRecordInput,
  UpdateArticleRecordInput,
} from '../article.interface.js';
import type { ArticlePayload } from './article.payload.js';
import { ArticleRepository } from './article.repository.js';

const DEFAULT_SORT_BY = 'updatedAt';
const DEFAULT_SORT_ORDER = 'desc';

const ERROR_RESOURCE_BY_ARTICLE_KIND: Record<ArticleKind, ErrorResource> = {
  [ARTICLE_KIND.TOPIC]: ERROR_RESOURCE.TOPIC,
  [ARTICLE_KIND.SERVICE]: ERROR_RESOURCE.SERVICE,
};

const ARTICLE_MEDIA_KEY_COLUMN_GROUP = {
  keyColumnList: ['mainImageKey'],
  additionalMediaColumnList: ['additionalMedia'],
  richTextColumnList: ['content'],
};

const articleSelect = {
  id: true,
  kind: true,
  title: true,
  slug: true,
  mainImageKey: true,
  additionalMedia: true,
  visibility: true,
  views: true,
  likes: true,
  content: true,
  provinces: true,
  author: { select: { id: true, email: true, fullName: true } },
  createdAt: true,
  updatedAt: true,
  articleCategoryArticles: {
    select: {
      articleCategory: { select: { id: true, title: true, slug: true, position: true } },
    },
    orderBy: [{ position: 'asc' }, { id: 'asc' }],
  },
} satisfies Prisma.ArticleSelect;

type ArticleRow = Prisma.ArticleGetPayload<{ select: typeof articleSelect }>;

const toRichTextInput = (document: RichTextDocument | null | undefined) =>
  document === null
    ? Prisma.DbNull
    : (document as unknown as Prisma.InputJsonObject | undefined);

const toArticlePayload = (row: ArticleRow): ArticlePayload => {
  const { articleCategoryArticles, ...articleField } = row;

  return {
    ...articleField,
    kind: row.kind as ArticleKind,
    content: row.content as RichTextDocument | null,
    provinces: row.provinces as Province[],
    visibility: row.visibility as Visibility,
    additionalMedia: row.additionalMedia as AdditionalMediaKeyField,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    categories: articleCategoryArticles.map((link) => link.articleCategory),
  };
};

const buildWhereClause = ({
  filter,
  visibilityLock,
  articleCategoryIdList,
}: ArticleListParam): Prisma.ArticleWhereInput => ({
  kind: filter.kind,
  visibility: visibilityLock ?? filter.visibility,
  author: filter.authorUserId ? { id: filter.authorUserId } : undefined,
  title: filter.search
    ? { contains: filter.search, mode: Prisma.QueryMode.insensitive }
    : undefined,
  articleCategoryArticles: articleCategoryIdList
    ? { some: { articleCategoryId: { in: articleCategoryIdList } } }
    : undefined,
  createdAt:
    filter.createdAtFrom && filter.createdAtTo
      ? { gte: new Date(filter.createdAtFrom), lte: new Date(filter.createdAtTo) }
      : undefined,
});

@Injectable()
export class PrismaArticleRepository extends ArticleRepository {
  constructor(private readonly prismaService: PrismaService) {
    super();
  }

  async count(articleListParam: ArticleListParam): Promise<number> {
    return this.prismaService.client.article.count({
      where: buildWhereClause(articleListParam),
    });
  }

  async findAll(
    articleListParam: ArticleListParam,
    page: number,
    limit: number,
  ): Promise<ArticlePayload[]> {
    const { sortBy, sortOrder } = articleListParam.filter;

    const rowList = await this.prismaService.client.article.findMany({
      where: buildWhereClause(articleListParam),
      select: articleSelect,
      orderBy: [
        { [sortBy ?? DEFAULT_SORT_BY]: sortOrder ?? DEFAULT_SORT_ORDER },
        { id: 'asc' },
      ],
      skip: (page - 1) * limit,
      take: limit,
    });

    return rowList.map(toArticlePayload);
  }

  async findDetail(articleId: string): Promise<ArticlePayload | null> {
    const row = await this.prismaService.client.article.findUnique({
      where: { id: articleId },
      select: articleSelect,
    });

    return row ? toArticlePayload(row) : null;
  }

  async findDetailBySlug(
    kind: ArticleKind,
    slug: string,
    visibility?: string,
  ): Promise<ArticlePayload | null> {
    const row = await this.prismaService.client.article.findUnique({
      where: { kind_slug: { kind, slug }, visibility },
      select: articleSelect,
    });

    return row ? toArticlePayload(row) : null;
  }

  async isSlugTaken(kind: ArticleKind, slug: string): Promise<boolean> {
    const article = await this.prismaService.client.article.findUnique({
      where: { kind_slug: { kind, slug } },
      select: { id: true },
    });

    return article !== null;
  }

  async create(
    createArticleRecordInput: CreateArticleRecordInput,
    authorUserId: string | null,
  ): Promise<ArticlePayload> {
    const row = await this.prismaService.client.article
      .create({
        data: {
          ...createArticleRecordInput,
          content: toRichTextInput(createArticleRecordInput.content),
          authorUserId,
        },
        select: articleSelect,
      })
      .catch(rethrowPersistenceError);

    return toArticlePayload(row);
  }

  async update(
    articleId: string,
    updateArticleRecordInput: UpdateArticleRecordInput,
  ): Promise<ArticlePayload> {
    const row = await this.prismaService.client.article
      .update({
        where: { id: articleId },
        data: {
          ...updateArticleRecordInput,
          content: toRichTextInput(updateArticleRecordInput.content),
          additionalMedia: updateArticleRecordInput.additionalMedia as unknown as
            Prisma.InputJsonObject | undefined,
        },
        select: articleSelect,
      })
      .catch(rethrowPersistenceError);

    return toArticlePayload(row);
  }

  async remove(articleId: string): Promise<void> {
    await this.prismaService.client.article.delete({ where: { id: articleId } });
  }

  async replaceCategories(articleId: string, articleCategoryIdList: string[]): Promise<void> {
    await this.prismaService.client.articleCategoryArticle.deleteMany({ where: { articleId } });

    if (articleCategoryIdList.length === 0) return;

    await this.prismaService.client.articleCategoryArticle.createMany({
      data: articleCategoryIdList.map((articleCategoryId, linkIndex) => ({
        articleId,
        articleCategoryId,
        position: linkIndex,
      })),
    });
  }

  async createView(
    articleId: string,
    ipAddress: string,
    viewedAt: Date,
    viewDate: string,
  ): Promise<number> {
    const { count } = await this.prismaService.client.articleView.createMany({
      data: [{ articleId, ipAddress, viewedAt, viewDate }],
      skipDuplicates: true,
    });
    await this.prismaService.client.articleView.deleteMany({
      where: { viewDate: { lt: viewDate } },
    });
    const [{ views }] = await this.prismaService.client.$queryRaw<{ views: number }[]>`
      UPDATE "Article" SET "views" = "views" + ${count}
      WHERE "id" = ${articleId}
      RETURNING "views"`;

    return views;
  }

  async hasLiked(articleId: string, visitorId: string): Promise<boolean> {
    const like = await this.prismaService.client.articleLike.findUnique({
      where: { articleId_visitorId: { articleId, visitorId } },
      select: { id: true },
    });

    return like !== null;
  }

  async createLike(articleId: string, visitorId: string): Promise<number> {
    const { count } = await this.prismaService.client.articleLike.createMany({
      data: [{ articleId, visitorId }],
      skipDuplicates: true,
    });
    const [{ likes }] = await this.prismaService.client.$queryRaw<{ likes: number }[]>`
      UPDATE "Article" SET "likes" = "likes" + ${count}
      WHERE "id" = ${articleId}
      RETURNING "likes"`;

    return likes;
  }

  async removeLike(articleId: string, visitorId: string): Promise<number> {
    const { count } = await this.prismaService.client.articleLike.deleteMany({
      where: { articleId, visitorId },
    });
    const [{ likes }] = await this.prismaService.client.$queryRaw<{ likes: number }[]>`
      UPDATE "Article" SET "likes" = "likes" - ${count}
      WHERE "id" = ${articleId}
      RETURNING "likes"`;

    return likes;
  }

  async countByMediaKey(mediaKey: string): Promise<number> {
    const [{ count }] = await this.prismaService.client.$queryRaw<{ count: number }[]>`
      SELECT count(*)::int AS "count" FROM "Article"
      WHERE ${buildMediaKeyClause(mediaKey, ARTICLE_MEDIA_KEY_COLUMN_GROUP)}`;

    return count;
  }

  async findByMediaKey(mediaKey: string, limit: number): Promise<ErrorViolation[]> {
    const rowList = await this.prismaService.client.$queryRaw<
      { id: string; kind: ArticleKind; title: string }[]
    >`
      SELECT "id", "kind", "title" FROM "Article"
      WHERE ${buildMediaKeyClause(mediaKey, ARTICLE_MEDIA_KEY_COLUMN_GROUP)}
      ORDER BY "title" ASC, "id" ASC
      LIMIT ${limit}`;

    return rowList.map((row) => ({
      resource: ERROR_RESOURCE_BY_ARTICLE_KIND[row.kind],
      id: row.id,
      name: row.title,
    }));
  }
}
