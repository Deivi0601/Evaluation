import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonComponent } from '../button/button.component';

export interface ImageFile {
  file: File;
  preview: string;
  id: string;
  isPrimary?: boolean;
}

@Component({
  selector: 'app-image-upload',
  standalone: true,
  imports: [CommonModule, ButtonComponent],
  template: `
    <div class="image-upload">
      <div class="upload-area" 
           [class.dragover]="isDragOver()"
           (dragover)="onDragOver($event)"
           (dragleave)="onDragLeave($event)"
           (drop)="onDrop($event)"
           (click)="fileInput.click()">
        
        <input 
          #fileInput
          type="file"
          multiple
          accept="image/*"
          (change)="onFileSelected($event)"
          class="file-input"
        >
        
        <div class="upload-content">
          <div class="upload-icon">📷</div>
          <h4>Arrastra imágenes aquí o haz clic para seleccionar</h4>
          <p>Formatos soportados: JPG, PNG, GIF, WebP</p>
          <p>Máximo {{ maxFiles }} imágenes, {{ formatFileSize(maxFileSize) }} por imagen</p>
        </div>
      </div>

      @if (selectedImages().length > 0) {
        <div class="selected-images">
          <div class="images-header">
            <h4>Imágenes seleccionadas ({{ selectedImages().length }})</h4>
            <app-button 
              variant="outline" 
              size="sm"
              (click)="clearAll()"
            >
              Limpiar todo
            </app-button>
          </div>

          <div class="images-preview">
            @for (imageFile of selectedImages(); track imageFile.id) {
              <div class="image-preview-item">
                <div class="preview-container">
                  <img [src]="imageFile.preview" [alt]="imageFile.file.name" class="preview-image">
                  
                  @if (imageFile.isPrimary) {
                    <div class="primary-badge">Principal</div>
                  }
                  
                  <div class="image-actions">
                    @if (!imageFile.isPrimary && allowPrimarySelection) {
                      <app-button
                        variant="primary"
                        size="xs"
                        (click)="setPrimary(imageFile.id)"
                        title="Establecer como principal"
                      >
                        ⭐
                      </app-button>
                    }
                    
                    <app-button
                      variant="danger"
                      size="xs"
                      (click)="removeImage(imageFile.id)"
                      title="Eliminar imagen"
                    >
                      ✕
                    </app-button>
                  </div>
                </div>
                
                <div class="image-details">
                  <p class="image-name">{{ imageFile.file.name }}</p>
                  <p class="image-size">{{ formatFileSize(imageFile.file.size) }}</p>
                </div>
              </div>
            }
          </div>


        </div>
      }
    </div>
  `,
  styleUrls: ['./image-upload.component.scss']
})
export class ImageUploadComponent {

//   <div class="upload-actions">
//   <app-button 
//     variant="outline"
//     (click)="fileInput.click()"
//   >
//     Agregar más imágenes
//   </app-button>
  
//   <app-button 
//     variant="primary"
//     [disabled]="selectedImages().length === 0"
//     (click)="uploadImages()"
//   >
//     Subir {{ selectedImages().length }} imagen{{ selectedImages().length !== 1 ? 's' : '' }}
//   </app-button>
// </div>
  @Input() maxFiles = 10;
  @Input() maxFileSize = 5 * 1024 * 1024; // 5MB
  @Input() allowPrimarySelection = true;
  @Input() existingImagesCount = 0;

  @Output() imagesSelected = new EventEmitter<ImageFile[]>();
  @Output() uploadRequested = new EventEmitter<ImageFile[]>();

  selectedImages = signal<ImageFile[]>([]);
  isDragOver = signal(false);

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(false);
    
    const files = Array.from(event.dataTransfer?.files || []);
    this.handleFiles(files);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files || []);
    this.handleFiles(files);
    
    // Reset input value to allow selecting the same file again
    input.value = '';
  }

  private handleFiles(files: File[]): void {
    const validFiles = files.filter(file => this.validateFile(file));
    const remainingSlots = this.maxFiles - this.selectedImages().length - this.existingImagesCount;
    const filesToProcess = validFiles.slice(0, remainingSlots);

    filesToProcess.forEach((file, index) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageFile: ImageFile = {
          file,
          preview: e.target?.result as string,
          id: this.generateId(),
          isPrimary: this.selectedImages().length === 0 && index === 0 && this.allowPrimarySelection
        };

        this.selectedImages.update(images => [...images, imageFile]);
        this.imagesSelected.emit(this.selectedImages());
      };
      reader.readAsDataURL(file);
    });

    if (filesToProcess.length < validFiles.length) {
      alert(`Solo se pueden subir ${remainingSlots} imágenes más.`);
    }
  }

  private validateFile(file: File): boolean {
    // Check file type
    if (!file.type.startsWith('image/')) {
      alert(`El archivo "${file.name}" no es una imagen válida.`);
      return false;
    }

    // Check file size
    if (file.size > this.maxFileSize) {
      alert(`El archivo "${file.name}" es demasiado grande. Máximo ${this.formatFileSize(this.maxFileSize)}.`);
      return false;
    }

    return true;
  }

  setPrimary(imageId: string): void {
    this.selectedImages.update(images => 
      images.map(img => ({
        ...img,
        isPrimary: img.id === imageId
      }))
    );
    this.imagesSelected.emit(this.selectedImages());
  }

  removeImage(imageId: string): void {
    const currentImages = this.selectedImages();
    const imageToRemove = currentImages.find(img => img.id === imageId);
    const updatedImages = currentImages.filter(img => img.id !== imageId);
    
    // If we removed the primary image, set the first remaining image as primary
    if (imageToRemove?.isPrimary && updatedImages.length > 0 && this.allowPrimarySelection) {
      updatedImages[0].isPrimary = true;
    }
    
    this.selectedImages.set(updatedImages);
    this.imagesSelected.emit(this.selectedImages());
  }

  clearAll(): void {
    this.selectedImages.set([]);
    this.imagesSelected.emit([]);
  }

  uploadImages(): void {
    this.uploadRequested.emit(this.selectedImages());
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}
