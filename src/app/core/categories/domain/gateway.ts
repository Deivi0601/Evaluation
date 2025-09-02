import { Observable } from 'rxjs';
import { ICategory } from './interfaces';
import { IGeneric } from '../../architecture/interface/generic.interface';

export abstract class CategoriesGateway {
  abstract getAll(params?: IGeneric.QueryParams): Observable<IGeneric.ResponsePaginate<ICategory.Category[]>>;
  abstract getActive(): Observable<IGeneric.Response<ICategory.Category[]>>;
  abstract getById(id: number): Observable<IGeneric.Response<ICategory.Category>>;
  abstract create(category: ICategory.CreateRequest): Observable<IGeneric.Response<ICategory.Category>>;
  abstract update(id: number, category: ICategory.UpdateRequest): Observable<IGeneric.Response<ICategory.Category>>;
  abstract delete(id: number): Observable<IGeneric.Response>;
}
