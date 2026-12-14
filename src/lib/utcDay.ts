import { cache } from "react";

export const utcDay = cache(() => Math.floor(Date.now() / 86_400_000));
