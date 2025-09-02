export namespace ICategory {
  export interface Category {
    id: number;
    name: string;
    isActive?: boolean;
    categoryId?: number;
    createdAt?: Date;
    updatedAt?: Date;
  }

  export interface CreateRequest {
    name: string;
    categoryId?: string;
  }

  export interface UpdateRequest {
    id: number;
    name: string;
    isActive?: boolean;
  }

}
