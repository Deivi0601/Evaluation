import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
  persistent?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private toasts = signal<Toast[]>([]);
  private idCounter = 0;

  getToasts() {
    return this.toasts.asReadonly();
  }

  private generateId(): string {
    return `toast-${++this.idCounter}-${Date.now()}`;
  }

  private addToast(toast: Omit<Toast, 'id'>): void {
    const newToast: Toast = {
      id: this.generateId(),
      duration: 5000, // 5 seconds default
      ...toast
    };

    this.toasts.update(toasts => [...toasts, newToast]);

    // Auto-remove toast after duration (unless persistent)
    if (!newToast.persistent && newToast.duration && newToast.duration > 0) {
      setTimeout(() => {
        this.removeToast(newToast.id);
      }, newToast.duration);
    }
  }

  success(title: string, message?: string, options?: Partial<Toast>): void {
    this.addToast({
      type: 'success',
      title,
      message,
      ...options
    });
  }

  error(title: string, message?: string, options?: Partial<Toast>): void {
    this.addToast({
      type: 'error',
      title,
      message,
      duration: 7000, // Longer duration for errors
      ...options
    });
  }

  warning(title: string, message?: string, options?: Partial<Toast>): void {
    this.addToast({
      type: 'warning',
      title,
      message,
      ...options
    });
  }

  info(title: string, message?: string, options?: Partial<Toast>): void {
    this.addToast({
      type: 'info',
      title,
      message,
      ...options
    });
  }

  removeToast(id: string): void {
    this.toasts.update(toasts => toasts.filter(toast => toast.id !== id));
  }

  clearAll(): void {
    this.toasts.set([]);
  }

  // Convenience methods for common API responses
  apiSuccess(action: string, entity?: string): void {
    const entityText = entity ? ` ${entity}` : '';
    this.success(`${action} exitoso`, `${entityText} procesado correctamente`);
  }

  apiError(action: string, error?: string, entity?: string): void {
    const entityText = entity ? ` ${entity}` : '';
    const errorMessage = error || 'Error desconocido';
    this.error(`Error en ${action}`, `No se pudo procesar${entityText}: ${errorMessage}`);
  }
}
