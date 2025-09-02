import { Component, Input, Output, EventEmitter, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IProductImage } from '../../../core/products/domain/product-image.interface';
import { ButtonComponent } from '../button/button.component';

@Component({
  selector: 'app-image-gallery',
  standalone: true,
  imports: [CommonModule, ButtonComponent],
  template: `
    <div class="image-gallery">
      @if (images().length === 0) {
        <div class="no-images">
          <div class="no-images-icon">🖼️</div>
          <p>No hay imágenes disponibles</p>
          <app-button 
            variant="primary" 
            size="sm"
            (click)="onAddImages()"
          >
            Agregar imágenes
          </app-button>
        </div>
      } @else {
        <div class="gallery-header">
          <h4>Imágenes del producto ({{ images().length }})</h4>
          <app-button 
            variant="outline" 
            size="sm"
            (click)="onAddImages()"
          >
            + Agregar más
          </app-button>
        </div>

        <div class="images-grid">
          @for (image of images(); track image.id) {
            <div class="image-item" [class.primary]="image.isPrimary">
              <div class="image-container">
                <img 
                  [src]="image.url" 
                  [alt]="image.altText || 'Imagen del producto'"
                  class="product-image"
                  (error)="onImageError($event)"
                >
                
                @if (image.isPrimary) {
                  <div class="primary-badge">Principal</div>
                }
                
                <div class="image-overlay">
                  <div class="image-actions">
                    @if (!image.isPrimary) {
                      <app-button
                        variant="primary"
                        size="xs"
                        (click)="onSetPrimary(image.id)"
                        title="Establecer como principal"
                      >
                        ⭐
                      </app-button>
                    }
                    
                    <app-button
                      variant="outline"
                      size="xs"
                      (click)="onEditImage(image)"
                      title="Editar imagen"
                    >
                      ✏️
                    </app-button>
                    
                    <app-button
                      variant="danger"
                      size="xs"
                      (click)="onDeleteImage(image.id)"
                      title="Eliminar imagen"
                    >
                      🗑️
                    </app-button>
                  </div>
                </div>
              </div>
              
              <div class="image-info">
                <p class="image-name">{{ image.fileName }}</p>
                <p class="image-size">{{ formatFileSize(image.fileSize) }}</p>
                @if (image.altText) {
                  <p class="image-alt">{{ image.altText }}</p>
                }
              </div>
            </div>
          }
        </div>

        @if (allowReorder && images().length > 1) {
          <div class="reorder-section">
            <p class="reorder-hint">💡 Arrastra las imágenes para reordenarlas</p>
          </div>
        }
      }
    </div>
  `,
  styleUrls: ['./image-gallery.component.scss']
})
export class ImageGalleryComponent {
  @Input() images = signal<IProductImage.ProductImage[]>([]);
  @Input() allowReorder = true;
  @Input() maxImages = 10;

  @Output() addImages = new EventEmitter<void>();
  @Output() setPrimary = new EventEmitter<string>();
  @Output() editImage = new EventEmitter<IProductImage.ProductImage>();
  @Output() deleteImage = new EventEmitter<string>();
  @Output() reorderImages = new EventEmitter<IProductImage.ProductImage[]>();

  primaryImage = computed(() => 
    this.images().find(img => img.isPrimary)
  );

  onAddImages(): void {
    this.addImages.emit();
  }

  onSetPrimary(imageId: string): void {
    this.setPrimary.emit(imageId);
  }

  onEditImage(image: IProductImage.ProductImage): void {
    this.editImage.emit(image);
  }

  onDeleteImage(imageId: string): void {
    this.deleteImage.emit(imageId);
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'assets/images/placeholder-image.png';
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}
