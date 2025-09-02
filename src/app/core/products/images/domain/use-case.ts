import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { IProductImage } from './interfaces';
import { ProductImagesGateway } from './gateway';
import { IGeneric } from 'src/app/core/architecture/interface/generic.interface';

@Injectable({
  providedIn: 'root'
})
export class ProductsImagesUseCase {
  private readonly gateway = inject(ProductImagesGateway);

  getByProduct(productId: number): Observable<IGeneric.ResponsePaginate<IProductImage.ProductImage[]>> {
    return this.gateway.getByProduct(productId);
  }

  // setPrimaryImage(id:number): Observable<IGeneric.Response<boolean>> {
  //   return this.gateway.setPrimaryImage(id);
  // }

  // create(request: IProductImage.CreateRequest): Observable<IGeneric.Response<IProductImage.ProductImage>> {
  //   return this.gateway.create(request);
  // }

  // reorderImages(request: IProductImage.ReorderRequest): Observable<IGeneric.Response> {
  //   return this.gateway.reorderImages(request);
  // }
}
