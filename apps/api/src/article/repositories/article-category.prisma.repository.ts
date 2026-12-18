import { Injectable } from '@nestjs/common';
import {
  ARTICLE_KIND,
  ERROR_RESOURCE,
  type ArticleKind,
  type ErrorResource,
  type ErrorViolation,
  type RichTextDocument,
} from '@svntravel/contract';

import { UPDATE_POSITION_OFFSET } from '#src/_common/constants/position.constant.js';
import type { TreeLink } from '#src/_common/utils/generator/generate-ancestor-id-list.js';
import type { AdditionalMediaKeyField } from '#src/_common/utils/generator/generate-media-key-list.js';
import { buildMediaKeyClause } from '#src/persistence/build-media-key-clause.prisma.js';
import { Prisma } from '#src/persistence/prisma/generated/client.js';
import { PrismaService } from '#src/persistence/prisma/prisma.service.js';
import { rethrowPersistenceError } from '#src/persistence/rethrow-persistence-error.prisma.js';

import type {
  CreateArticleCategoryRecordInput,
  UpdateArticleCategoryRecordInput,
} from '../article.interface.js';
import type { ArticleCategoryPayload } from './article-category.payload.js';
import { ArticleCategoryRepository } from './article-category.repository.js';

const ERROR_RESOURCE_BY_ARTICLE_KIND: Record<ArticleKind, ErrorResource> = {
  [ARTICLE_KIND.TOPIC]: ERROR_RESOURCE.TOPIC_CATEGORY,
  [ARTICLE_KIND.SERVICE]: ERROR_RESOURCE.SERVICE_CATEGORY,
};

const ARTICLE_CATEGORY_MEDIA_KEY_COLUMN_GROUP = {
  keyColumnList: ['mainImageKey'],
  additionalMediaColumnList: ['additionalMedia'],
  richTextColumnList: ['content'],
};

const articleCategorySelect = {
  id: true,
  kind: true,
  title: true,
  slug: true,
  position: true,
  content: true,
  parentId: true,
  mainImageKey: true,
  additionalMedia: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.ArticleCategorySelect;

type ArticleCategoryRow = Prisma.ArticleCategoryGetPayload<{
  select: typeof articleCategorySelect;
}>;

const toRichTextInput = (document: RichTextDocument | null | undefined) =>
  document === null
    ? Prisma.DbNull
    : (document as unknown as Prisma.InputJsonObject | undefined);

const toArticleCategoryPayload = (row: ArticleCategoryRow): ArticleCategoryPayload => ({
  ...row,
  kind: row.kind as ArticleKind,
  content: row.content as RichTextDocument | null,
  additionalMedia: row.additionalMedia as AdditionalMediaKeyField,
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
});

@Injectable()
export class PrismaArticleCategoryRepository extends ArticleCategoryRepository {
  constructor(private readonly prismaService: PrismaService) {
    super();
  }

  async findAll(kind: ArticleKind): Promise<ArticleCategoryPayload[]> {
    const rowList = await this.prismaService.client.articleCategory.findMany({
      where: { kind },
      select: articleCategorySelect,
      orderBy: [{ position: 'asc' }, { id: 'asc' }],
    });

    return rowList.map(toArticleCategoryPayload);
  }

  async findDetail(articleCategoryId: string): Promise<ArticleCategoryPayload | null> {
    const row = await this.prismaService.client.articleCategory.findUnique({
      where: { id: articleCategoryId },
      select: articleCategorySelect,
    });

    return row ? toArticleCategoryPayload(row) : null;
  }

  async findDetailBySlug(
    kind: ArticleKind,
    slug: string,
  ): Promise<ArticleCategoryPayload | null> {
    const row = await this.prismaService.client.articleCategory.findUnique({
      where: { kind_slug: { kind, slug } },
      select: articleCategorySelect,
    });

    return row ? toArticleCategoryPayload(row) : null;
  }

  async isSlugTaken(kind: ArticleKind, slug: string): Promise<boolean> {
    const articleCategory = await this.prismaService.client.articleCategory.findUnique({
      where: { kind_slug: { kind, slug } },
      select: { id: true },
    });

    return articleCategory !== null;
  }

  async findAllLinks(kind: ArticleKind): Promise<TreeLink[]> {
    return this.prismaService.client.articleCategory.findMany({
      where: { kind },
      select: { id: true, parentId: true },
    });
  }

  async findPlacement(
    articleCategoryId: string,
  ): Promise<{ kind: ArticleKind; parentId: string | null; position: number } | null> {
    const row = await this.prismaService.client.articleCategory.findUnique({
      where: { id: articleCategoryId },
      select: { kind: true, parentId: true, position: true },
    });

    return row ? { ...row, kind: row.kind as ArticleKind } : null;
  }

  async findExistingIds(kind: ArticleKind, articleCategoryIdList: string[]): Promise<string[]> {
    const rowList = await this.prismaService.client.articleCategory.findMany({
      where: { kind, id: { in: articleCategoryIdList } },
      select: { id: true },
    });

    return rowList.map((row) => row.id);
  }

  async findMaxPosition(kind: ArticleKind, parentId: string | null): Promise<number> {
    const result = await this.prismaService.client.articleCategory.aggregate({
      where: { kind, parentId },
      _max: { position: true },
    });

    return result._max.position ?? -1;
  }

  async create(
    createArticleCategoryRecordInput: CreateArticleCategoryRecordInput,
    parentId: string | null,
    position: number,
  ): Promise<ArticleCategoryPayload> {
    const row = await this.prismaService.client.articleCategory
      .create({
        data: {
          ...createArticleCategoryRecordInput,
          content: toRichTextInput(createArticleCategoryRecordInput.content),
          parentId,
          position,
        },
        select: articleCategorySelect,
      })
      .catch(rethrowPersistenceError);

    return toArticleCategoryPayload(row);
  }

  async update(
    articleCategoryId: string,
    updateArticleCategoryRecordInput: UpdateArticleCategoryRecordInput,
  ): Promise<ArticleCategoryPayload> {
    const row = await this.prismaService.client.articleCategory
      .update({
        where: { id: articleCategoryId },
        data: {
          ...updateArticleCategoryRecordInput,
          content: toRichTextInput(updateArticleCategoryRecordInput.content),
          additionalMedia: updateArticleCategoryRecordInput.additionalMedia as unknown as
            Prisma.InputJsonObject | undefined,
        },
        select: articleCategorySelect,
      })
      .catch(rethrowPersistenceError);

    return toArticleCategoryPayload(row);
  }

  async move(
    articleCategoryId: string,
    parentId: string | null,
    position: number,
  ): Promise<void> {
    const placement = await this.findPlacement(articleCategoryId);
    if (!placement) return;

    const { kind } = placement;
    const articleCategory = this.prismaService.client.articleCategory;

    await articleCategory.update({
      where: { id: articleCategoryId },
      data: { parentId: null, position: -UPDATE_POSITION_OFFSET },
    });

    await articleCategory.updateMany({
      where: { kind, parentId: placement.parentId, position: { gt: placement.position } },
      data: { position: { increment: UPDATE_POSITION_OFFSET } },
    });
    await articleCategory.updateMany({
      where: {
        kind,
        parentId: placement.parentId,
        position: { gt: placement.position + UPDATE_POSITION_OFFSET },
      },
      data: { position: { decrement: UPDATE_POSITION_OFFSET + 1 } },
    });

    await articleCategory.updateMany({
      where: { kind, parentId, position: { gte: position } },
      data: { position: { increment: UPDATE_POSITION_OFFSET } },
    });
    await articleCategory.updateMany({
      where: { kind, parentId, position: { gte: position + UPDATE_POSITION_OFFSET } },
      data: { position: { decrement: UPDATE_POSITION_OFFSET - 1 } },
    });

    await articleCategory.update({
      where: { id: articleCategoryId },
      data: { parentId, position },
    });
  }

  async remove(articleCategoryId: string): Promise<void> {
    const placement = await this.findPlacement(articleCategoryId);
    if (!placement) return;

    const { kind } = placement;
    const articleCategory = this.prismaService.client.articleCategory;

    await articleCategory.delete({ where: { id: articleCategoryId } });

    await articleCategory.updateMany({
      where: { kind, parentId: placement.parentId, position: { gt: placement.position } },
      data: { position: { increment: UPDATE_POSITION_OFFSET } },
    });
    await articleCategory.updateMany({
      where: {
        kind,
        parentId: placement.parentId,
        position: { gt: placement.position + UPDATE_POSITION_OFFSET },
      },
      data: { position: { decrement: UPDATE_POSITION_OFFSET + 1 } },
    });
  }

  async countChildren(articleCategoryId: string): Promise<number> {
    return this.prismaService.client.articleCategory.count({
      where: { parentId: articleCategoryId },
    });
  }

  async findChildren(articleCategoryId: string, limit: number): Promise<ErrorViolation[]> {
    const rowList = await this.prismaService.client.articleCategory.findMany({
      where: { parentId: articleCategoryId },
      orderBy: [{ title: 'asc' }, { id: 'asc' }],
      take: limit,
      select: { id: true, kind: true, title: true },
    });

    return rowList.map((row) => ({
      resource: ERROR_RESOURCE_BY_ARTICLE_KIND[row.kind as ArticleKind],
      id: row.id,
      name: row.title,
    }));
  }

  async countByMediaKey(mediaKey: string): Promise<number> {
    const [{ count }] = await this.prismaService.client.$queryRaw<{ count: number }[]>`
      SELECT count(*)::int AS "count" FROM "ArticleCategory"
      WHERE ${buildMediaKeyClause(mediaKey, ARTICLE_CATEGORY_MEDIA_KEY_COLUMN_GROUP)}`;

    return count;
  }

  async findByMediaKey(mediaKey: string, limit: number): Promise<ErrorViolation[]> {
    const rowList = await this.prismaService.client.$queryRaw<
      { id: string; kind: ArticleKind; title: string }[]
    >`
      SELECT "id", "kind", "title" FROM "ArticleCategory"
      WHERE ${buildMediaKeyClause(mediaKey, ARTICLE_CATEGORY_MEDIA_KEY_COLUMN_GROUP)}
      ORDER BY "title" ASC, "id" ASC
      LIMIT ${limit}`;

    return rowList.map((row) => ({
      resource: ERROR_RESOURCE_BY_ARTICLE_KIND[row.kind],
      id: row.id,
      name: row.title,
    }));
  }
}
