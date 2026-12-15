import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

export const CATEGORIES = [
  'phan-tich-co-phieu',
  'phuong-phap-dinh-gia',
  'doc-bao-cao-tai-chinh',
  'cong-cu-ma-nguon',
] as const;

const posts = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/posts' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().max(90),
        description: z.string().min(80).max(170),
        pubDate: z.coerce.date(),
        updatedDate: z.coerce.date().optional(),
        category: z.enum(CATEGORIES),
        tags: z.array(z.string().regex(/^[a-z0-9-]+$/)).default([]),
        ticker: z.string().optional(),
        exchange: z.enum(['HOSE', 'HNX', 'UPCoM']).optional(),
        dataAsOf: z.coerce.date().optional(),
        cover: image().optional(),
        coverAlt: z.string().optional(),
        keyFigures: z
          .array(
            z.object({
              label: z.string(),
              value: z.string(),
              delta: z.string().optional(),
            }),
          )
          .default([]),
        math: z.boolean().default(false),
        draft: z.boolean().default(false),
        sample: z.boolean().default(false),
      })
      .refine((d) => d.category !== 'phan-tich-co-phieu' || !!d.dataAsOf, {
        message: 'Bài phân tích cổ phiếu bắt buộc có dataAsOf',
      })
      .refine((d) => !d.cover || !!d.coverAlt, {
        message: 'Phải có coverAlt khi đặt cover',
      }),
});

export const collections = { posts };
