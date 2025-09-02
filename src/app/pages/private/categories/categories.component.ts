import { Component, signal, OnInit, inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { DatePipe } from '@angular/common';
import { ButtonComponent } from 'src/app/shared/components/button/button.component';
import { InputComponent } from 'src/app/shared/components/input/input.component';
import { ModalComponent } from 'src/app/shared/components/modal/modal.component';
import { ConfirmationModalComponent } from 'src/app/shared/components/confirmation-modal/confirmation-modal.component';
import { NavbarComponent } from '../shared/navbar/navbar.component';
import { CategoriesUseCase } from 'src/app/core/categories/domain/use-case';
import { ICategory } from 'src/app/core/categories/domain/interfaces';
import { IGeneric } from 'src/app/core/architecture/interface/generic.interface';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    DatePipe,
    ButtonComponent,
    InputComponent,
    ModalComponent,
    ConfirmationModalComponent,
    NavbarComponent,
  ],
  templateUrl: './categories.component.html',
  styleUrls: ['./categories.component.scss'],
})
export class CategoriesComponent implements OnInit {
  private readonly categoriesUseCase = inject(CategoriesUseCase);
  private readonly fb = inject(FormBuilder);

  categories = signal<ICategory.Category[]>([]);
  searchTerm = signal<string>('');
  isLoading = signal<boolean>(false);
  showCreateModal = signal<boolean>(false);
  showEditModal = signal<boolean>(false);
  showDeleteModal = signal<boolean>(false);
  editingCategory = signal<ICategory.Category | null>(null);
  deletingCategory = signal<ICategory.Category | null>(null);

  // Pagination
  currentPage = signal<number>(1);
  pageSize = signal<number>(10);
  totalCount = signal<number>(0);
  totalPages = signal<number>(0);

  // Forms
  createForm: FormGroup;
  editForm: FormGroup;

  constructor() {
    this.createForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      categoryId: [null],
    });

    this.editForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      isActive: [true],
    });
  }

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.isLoading.set(true);

    const queryParams: IGeneric.QueryParams = {
      Page: this.currentPage(),
      PageSize: this.pageSize(),
      SearchTerm: this.searchTerm(),
    };

    this.categoriesUseCase.getAll(queryParams).subscribe({
      next: (response) => {
        if (response.isSuccess && response.data) {
          this.categories.set(response.data.items);
          this.totalCount.set(response.data.totalCount);
          this.totalPages.set(response.data.totalPages);
        }
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading categories:', error);
        this.isLoading.set(false);
      },
    });
  }

  onSearch(event: Event): void {
    const target = event.target as HTMLInputElement;
    const searchTerm = target.value;
    this.searchTerm.set(searchTerm);
    this.currentPage.set(1); // Reset to first page when searching

    // Debounce search
    setTimeout(() => {
      if (this.searchTerm() === searchTerm) {
        this.loadCategories();
      }
    }, 500);
  }

  addCategory(): void {
    this.showCreateModal.set(true);
  }

  onCreateCategory(): void {
    if (this.createForm.valid) {
      this.isLoading.set(true);
      const categoryData: ICategory.CreateRequest = {
        name: this.createForm.value.name,
      };
      this.categoriesUseCase.create(categoryData).subscribe({
        next: (response) => {
          if (response.isSuccess) {
            this.showCreateModal.set(false);
            this.createForm.reset();
            this.loadCategories();
          }
          this.isLoading.set(false);
        },
        error: (error) => {
          console.error('Error creating category:', error);
          this.isLoading.set(false);
        },
      });
    }
  }

  cancelCreate(): void {
    this.isLoading.set(false);
    this.showCreateModal.set(false);
    this.createForm.reset();
  }

  editCategory(category: ICategory.Category): void {
    this.editingCategory.set(category);
    this.editForm.patchValue({
      name: category.name,
      isActive: category.isActive ?? true,
    });
    this.showEditModal.set(true);
  }

  onUpdateCategory(): void {
    const category = this.editingCategory();
    if (this.editForm.valid && category) {
      this.isLoading.set(true);
      const updateData: ICategory.UpdateRequest = {
        id: category.id,
        ...this.editForm.value,
      };

      this.categoriesUseCase.update(category.id, updateData).subscribe({
        next: (response) => {
          if (response.isSuccess) {
            this.showEditModal.set(false);
            this.editForm.reset();
            this.editingCategory.set(null);
            this.loadCategories();
          }
          this.isLoading.set(false);
        },
        error: (error) => {
          console.error('Error updating category:', error);
          this.isLoading.set(false);
        },
      });
    }
  }

  cancelEdit(): void {
    this.isLoading.set(false);
    this.showEditModal.set(false);
    this.editForm.reset();
    this.editingCategory.set(null);
  }

  toggleCategoryStatus(category: ICategory.Category): void {
    const updateData: ICategory.UpdateRequest = {
      id: category.id,
      name: category.name,
      isActive: !category.isActive,
    };

    this.categoriesUseCase.update(category.id, updateData).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          this.loadCategories();
        }
      },
      error: (error) => {
        console.error('Error toggling category status:', error);
      },
    });
  }

  deleteCategory(category: ICategory.Category): void {
    this.deletingCategory.set(category);
    this.showDeleteModal.set(true);
  }

  confirmDelete(): void {
    const category = this.deletingCategory();
    if (category) {
      this.isLoading.set(true);
      this.categoriesUseCase.delete(category.id).subscribe({
        next: (response) => {
          if (response.isSuccess) {
            this.showDeleteModal.set(false);
            this.deletingCategory.set(null);
            this.loadCategories();
          }
          this.isLoading.set(false);
        },
        error: (error) => {
          console.error('Error deleting category:', error);
          this.isLoading.set(false);
        },
      });
    }
  }

  cancelDelete(): void {
    this.showDeleteModal.set(false);
    this.deletingCategory.set(null);
    this.isLoading.set(false);
  }

  getActiveCategories(): number {
    return this.categories().filter((c) => c.isActive).length;
  }

  // Pagination methods
  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.loadCategories();
  }

  onPageSizeChange(size: number): void {
    this.pageSize.set(size);
    this.currentPage.set(1);
    this.loadCategories();
  }

  get pages(): number[] {
    const total = this.totalPages();
    const current = this.currentPage();
    const pages: number[] = [];

    const start = Math.max(1, current - 2);
    const end = Math.min(total, current + 2);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  }

  getDeleteMessage(): string {
    const category = this.deletingCategory();
    return category
      ? `¿Estás seguro de que deseas eliminar la categoría "${category.name}"? Esta acción no se puede deshacer.`
      : '';
  }
}
