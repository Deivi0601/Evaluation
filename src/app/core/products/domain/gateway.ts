import { Observable } from 'rxjs';
import { IProduct } from './interfaces';
import { IGeneric } from '../../architecture/interface/generic.interface';

export abstract class ProductsGateway {
    abstract getAll(params?: IGeneric.QueryParams): Observable<IGeneric.ResponsePaginate<IProduct.Product[]>>;
    abstract getByCategory(categoryId: number): Observable<IGeneric.Response<IProduct.Product>>;
    abstract getById(id: number): Observable<IGeneric.Response<IProduct.Product>>;
    abstract create(product: IProduct.CreateRequest): Observable<IGeneric.Response<IProduct.Product>>;
    abstract update(id: number, product: IProduct.UpdateRequest): Observable<IGeneric.Response<IProduct.Product>>;
    abstract delete(id: number): Observable<IGeneric.Response>;
}
