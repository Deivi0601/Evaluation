import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class UrlService {
  private get baseUrl(): string {
    return `${environment.url}Categories`;
  }

  get all() {
    return this.baseUrl;
  }

  get active() {
    return `${this.baseUrl}/active`;
  }

  byId(id: number) {
    return `${this.baseUrl}/${id}`;
  }
}
