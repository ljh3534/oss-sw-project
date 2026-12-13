import { hashToBucket } from "./flags";

export type Variant = "A" | "B";

export function assignVariant(experiment: string, userId: string): Variant {
  return hashToBucket(`${experiment}:${userId}`) < 50 ? "A" : "B";
}
