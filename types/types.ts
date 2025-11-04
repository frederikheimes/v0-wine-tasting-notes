// types.ts
export type FilterKey =
  | "search"
  | "land"
  | "winery_id"
  | "rating"
  | "weintyp"
  | "region"
  | "sorte"

export type Filters = {
  [K in FilterKey]: string
}
