export type Prettify<T> = { [K in keyof T]: T[K] } & {};

export type Subpath<TPath extends string> =
  TPath extends `${string}.${infer Sub}` ? Subpath<Sub> : TPath;
