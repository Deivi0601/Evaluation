import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { UrlService } from './url.service';
import { HttpService } from '../../architecture/http/http.service';
import { CategoriesGateway } from '../domain/gateway';
import { ICategory } from '../domain/interfaces';
import { IGeneric } from '../../architecture/interface/generic.interface';

@Injectable()
export class ImplCategoriesGateway implements CategoriesGateway {
  private readonly httpService = inject(HttpService);
  private readonly url = inject(UrlService);

  getAll(params?: IGeneric.QueryParams): Observable<IGeneric.ResponsePaginate<ICategory.Category[]>> {
    return this.httpService.get(this.url.all, { params });
  }

  getActive(): Observable<IGeneric.Response<ICategory.Category[]>> {
    return this.httpService.get(this.url.active);
  }

  getById(id: number): Observable<IGeneric.Response<ICategory.Category>> {
    return this.httpService.get(this.url.byId(id));
  }

  create(category: ICategory.CreateRequest): Observable<IGeneric.Response<ICategory.Category>> {
    return this.httpService.post(this.url.all, category);
  }

  update(id: number, category: ICategory.UpdateRequest): Observable<IGeneric.Response<ICategory.Category>> {
    return this.httpService.put(this.url.byId(id), category);
  }

  delete(id: number): Observable<IGeneric.Response> {
    return this.httpService.delete(this.url.byId(id));
  }
}
