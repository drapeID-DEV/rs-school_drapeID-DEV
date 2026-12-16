export type TUnit = 'metric' | 'imperial';

export interface ISearchQuery {
  city: string;
  units: TUnit;
}
