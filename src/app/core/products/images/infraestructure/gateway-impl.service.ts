import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ProductImagesGateway } from '../domain/gateway';
import { IProductImage } from '../domain/interfaces';
import { UrlService } from './url.service';
import { IGeneric } from 'src/app/core/architecture/interface/generic.interface';

@Injectable({
  providedIn: 'root',
})
export class ImplProductImagesGateway extends ProductImagesGateway {
  private readonly http = inject(HttpClient);
  private readonly urlService = inject(UrlService);

  getByProduct(
    productId: number
  ): Observable<IGeneric.ResponsePaginate<IProductImage.ProductImage[]>> {
    return this.http.get<IGeneric.ResponsePaginate<IProductImage.ProductImage[]>>(
      this.urlService.byProductId(productId)
    );
  }

  // setPrimaryImage(
  //   id: number
  // ): Observable<IGeneric.Response<boolean>> {
  //   return this.http.put(
  //     this.urlService.setPrimaryImage(id)
  //   );  
  // }

  // reorderImages(
  //   productId: number,
  //   images: IProductImage.ReorderRequest[]
  // ): Observable<IGeneric.Response> {
  //   return this.http.put(
  //     this.urlService.reorderImages(productId),
  //     images
  //   );
  // }
}
