import type { OntologyEntity } from "./entities";
import { Subpath } from "./utils";

type GetChildren<T extends OntologyEntity> =
  T["children"] extends readonly any[] ? T["children"][number] : never;

type GetFieldsKeypaths<
  T extends OntologyEntity,
  Prefix extends string = "",
> = T["fields"][number]["name"] extends string
  ? `${Prefix}${T["fields"][number]["name"]}`
  : never;

// --- 1. Рекурсивный сбор ТОЛЬКО путей до сущностей ---
type BuildEntityPaths<T extends OntologyEntity, Prefix extends string = ""> =
  GetChildren<T> extends infer C
    ? C extends OntologyEntity
      ? `${Prefix}${C["name"]}` | BuildEntityPaths<C, `${Prefix}${C["name"]}.`>
      : never
    : never;

// --- 2. Рекурсивный сбор ТОЛЬКО путей до полей ---
type BuildFieldPaths<T extends OntologyEntity, Prefix extends string = ""> =
  // Поля текущей сущности
  | GetFieldsKeypaths<T, Prefix>
  // Рекурсивно заходим в дочерние сущности за их полями (не добавляя имя самой дочерней сущности в union)
  | (GetChildren<T> extends infer C
      ? C extends OntologyEntity
        ? BuildFieldPaths<C, `${Prefix}${C["name"]}.`>
        : never
      : never);

/** Все пути до сущностей (например: "well" | "well.perforation") */
export type GetEntityKeypaths<T extends Record<string, OntologyEntity>> = {
  [K in keyof T & string]: `${K}` | BuildEntityPaths<T[K], `${K}.`>;
}[keyof T & string];

/** Все пути до полей (например: "well.name" | "well.perforation.date") */
export type GetFieldKeypaths<T extends Record<string, OntologyEntity>> = {
  [K in keyof T & string]: BuildFieldPaths<T[K], `${K}.`>;
}[keyof T & string];

/** Все пути вместе (можно собрать как объединение двух типов выше) */
export type GetFullKeypath<T extends Record<string, OntologyEntity>> =
  | GetEntityKeypaths<T>
  | GetFieldKeypaths<T>;

export type GetDirectFieldsForEntity<
  TAllFieldPaths extends string,
  TEntityPath extends string,
> = TAllFieldPaths extends `${TEntityPath}.${infer FieldName}`
  ? FieldName extends `${string}.${string}`
    ? never
    : `${TEntityPath}.${FieldName}`
  : never;

export type GetDirectChildPathsForEntity<
  TAllEntityPaths extends string,
  TEntityPath extends string,
> = TAllEntityPaths extends `${TEntityPath}.${infer ChildName}`
  ? ChildName extends `${string}.${string}`
    ? never
    : `${TEntityPath}.${ChildName}`
  : never;

export type BuildExistingKeypath<
  TModel extends Record<string, OntologyEntity>,
  TEntityPath extends GetEntityKeypaths<TModel> = GetEntityKeypaths<TModel>,
> = TEntityPath extends any
  ? {
      entity: Subpath<TEntityPath>;
      paths: Subpath<
        GetDirectFieldsForEntity<GetFieldKeypaths<TModel>, TEntityPath>
      >[];
      children?: [
        GetDirectChildPathsForEntity<GetEntityKeypaths<TModel>, TEntityPath>,
      ] extends [never]
        ? never
        : GetDirectChildPathsForEntity<
              GetEntityKeypaths<TModel>,
              TEntityPath
            > extends infer TChild extends GetEntityKeypaths<TModel>
          ? BuildExistingKeypath<TModel, TChild>[]
          : never;
    }
  : never;

export type GetExistingKeypaths<TModel extends Record<string, OntologyEntity>> =
  BuildExistingKeypath<
    TModel,
    Extract<GetEntityKeypaths<TModel>, keyof TModel & string>
  >[];
