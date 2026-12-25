import { formation, well } from "./entities";
import type { EntityData, Prettify } from "./types";
import type {
  BuildExistingKeypath,
  GetDirectChildPathsForEntity,
  GetDirectFieldsForEntity,
  GetEntityKeypaths,
  GetExistingKeypaths,
  GetFieldKeypaths,
  GetFullKeypath,
} from "./types/keypaths";

export const ontologyModel = {
  well,
  formation,
} as const;

export type OntologyModel = typeof ontologyModel;

export type OntologyModelData = Prettify<{
  [TRootKeyPath in keyof OntologyModel]?: EntityData<
    OntologyModel[TRootKeyPath]
  >[];
}>;

export type Keypath = Prettify<GetFullKeypath<OntologyModel>>;
export type EntityKeypath = Prettify<GetEntityKeypaths<OntologyModel>>;
export type FieldKeypath = Prettify<GetFieldKeypaths<OntologyModel>>;
export type RootKeypath = keyof OntologyModel;

export type DirectEntityFields<TEntity extends EntityKeypath> =
  GetDirectFieldsForEntity<FieldKeypath, TEntity>;

export type DirectEntityChildren<TEntity extends EntityKeypath> =
  GetDirectChildPathsForEntity<EntityKeypath, TEntity>;

export type ExistingKeypath<TEntityPath extends EntityKeypath = RootKeypath> =
  BuildExistingKeypath<OntologyModel, TEntityPath>;

export type ExistingKeypaths = GetExistingKeypaths<OntologyModel>;

export type {
  EntityField,
  EntityFieldType,
  EntityData,
  OntologyEntity,
} from "./types";
