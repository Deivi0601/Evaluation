export namespace IProduct {
  export interface Product {
    id: number;
    sku: string;
    name: string;
    description: string;
    price: number;
    currency: string;
    categoryName: string;
    isActive: boolean;
  }

  export interface CreateRequest {
    sku: string;
    name: string;
    description: string;
    price: number;
    currency: string;
    categoryId: number;
    image: File;
  }

  export interface UpdateRequest {
    id: string;
    name: string;
    description: string;
    price: number;
    currency: string;
    categoryId: number;
    isActive: boolean;
  }
}
