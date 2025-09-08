import { Component, OnInit, OnDestroy, signal, inject, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, DecimalPipe, isPlatformBrowser } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { InputComponent } from '../../../shared/components/input/input.component';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import {
  ImageUploadComponent,
  ImageFile,
} from '../../../shared/components/image-upload/image-upload.component';
import { NavbarComponent } from '../shared/navbar/navbar.component';
import { ConfirmationModalComponent } from '../../../shared/components/confirmation-modal/confirmation-modal.component';
import { IProduct } from '../../../core/products/domain/interfaces';
import { ICategory } from '../../../core/categories/domain/interfaces';
import { ProductsUseCase } from 'src/app/core/products/domain/use-case';
import { CategoriesUseCase } from 'src/app/core/categories/domain/use-case';
import { ToastService } from 'src/app/shared/services/toast.service';
import { IProductImage } from 'src/app/core/products/images/domain/interfaces';
import { IGeneric } from 'src/app/core/architecture/interface/generic.interface';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonComponent,
    InputComponent,
    ModalComponent,
    ConfirmationModalComponent,
    ImageUploadComponent,
    NavbarComponent,
    DecimalPipe,
  ],
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.scss'],
})
export class ProductsComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private productsUseCase = inject(ProductsUseCase);
  private categoriesUseCase = inject(CategoriesUseCase);
  private toastService = inject(ToastService);
  private destroy$ = new Subject<void>();

  products = signal<IProduct.Product[]>([]);
  categories = signal<ICategory.Category[]>([]);
  searchTerm = signal<string>('');
  isLoading = signal<boolean>(false);
  showCreateModal = signal<boolean>(false);
  showEditModal = signal<boolean>(false);
  showDeleteModal = signal<boolean>(false);
  editingProduct = signal<IProduct.Product | null>(null);
  deletingProduct = signal<IProduct.Product | null>(null);
  selectedImages = signal<ImageFile[]>([]);
  productImages = signal<IProductImage.ProductImage[]>([]);

  // Pagination
  currentPage = signal<number>(1);
  totalPages = signal<number>(1);
  pages = signal<number[]>([]);
  pageSize = signal<number>(10);
  totalCount = signal<number>(0);

  createForm: FormGroup;
  editForm: FormGroup;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.createForm = this.fb.group({
      sku: ['', [Validators.required, Validators.minLength(3)]],
      name: ['', [Validators.required, Validators.minLength(2)]],
      description: ['', [Validators.required]],
      price: [0, [Validators.required, Validators.min(0.01)]],
      currency: ['USD', [Validators.required]],
      categoryId: [null, [Validators.required]],
      image: ['', [Validators.required]],
    });

    this.editForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      description: ['', [Validators.required]],
      price: [0, [Validators.required, Validators.min(0.01)]],
      currency: ['USD', [Validators.required]],
      categoryId: [null, [Validators.required]],
      isActive: [true],
    });
  }

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
  }

  loadProducts(): void {
    this.isLoading.set(true);

    const queryParams: IGeneric.QueryParams = {
      Page: this.currentPage(),
      PageSize: this.pageSize(),
      SearchTerm: this.searchTerm(),
    };

    this.productsUseCase.getAll(queryParams).subscribe({
      next: (response) => {
        if (response.isSuccess && response.data) {
          this.products.set(response.data.items);
          this.totalCount.set(response.data.totalCount);
          this.totalPages.set(response.data.totalPages);
          this.updatePagination();
        } else {
          this.toastService.apiError('carga de productos', response.message || 'Error desconocido');
        }
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading products:', error);
        this.toastService.apiError('carga de productos', error?.message || 'No se pudo conectar con el servidor');
        this.isLoading.set(false);
      },
    });
  }

  loadCategories(): void {
    const queryParams: IGeneric.QueryParams = {
      Page: 1,
      PageSize: 100,
    };

    this.categoriesUseCase.getAll(queryParams).subscribe({
      next: (response) => {
        if (response.isSuccess && response.data) {
          this.categories.set(response.data.items.filter((c) => c.isActive));
        } else {
          this.toastService.apiError('carga de categorías', response.message || 'Error desconocido');
        }
      },
      error: (error) => {
        console.error('Error loading categories:', error);
        this.toastService.apiError('carga de categorías', error?.message || 'No se pudo conectar con el servidor');
      },
    });
  }

  onSearch(event: Event): void {
    const target = event.target as HTMLInputElement;
    const searchTerm = target.value;
    this.searchTerm.set(searchTerm);
    this.currentPage.set(1);

    // Debounce search
    setTimeout(() => {
      if (this.searchTerm() === searchTerm) {
        this.loadProducts();
      }
    }, 500);
  }

  addProduct(): void {
    this.showCreateModal.set(true);
  }

  onCreateProduct(): void {
    if (this.createForm.valid && this.selectedImages().length > 0) {
      this.isLoading.set(true);
      // Get the selected image
      const selectedImage = this.selectedImages()[0];

      const productData: IProduct.CreateRequest = {
        sku: this.createForm.value.sku,
        name: this.createForm.value.name,
        description: this.createForm.value.description,
        price: Number(this.createForm.value.price), // Conversión explícita
        currency: this.createForm.value.currency,
        categoryId: Number(this.createForm.value.categoryId), // Conversión explícita
        image: selectedImage.file, // Acceso seguro al archivo
      };

      this.productsUseCase.create(productData).subscribe({
        next: (response) => {
          if (response.isSuccess) {
            this.showCreateModal.set(false);
            this.resetCreateForm();
            this.loadProducts();
            this.toastService.apiSuccess('Creación de producto', 'producto');
          } else {
            this.toastService.apiError('creación de producto', response.message || 'Error desconocido');
          }
          this.isLoading.set(false);
        },
        error: (error) => {
          console.error('Error creating product:', error);
          this.toastService.apiError( 'creación de producto', error?.message || 'No se pudo conectar con el servidor');
          this.isLoading.set(false);
        },
      });
    } else {
      // Show validation error if no image is selected
      if (this.selectedImages().length === 0) {
        console.error('No image selected');
      }
      if (!this.createForm.valid) {
        console.error('Form is invalid');
      }
    }
  }

  cancelCreate(): void {
    this.isLoading.set(false);
    this.showCreateModal.set(false);
    this.createForm.reset();
    this.selectedImages.set([]);
  }

  editProduct(product: IProduct.Product): void {
    this.editingProduct.set(product);
    this.editForm.patchValue({
      name: product.name,
      description: product.description,
      price: product.price,
      currency: product.currency,
      categoryId: this.getCategoryIdByName(product.categoryName),
      isActive: product.isActive ?? true,
    });
    this.showEditModal.set(true);
  }

  onUpdateProduct(): void {
    const product = this.editingProduct();
    if (this.editForm.valid && product) {
      this.isLoading.set(true);
      const updateData: IProduct.UpdateRequest = {
        id: product.id.toString(),
        name: this.editForm.value.name,
        description: this.editForm.value.description,
        price: this.editForm.value.price,
        currency: this.editForm.value.currency,
        categoryId: this.editForm.value.categoryId,
        isActive: this.editForm.value.isActive,
      };

      this.productsUseCase.update(product.id, updateData).subscribe({
        next: (response) => {
          if (response.isSuccess) {
            this.showEditModal.set(false);
            this.resetEditForm();
            this.loadProducts();
            this.toastService.apiSuccess('Actualización de producto', 'producto');
          } else {
            this.toastService.apiError('actualización de producto', response.message || 'Error desconocido');
          }
          this.isLoading.set(false);
        },
        error: (error) => {
          console.error('Error updating product:', error);
          this.toastService.apiError('actualización de producto', error?.message || 'No se pudo conectar con el servidor');
          this.isLoading.set(false);
        },
      });
    }
  }

  resetCreateForm(): void {
    this.createForm.reset();
    this.selectedImages.set([]);
    // Set default values
    this.createForm.patchValue({
      currency: 'USD',
      categoryId: this.categories().length > 0 ? this.categories()[0].id : null,
      isActive: true
    });
  }

  resetEditForm(): void {
    this.editForm.reset();
    this.selectedImages.set([]);
    this.editingProduct.set(null);
    // Set default values
    this.editForm.patchValue({
      currency: 'USD',
      categoryId: this.categories().length > 0 ? this.categories()[0].id : null,
      isActive: true
    });
  }

  cancelEdit(): void {
    this.isLoading.set(false);
    this.showEditModal.set(false);
    this.resetEditForm();
  }

  deleteProduct(product: IProduct.Product): void {
    this.deletingProduct.set(product);
    this.showDeleteModal.set(true);
  }

  confirmDelete(): void {
    const product = this.deletingProduct();
    if (product) {
      this.isLoading.set(true);
      this.productsUseCase.delete(product.id).subscribe({
        next: (response) => {
          if (response.isSuccess) {
            this.showDeleteModal.set(false);
            this.deletingProduct.set(null);
            this.loadProducts();
            this.toastService.apiSuccess('Eliminación de producto', 'producto');
          } else {
            this.toastService.apiError('eliminación de producto', response.message || 'Error desconocido');
          }
          this.isLoading.set(false);
        },
        error: (error) => {
          console.error('Error deleting product:', error);
          this.toastService.apiError('eliminación de producto', error?.message || 'No se pudo conectar con el servidor');
          this.isLoading.set(false);
        },
      });
    }
  }

  cancelDelete(): void {
    this.showDeleteModal.set(false);
    this.deletingProduct.set(null);
    this.isLoading.set(false);
  }

  onImageSelected(event: Event): void {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];

    if (file) {
      // Convert to ImageFile format for consistency
      const imageFile: ImageFile = {
        file: file,
        preview: URL.createObjectURL(file),
        id: `temp-${Date.now()}`,
        isPrimary: false,
      };
      this.selectedImages.set([imageFile]);
    }
  }

  onImagesSelected(images: ImageFile[]): void {
    console.log(images);
    this.selectedImages.set(images);

    // Update form control with the image data
    if (images.length > 0) {
      const imageFile = images[0]; // Only take the first image since maxFiles=1
      this.createForm.patchValue({
        image: imageFile.preview, // or imageFile.file depending on what the backend expects
      });
    } else {
      this.createForm.patchValue({
        image: '',
      });
    }
  }

  onUploadImages(images: ImageFile[]): void {
    // This would typically upload images to a server
    // For now, we'll simulate the upload process
    console.log('Uploading images:', images);

    // Convert to product images format for display
    const productImages: IProductImage.ProductImage[] = images.map(
      (img, index) => ({
        id: Date.now() + index,
        productId: 0,
        url: img.preview,
        fileName: img.file.name,
        fileSize: img.file.size,
        mimeType: img.file.type,
        isPrimary: img.isPrimary || false,
        order: index,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );

    this.productImages.set(productImages);
  }

  // Pagination methods
  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.loadProducts();
  }

  onPageSizeChange(size: number): void {
    this.pageSize.set(size);
    this.currentPage.set(1);
    this.loadProducts();
  }

  private updatePagination(): void {
    const total = this.totalPages();
    const current = this.currentPage();
    const pagesArray: number[] = [];

    const start = Math.max(1, current - 2);
    const end = Math.min(total, current + 2);

    for (let i = start; i <= end; i++) {
      pagesArray.push(i);
    }

    this.pages.set(pagesArray);
  }

  getActiveProducts(): number {
    return this.products().filter((p) => p.isActive).length;
  }

  getCategoryName(categoryId: number): string {
    const category = this.categories().find(c => c.id === categoryId);
    return category ? category.name : 'Sin categoría';
  }

  getCategoryIdByName(categoryName: string): number {
    const category = this.categories().find(c => c.name === categoryName);
    return category ? category.id : 1; // Default to first category if not found
  }

  toggleProductStatus(product: IProduct.Product): void {
    const categoryId = this.getCategoryIdByName(product.categoryName);
    const updatedProduct: IProduct.UpdateRequest = {
      id: product.id.toString(),
      name: product.name,
      description: product.description,
      price: product.price,
      currency: product.currency,
      categoryId: categoryId,
      isActive: !product.isActive
    };

    this.productsUseCase.update(product.id, updatedProduct).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          this.loadProducts();
          this.toastService.apiSuccess('Actualización de producto', 'producto');
        } else {
          this.toastService.apiError('actualización de producto', response.message || 'Error desconocido');
        }
      },
      error: (error) => {
        console.error('Error updating product status:', error);
        this.toastService.apiError('actualización de producto', 'No se pudo conectar con el servidor');
      }
    });
  }

  getDeleteMessage(): string {
    const product = this.deletingProduct();
    return product
      ? `¿Estás seguro de que deseas eliminar el producto "${product.name}"? Esta acción no se puede deshacer.`
      : '';
  }

  getProductImage(product: IProduct.Product): string {
    // Return default image since API doesn't provide product images
    return '/assets/images/no-image.png';
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = '/assets/images/no-image.png';
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
