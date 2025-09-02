import { inject, Injectable } from '@angular/core';
import { CategoriesGateway } from './gateway';
import { ICategory } from './interfaces';
import { IGeneric } from '../../architecture/interface/generic.interface';

@Injectable({
  providedIn: 'root',
})
export class CategoriesUseCase {
  private readonly gateway = inject(CategoriesGateway);

  getAll(params?: IGeneric.QueryParams) {
    return this.gateway.getAll(params);
  }

  getActive() {
    return this.gateway.getActive();
  }

  getById(id: number) {
    return this.gateway.getById(id);
  }

  create(category: ICategory.CreateRequest) {
    return this.gateway.create(category);
  }

  update(id: number, category: ICategory.UpdateRequest) {
    return this.gateway.update(id, category);
  }

  delete(id: number) {
    return this.gateway.delete(id);
  }
}
