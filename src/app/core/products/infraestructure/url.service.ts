import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class UrlService {
  get baseUrl(): string {
    return `${environment.url}Products`;
  }

  byId(id: number) {
    return `${this.baseUrl}/${id}`;
  }

  byCategory(categoryId: number) {
    return `${this.baseUrl}/category/${categoryId}`;
  }
}
