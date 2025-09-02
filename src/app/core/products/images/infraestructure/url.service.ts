import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class UrlService {
  get baseUrl(): string {
    return `${environment.url}ProductImages`;
  }

  byId(id: number) {
    return `${this.baseUrl}/${id}`;
  }

  byProductId(productId: number) {
    return `${this.baseUrl}/product/${productId}`;
  }

  setPrimaryImage(id: number) {
    return `${this.byId(id)}/set-primary`;
  }

  reorderImages(productId: number) {
    return `${this.byProductId(productId)}/reorder`;
  }
}
