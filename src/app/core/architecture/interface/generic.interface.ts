export namespace IGeneric {
  export interface Response<T = null> {
    isSuccess: boolean;
    errors: string[];
    message: string;
    data: T;
  }

  export interface Paginate<T = null> {
    items: T;
    totalCount: number;
    page: number;
    pageSize: number;
    totalPages: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  }

  export interface ResponsePaginate<T = any> extends Response<Paginate<T>> {}

  export interface QueryParams {
    [param: string]: string | number;
  }
}
