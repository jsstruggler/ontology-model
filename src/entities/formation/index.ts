import type { OntologyEntity } from "@/types";

export const formation = {
  name: "formation",
  fields: [
    { name: "name", type: "string", nullable: true },
    { name: "field", type: "string", optional: true },
  ],
} as const satisfies OntologyEntity;
