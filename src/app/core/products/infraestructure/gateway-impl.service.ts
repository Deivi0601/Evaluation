import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { UrlService } from './url.service';
import { HttpService } from '../../architecture/http/http.service';
import { ProductsGateway } from '../domain/gateway';
import { IProduct } from '../domain/interfaces';
import { IGeneric } from '../../architecture/interface/generic.interface';

@Injectable()
export class ImplProductsGateway implements ProductsGateway {
  private readonly httpService = inject(HttpService);
  private readonly url = inject(UrlService);

  getAll(
    params?: IGeneric.QueryParams
  ): Observable<IGeneric.ResponsePaginate<IProduct.Product[]>> {
    return this.httpService.get(this.url.baseUrl, {
      params,
    });
  }

  getByCategory(
    categoryId: number
  ): Observable<IGeneric.Response<IProduct.Product>> {
    return this.httpService.get(this.url.byCategory(categoryId));
  }

  getById(id: number): Observable<IGeneric.Response<IProduct.Product>> {
    return this.httpService.get(this.url.byId(id));
  }

  create(
    product: IProduct.CreateRequest
  ): Observable<IGeneric.Response<IProduct.Product>> {
    const formData = this.httpService.createFormData(product);
    return this.httpService.post(this.url.baseUrl, formData);
  }

  update(
    id: number,
    product: IProduct.UpdateRequest
  ): Observable<IGeneric.Response<IProduct.Product>> {
    const formData = this.httpService.createFormData(product);
    return this.httpService.put(this.url.byId(id), formData);
  }

  delete(id: number): Observable<IGeneric.Response> {
    return this.httpService.delete(this.url.byId(id));
  }
}
