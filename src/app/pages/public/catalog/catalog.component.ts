import { Component, computed, signal, ElementRef, ViewChild, AfterViewInit, OnDestroy, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { InputComponent } from '../../../shared/components/input/input.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  image: string;
  category: string;
}

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, InputComponent, ButtonComponent],
  templateUrl: './catalog.component.html',
  styleUrl: './catalog.component.scss',
})
export class CatalogComponent implements AfterViewInit, OnDestroy {
  @ViewChild('productsSection') productsSection!: ElementRef;
  
  constructor(
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  // Infinite scroll properties
  private itemsPerPage = 8;
  private currentPage = signal(1);
  private scrollListener?: () => void;

  // Sample products data
  products = signal<Product[]>([
    {
      id: 1,
      name: 'Smartphone Galaxy Pro',
      description: 'Smartphone de última generación con cámara de 108MP y pantalla AMOLED de 6.7"',
      price: 899.99,
      stock: 15,
      image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=400&fit=crop',
      category: 'Electrónicos'
    },
    {
      id: 2,
      name: 'Laptop Gaming Elite',
      description: 'Laptop para gaming con procesador Intel i7, 16GB RAM y tarjeta gráfica RTX 4060',
      price: 1299.99,
      stock: 8,
      image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=400&fit=crop',
      category: 'Computadoras'
    },
    {
      id: 3,
      name: 'Auriculares Bluetooth Pro',
      description: 'Auriculares inalámbricos con cancelación de ruido activa y 30h de batería',
      price: 249.99,
      stock: 23,
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
      category: 'Audio'
    },
    {
      id: 4,
      name: 'Smartwatch Fitness',
      description: 'Reloj inteligente con monitor de salud, GPS y resistencia al agua IP68',
      price: 199.99,
      stock: 31,
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
      category: 'Wearables'
    },
    {
      id: 5,
      name: 'Tablet Pro 12"',
      description: 'Tablet profesional con pantalla de 12.9", procesador M2 y soporte para Apple Pencil',
      price: 799.99,
      stock: 12,
      image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=400&fit=crop',
      category: 'Tablets'
    },
    {
      id: 6,
      name: 'Cámara DSLR 4K',
      description: 'Cámara profesional con grabación 4K, lente 18-55mm y pantalla táctil',
      price: 649.99,
      stock: 7,
      image: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=400&h=400&fit=crop',
      category: 'Fotografía'
    },
    {
      id: 7,
      name: 'Consola Gaming Next-Gen',
      description: 'Consola de videojuegos de nueva generación con 1TB SSD y soporte 4K HDR',
      price: 499.99,
      stock: 5,
      image: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=400&h=400&fit=crop',
      category: 'Gaming'
    },
    {
      id: 8,
      name: 'Monitor 4K Ultrawide',
      description: 'Monitor curvo de 34" con resolución 4K, 144Hz y tecnología HDR10',
      price: 599.99,
      stock: 9,
      image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&h=400&fit=crop',
      category: 'Monitores'
    }
  ]);

  // Filter and search functionality
  searchTerm = signal<string>('');
  selectedCategory = signal<string>('');

  // Get unique categories
  categories = signal<string[]>([
    'Todos',
    ...Array.from(new Set(this.products().map(p => p.category)))
  ]);

  // Filtered products based on search and category
  filteredProducts = computed(() => {
    let filtered = this.products();

    // Filter by search term
    if (this.searchTerm()) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(this.searchTerm().toLowerCase()) ||
        product.description.toLowerCase().includes(this.searchTerm().toLowerCase())
      );
    }

    // Filter by category
    if (this.selectedCategory() && this.selectedCategory() !== 'Todos') {
      filtered = filtered.filter(product => product.category === this.selectedCategory());
    }

    return filtered;
  });

  // Products to display with infinite scroll
  displayedProducts = computed(() => {
    const filtered = this.filteredProducts();
    const endIndex = this.currentPage() * this.itemsPerPage;
    return filtered.slice(0, endIndex);
  });

  ngAfterViewInit(): void {
    this.setupInfiniteScroll();
  }

  ngOnDestroy(): void {
    if (this.scrollListener && isPlatformBrowser(this.platformId)) {
      window.removeEventListener('scroll', this.scrollListener);
    }
  }

  private setupInfiniteScroll(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.scrollListener = () => {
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

  viewProductDetail(product: Product): void {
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

  goToLogin(): void {
    this.router.navigate(['/login']);
  }
}
