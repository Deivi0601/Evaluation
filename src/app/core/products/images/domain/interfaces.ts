export namespace IProductImage {
  export interface ProductImage {
    id: number;
    productId: number;
    url: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
    isPrimary: boolean;
    altText?: string;
    order: number;
    createdAt: Date;
    updatedAt: Date;
  }

  export interface CreateRequest {
    productId: number;
    imageUrl: string;
    alt: string;
    order: number;
    isPrimary: boolean;
  }

  export interface UpdateRequest {
    id: number;
    isPrimary?: boolean;
    altText?: string;
    order?: number;
  }

  export interface ReorderRequest {
    imageId: number;
    newOrder: number;
  }
}
