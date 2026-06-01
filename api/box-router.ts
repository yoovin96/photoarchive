import { z } from "zod";
import { eq, and, desc } from "drizzle-orm";
import { createRouter, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { boxes } from "@db/schema";

export const boxRouter = createRouter({
  list: authedQuery.query(async ({ ctx }) => {
    const db = getDb();
    return db
      .select()
      .from(boxes)
      .where(eq(boxes.userId, ctx.user.id))
      .orderBy(desc(boxes.createdAt));
  }),

  create: authedQuery
    .input(
      z.object({
        label: z.string().min(1).max(255),
        skin: z.string().max(50).optional(),
        bgImage: z.string().optional(),
        boxImage: z.string().optional(),
        ox: z.number().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const [box] = await db.insert(boxes).values({
        userId: ctx.user.id,
        label: input.label,
        skin: input.skin ?? "default",
        bgImage: input.bgImage ?? "/bg_box.png",
        boxImage: input.boxImage ?? "/box.png",
        ox: input.ox ?? Math.floor(Math.random() * 100 - 50),
      });
      return { id: Number(box.insertId) };
    }),

  update: authedQuery
    .input(
      z.object({
        id: z.number(),
        label: z.string().min(1).max(255).optional(),
        skin: z.string().max(50).optional(),
        bgImage: z.string().optional(),
        boxImage: z.string().optional(),
        ox: z.number().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const { id, ...data } = input;
      await db
        .update(boxes)
        .set(data)
        .where(and(eq(boxes.id, id), eq(boxes.userId, ctx.user.id)));
      return { success: true };
    }),

  delete: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      await db
        .delete(boxes)
        .where(and(eq(boxes.id, input.id), eq(boxes.userId, ctx.user.id)));
      return { success: true };
    }),
});
