import { inject, Injectable } from '@angular/core';
import {
  HttpClient,
  HttpParams,
  HttpHeaders,
  HttpContext,
} from '@angular/common/http';
import { Observable } from 'rxjs';

/**
 * Interface que define las opciones configurables para las peticiones HTTP.
 * @interface RequestOptions
 * @property {boolean} [useToken=true] - Indica si se debe incluir el token de autenticación
 * @property {Object.<string, string | number>} [params] - Parámetros de consulta para la URL
 * @property {Object.<string, string>} [customHeaders] - Headers personalizados para la petición
 * @property {'json' | 'blob' | 'arraybuffer' | 'text'} [responseType='json'] - Tipo de respuesta esperada
 * @property {HttpContext} [context] - Contexto HTTP adicional para la petición
 */
export interface RequestOptions {
  useToken?: boolean;
  params?: {
    [param: string]:
      | string
      | number
      | boolean
      | readonly (string | number | boolean)[];
  };
  customHeaders?: { [header: string]: string };
  responseType?: 'json' | 'blob' | 'arraybuffer' | 'text';
  context?: HttpContext;
}

/**
 * Servicio HTTP personalizado que extiende las capacidades de HttpClient de Angular.
 * Proporciona métodos para realizar peticiones HTTP con autenticación automática,
 * manejo de parámetros y headers personalizados.
 */
@Injectable({
  providedIn: 'root',
})
export class HttpService {
  private readonly httpClient = inject(HttpClient);

  /**
   * Crea y configura los headers HTTP para la petición.
   * @private
   * @template T - Tipo del cuerpo de la petición (opcional)
   * @param {RequestOptions} [options] - Opciones de la petición
   * @param {T} [body] - Cuerpo de la petición (usado para detectar FormData)
   * @returns {HttpHeaders} Headers configurados para la petición
   */
  private createHeaders<T = unknown>(
    options?: RequestOptions,
    body?: T
  ): HttpHeaders {
    // Si el cuerpo es FormData, no establecer Content-Type para permitir que el navegador lo maneje
    let headers =
      body instanceof FormData
        ? new HttpHeaders({})
        : new HttpHeaders({ 'Content-Type': 'application/json' });

    // Agregar token de autenticación si está habilitado
    if (options?.useToken !== false) {
      // true por defecto
      const token = localStorage.getItem('access_token');
      if (token) {
        headers = headers.set('Authorization', `Bearer ${token}`);
      }
    }

    // Agregar headers personalizados si existen
    if (options?.customHeaders) {
      Object.entries(options.customHeaders).forEach(([key, value]) => {
        if (value) {
          headers = headers.set(key, value);
        }
      });
    }

    return headers;
  }

  /**
   * Convierte un objeto de parámetros en un objeto HttpParams.
   * @private
   * @param {Object.<string, string | number>} [params] - Parámetros a convertir
   * @returns {HttpParams} Objeto HttpParams configurado
   */
  private createParams(params?: RequestOptions['params']): HttpParams {
    let httpParams = new HttpParams();

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value != null && value !== '') {
          // Filtrar valores nulos, undefined o vacíos
          if (Array.isArray(value)) {
            value.forEach((v) => {
              httpParams = httpParams.append(key, v.toString());
            });
          } else {
            httpParams = httpParams.set(key, value.toString());
          }
        }
      });
    }

    return httpParams;
  }

  /**
   * Realiza una petición HTTP GET.
   * @template T - Tipo de dato esperado en la respuesta
   * @param {string} url - URL del endpoint
   * @param {RequestOptions} [options] - Opciones de la petición
   * @returns {Observable<T>} Observable con la respuesta del servidor
   */
  get<T>(url: string, options?: RequestOptions): Observable<T> {
    return this.httpClient.get<T>(url, {
      headers: this.createHeaders(options),
      params: this.createParams(options?.params),
      responseType: options?.responseType as 'json',
      context: options?.context,
    });
  }

  /**
   * Realiza una petición HTTP POST.
   * @template T - Tipo de dato esperado en la respuesta
   * @template B - Tipo del cuerpo de la petición
   * @param {string} url - URL del endpoint
   * @param {B} body - Cuerpo de la petición
   * @param {RequestOptions} [options] - Opciones de la petición
   * @returns {Observable<T>} Observable con la respuesta del servidor
   */
  post<T, B = any>(
    url: string,
    body: B,
    options?: RequestOptions
  ): Observable<T> {
    return this.httpClient.post<T>(url, body, {
      headers: this.createHeaders(options, body),
      params: this.createParams(options?.params),
      responseType: options?.responseType as 'json',
      context: options?.context,
    });
  }

  /**
   * Realiza una petición HTTP PUT.
   * @template T - Tipo de dato esperado en la respuesta
   * @template B - Tipo del cuerpo de la petición
   * @param {string} url - URL del endpoint
   * @param {B} [body] - Cuerpo de la petición (opcional)
   * @param {RequestOptions} [options] - Opciones de la petición
   * @returns {Observable<T>} Observable con la respuesta del servidor
   */
  put<T, B = any>(
    url: string,
    body?: B,
    options?: RequestOptions
  ): Observable<T> {
    return this.httpClient.put<T>(url, body, {
      headers: this.createHeaders(options, body),
      params: this.createParams(options?.params),
      responseType: options?.responseType as 'json',
      context: options?.context,
    });
  }

  /**
   * Realiza una petición HTTP DELETE.
   * @template T - Tipo de dato esperado en la respuesta
   * @param {string} url - URL del endpoint
   * @param {RequestOptions} [options] - Opciones de la petición
   * @returns {Observable<T>} Observable con la respuesta del servidor
   */
  delete<T>(url: string, options?: RequestOptions): Observable<T> {
    return this.httpClient.delete<T>(url, {
      headers: this.createHeaders(options),
      params: this.createParams(options?.params),
      responseType: options?.responseType as 'json',
      context: options?.context,
    });
  }

  createFormData(data: any): FormData {
    const formData = new FormData();

    Object.keys(data).forEach((key) => {
      if (data[key] !== undefined && data[key] !== null) {
        if (data[key] instanceof File) formData.append(key, data[key], data[key].name);
        else formData.append(key, data[key].toString());
      }
    });

    return formData;
  }
}
