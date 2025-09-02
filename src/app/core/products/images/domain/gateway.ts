import { Observable } from 'rxjs';
import { IProductImage } from './interfaces';
import { IGeneric } from 'src/app/core/architecture/interface/generic.interface';

export abstract class ProductImagesGateway {
  abstract getByProduct(productId: number): Observable<IGeneric.ResponsePaginate<IProductImage.ProductImage[]>>;

  // abstract setPrimaryImage(id:number): Observable<IGeneric.Response<boolean>>;

  // abstract create(request: IProductImage.CreateRequest): Observable<IGeneric.Response<IProductImage.ProductImage>>;

  // abstract reorderImages(request: IProductImage.ReorderRequest): Observable<IGeneric.Response>;
}
