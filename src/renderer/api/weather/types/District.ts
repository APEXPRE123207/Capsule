




export interface DistrictQueryParams {

  lat?: number;

  lng?: number;

  limit?: number;

  adcode?: string;

  keyword?: string;

  keywords?: string;

  subdistrict?: 0 | 1 | 2 | 3;

  page?: number;

  pageSize?: number;
}


export interface DistrictItem {

  name?: string;

  adcode?: string;

  level?: string;

  country?: string;

  country_code?: string;

  province?: string;

  city?: string;

  district?: string;

  lat?: number;

  lng?: number;

  [key: string]: unknown;
}


export interface DistrictResolvedLocation {

  latitude: number;

  longitude: number;

  city: string;

  adcode?: string;
}


export interface DistrictQueryResult {

  code?: number;

  msg?: string;

  message?: string;

  total?: number;

  results?: DistrictItem[];

  data?: {

    list?: DistrictItem[];

    results?: DistrictItem[];
    [key: string]: unknown;
  } | DistrictItem[];

  [key: string]: unknown;
}
