import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { IProduct } from './interfaces';
import { ProductsGateway } from './gateway';
import { IGeneric } from '../../architecture/interface/generic.interface';

@Injectable({
  providedIn: 'root'
})
export class ProductsUseCase {
  private readonly gateway = inject(ProductsGateway);

  getAll(params: IGeneric.QueryParams): Observable<IGeneric.ResponsePaginate<IProduct.Product[]>> {
    return this.gateway.getAll(params);
  }

  getByCategory(categoryId: number): Observable<IGeneric.Response<IProduct.Product>> {
    return this.gateway.getByCategory(categoryId);
  }

  getById(id: number): Observable<IGeneric.Response<IProduct.Product>> {
    return this.gateway.getById(id);
  }

  create(product: IProduct.CreateRequest): Observable<IGeneric.Response<IProduct.Product>> {
    return this.gateway.create(product);
  }

  update(id: number, product: IProduct.UpdateRequest): Observable<IGeneric.Response<IProduct.Product>> {
    return this.gateway.update(id, product);
  }

  delete(id: number): Observable<IGeneric.Response> {
    return this.gateway.delete(id);
  }
}
