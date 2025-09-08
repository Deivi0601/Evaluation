import { Component, computed, signal, ElementRef, ViewChild, AfterViewInit, OnDestroy, Inject, PLATFORM_ID, OnInit } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { InputComponent } from '../../../shared/components/input/input.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { IProduct } from '../../../core/products/domain/interfaces';
import { ICategory } from '../../../core/categories/domain/interfaces';
import { ProductsUseCase } from 'src/app/core/products/domain/use-case';
import { CategoriesUseCase } from 'src/app/core/categories/domain/use-case';
import { ToastService } from 'src/app/shared/services/toast.service';

// Using IProduct.Product interface from the domain

export interface Category {
  id: number;
  name: string;
  isActive?: boolean;
}

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, InputComponent, ButtonComponent, FormsModule],
  templateUrl: './catalog.component.html',
  styleUrl: './catalog.component.scss',
})
export class CatalogComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('productsSection') productsSection!: ElementRef;
  
  private destroy$ = new Subject<void>();
  
  constructor(
    private router: Router,
    private productsUseCase: ProductsUseCase,
    private categoriesUseCase: CategoriesUseCase,
    private toastService: ToastService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  // Infinite scroll properties
  private itemsPerPage = 8;
  private currentPage = signal(1);
  private scrollListener?: () => void;

  // Signals for reactive state
  products = signal<IProduct.Product[]>([]);
  categories = signal<Category[]>([]);
  isLoading = signal(true);
  error = signal<string | null>(null);

  // Filter and search functionality
  searchTerm = signal<string>('');
  selectedCategory = signal<string>('');

  // Get categories for filter (including 'Todos')
  filterCategories = computed(() => {
    const cats = this.categories().map(c => c.name);
    return ['Todos', ...cats];
  });

  // Filtered products based on search term only
  filteredProducts = computed(() => {
    let filtered = this.products();

    // Filter by search term
    if (this.searchTerm()) {
      const term = this.searchTerm().toLowerCase();
      filtered = filtered.filter(product => 
        product.name.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term)
      );
    }

    return filtered;
  });

  // Products to display with infinite scroll
  displayedProducts = computed(() => {
    const filtered = this.filteredProducts();
    const endIndex = this.currentPage() * this.itemsPerPage;
    return filtered.slice(0, endIndex);
  });

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
  }

  ngAfterViewInit(): void {
    this.setupInfiniteScroll();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    
    if (this.scrollListener && isPlatformBrowser(this.platformId)) {
      window.removeEventListener('scroll', this.scrollListener);
    }
  }

  private setupInfiniteScroll(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.scrollListener = () => {
      if (!isPlatformBrowser(this.platformId)) {
        return;
      }
      
      const scrollPosition = window.innerHeight + window.scrollY;
      const documentHeight = document.documentElement.offsetHeight;
      
      // Load more when 200px from bottom
      if (scrollPosition >= documentHeight - 200) {
        this.loadMoreProducts();
      }
    };
    
    window.addEventListener('scroll', this.scrollListener);
  }

  private loadMoreProducts(): void {
    const totalFiltered = this.filteredProducts().length;
    const currentDisplayed = this.displayedProducts().length;
    
    if (currentDisplayed < totalFiltered) {
      this.currentPage.set(this.currentPage() + 1);
    }
  }

  onSearch(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchTerm.set(target.value);
    this.currentPage.set(1); // Reset pagination on search
  }

  onCategoryChange(category: string): void {
    this.selectedCategory.set(category);
    this.currentPage.set(1); // Reset pagination on category change
  }

  viewProductDetail(product: IProduct.Product): void {
    // Navigate to product detail page
    this.router.navigate(['/catalog/product', product.id]);
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(price);
  }

  getStockStatus(stock: number): { text: string; class: string } {
    if (stock === 0) {
      return { text: 'Agotado', class: 'out-of-stock' };
    } else if (stock < 10) {
      return { text: `Últimas ${stock} unidades`, class: 'low-stock' };
    } else {
      return { text: `${stock} disponibles`, class: 'in-stock' };
    }
  }

  loadProducts(): void {
    this.isLoading.set(true);
    this.error.set(null);
    
    const params = {
      page: 1,
      limit: 50
    };

    this.productsUseCase.getAll(params).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response: any) => {
        if (response.isSuccess && response.data && response.data.items) {
          this.products.set(response.data.items);
          this.toastService.apiSuccess('Carga de productos', 'productos');
        } else {
          this.error.set('Error al cargar los productos');
          this.toastService.apiError('carga de productos', response.message || 'Error desconocido');
        }
        this.isLoading.set(false);
      },
      error: (error: any) => {
        console.error('Error loading products:', error);
        this.error.set('Error al conectar con el servidor');
        this.toastService.apiError('carga de productos', 'No se pudo conectar con el servidor');
        this.isLoading.set(false);
        this.loadMockProducts();
      }
    });
  }

  private loadCategories(): void {
    this.categoriesUseCase.getActive().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response: any) => {
        if (response.isSuccess && response.data) {
          const mappedCategories: Category[] = response.data.map((apiCategory: ICategory.Category) => ({
            id: apiCategory.id,
            name: apiCategory.name,
            isActive: apiCategory.isActive
          }));
          this.categories.set(mappedCategories);
          this.toastService.apiSuccess('Carga de categorías', 'categorías');
        } else {
          this.toastService.apiError('carga de categorías', response.message || 'Error desconocido');
        }
      },
      error: (error: any) => {
        console.error('Error loading categories:', error);
        this.toastService.apiError('carga de categorías', 'No se pudo conectar con el servidor');
        this.loadMockCategories();
      }
    });
  }

  private loadMockProducts(): void {
    // Fallback mock data
    const mockProducts: IProduct.Product[] = [
      {
        id: 1,
        sku: 'SMART-001',
        name: 'Smartphone Galaxy Pro',
        description: 'Smartphone de última generación con cámara de 108MP y pantalla AMOLED de 6.7"',
        price: 899.99,
        currency: 'USD',
        categoryName: 'Electrónicos',
        isActive: true
      },
      {
        id: 2,
        sku: 'LAPTOP-001',
        name: 'Laptop UltraBook',
        description: 'Laptop ultradelgada con procesador Intel i7 y 16GB RAM',
        price: 1299.99,
        currency: 'USD',
        categoryName: 'Computadoras',
        isActive: true
      },
      {
        id: 3,
        sku: 'AUDIO-001',
        name: 'Auriculares Bluetooth Pro',
        description: 'Auriculares inalámbricos con cancelación de ruido activa',
        price: 299.99,
        currency: 'USD',
        categoryName: 'Audio',
        isActive: true
      }
    ];
    this.products.set(mockProducts);
  }

  private loadMockCategories(): void {
    const mockCategories: Category[] = [
      { id: 1, name: 'Electrónicos', isActive: true },
      { id: 2, name: 'Computadoras', isActive: true },
      { id: 3, name: 'Audio', isActive: true }
    ];
    this.categories.set(mockCategories);
  }

  getProductImage(product: IProduct.Product): string {
    // Return default image since API doesn't provide product images
    return '/assets/images/no-image.png';
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = '/assets/images/no-image.png';
  }


  goToLogin(): void {
    this.router.navigate(['/login']);
  }
}
