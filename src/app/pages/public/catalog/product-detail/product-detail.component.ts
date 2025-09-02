import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonComponent } from 'src/app/shared/components/button/button.component';

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  image: string;
  category: string;
  specifications?: { [key: string]: string };
  gallery?: string[];
}

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, ButtonComponent],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.scss',
})
export class ProductDetailComponent implements OnInit {
  product = signal<Product | null>(null);
  selectedImage = signal<string>('');
  isLoading = signal(true);

  // Sample products data (same as catalog)
  private products: Product[] = [
    {
      id: 1,
      name: 'Smartphone Galaxy Pro',
      description: 'Smartphone de última generación con cámara de 108MP y pantalla AMOLED de 6.7"',
      price: 899.99,
      stock: 15,
      image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=400&fit=crop',
      category: 'Electrónicos',
      specifications: {
        'Pantalla': '6.7" AMOLED',
        'Cámara': '108MP + 12MP + 12MP',
        'Procesador': 'Snapdragon 8 Gen 2',
        'RAM': '8GB',
        'Almacenamiento': '256GB',
        'Batería': '5000mAh'
      },
      gallery: [
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&h=600&fit=crop',
        'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&h=600&fit=crop',
        'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=600&h=600&fit=crop'
      ]
    },
    {
      id: 2,
      name: 'Laptop Gaming Elite',
      description: 'Laptop para gaming con procesador Intel i7, 16GB RAM y tarjeta gráfica RTX 4060',
      price: 1299.99,
      stock: 8,
      image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=400&fit=crop',
      category: 'Computadoras',
      specifications: {
        'Procesador': 'Intel Core i7-13700H',
        'Tarjeta Gráfica': 'NVIDIA RTX 4060',
        'RAM': '16GB DDR5',
        'Almacenamiento': '1TB SSD NVMe',
        'Pantalla': '15.6" FHD 144Hz',
        'Sistema': 'Windows 11 Pro'
      },
      gallery: [
        'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&h=600&fit=crop',
        'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=600&h=600&fit=crop',
        'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=600&h=600&fit=crop'
      ]
    }
    // Add more products as needed...
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const productId = parseInt(params['id']);
      this.loadProduct(productId);
    });
  }

  private loadProduct(id: number): void {
    this.isLoading.set(true);
    
    // Simulate API call delay
    setTimeout(() => {
      const foundProduct = this.products.find(p => p.id === id);
      if (foundProduct) {
        this.product.set(foundProduct);
        this.selectedImage.set(foundProduct.image);
      }
      this.isLoading.set(false);
    }, 500);
  }

  selectImage(imageUrl: string): void {
    this.selectedImage.set(imageUrl);
  }

  goBack(): void {
    this.router.navigate(['/catalog']);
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
}
