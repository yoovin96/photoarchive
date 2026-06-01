import { authRouter } from "./auth-router";
import { boxRouter } from "./box-router";
import { albumRouter } from "./album-router";
import { photoRouter } from "./photo-router";
import { createRouter, publicQuery } from "./middleware";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  box: boxRouter,
  album: albumRouter,
  photo: photoRouter,
});

export type AppRouter = typeof appRouter;
