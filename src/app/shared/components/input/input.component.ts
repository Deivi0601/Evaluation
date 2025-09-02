import {
  Component,
  input,
  computed,
  signal,
  forwardRef,
  ContentChild,
  ElementRef,
  ViewChild,
  AfterContentInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
  AbstractControl,
  ValidationErrors,
  Validator,
  NG_VALIDATORS,
} from '@angular/forms';

export type InputType =
  | 'text'
  | 'email'
  | 'password'
  | 'number'
  | 'tel'
  | 'url';
export type InputSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-input',
  standalone: true,
  imports: [CommonModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => InputComponent),
      multi: true,
    },
  ],
  templateUrl: './input.component.html',
  styleUrls: ['./input.component.scss'],
})
export class InputComponent
  implements ControlValueAccessor, Validator, AfterContentInit
{
  @ViewChild('inputElement') inputElement!: ElementRef<HTMLInputElement>;
  @ContentChild('[label]') labelContent!: ElementRef;
  @ContentChild('[prefix]') prefixContent!: ElementRef;
  @ContentChild('[suffix]') suffixContent!: ElementRef;
  @ContentChild('[error]') errorContent!: ElementRef;

  // Signal inputs
  type = input<InputType>('text');
  size = input<InputSize>('md');
  placeholder = input<string>('');
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  minLength = input<number | null>(null);
  maxLength = input<number | null>(null);
  min = input<number | null>(null);
  max = input<number | null>(null);
  pattern = input<string | null>(null);
  helperText = input<string>('');

  // Internal signals
  value = signal<string>('');
  focused = signal<boolean>(false);
  touched = signal<boolean>(false);
  dirty = signal<boolean>(false);
  showPassword = signal<boolean>(false);

  // Content projection flags
  hasLabel = false;
  hasPrefix = false;
  hasSuffix = false;
  hasError = false;

  // ControlValueAccessor
  private onChange = (value: string) => {};
  private onTouched = () => {};

  // Computed properties
  containerClasses = computed(() => {
    const classes = ['input-container'];
    classes.push(`input-${this.size()}`);

    if (this.focused()) classes.push('focused');
    if (this.disabled()) classes.push('disabled');
    if (this.hasValidationError()) classes.push('invalid');

    return classes.join(' ');
  });

  inputContainerClasses = computed(() => {
    const classes = ['input-wrapper'];

    if (this.hasPrefix) classes.push('has-prefix');
    if (this.hasSuffix) classes.push('has-suffix');
    if (this.type() === 'password') classes.push('has-password-toggle');

    return classes.join(' ');
  });

  inputClasses = computed(() => {
    const classes = ['form-input'];
    return classes.join(' ');
  });

  validationError = computed(() => {
    if (!this.touched() && !this.dirty()) return null;

    const value = this.value();
    const errors: string[] = [];

    // Required validation
    if (this.required() && !value.trim()) {
      errors.push('Este campo es requerido');
    }

    if (value.trim()) {
      // Email validation
      if (this.type() === 'email' && !this.isValidEmail(value)) {
        errors.push('Ingrese un email válido');
      }

      // Number validation
      if (this.type() === 'number') {
        const numValue = parseFloat(value);
        if (isNaN(numValue)) {
          errors.push('Ingrese un número válido');
        } else {
          if (this.min() !== null && numValue < this.min()!) {
            errors.push(`El valor mínimo es ${this.min()}`);
          }
          if (this.max() !== null && numValue > this.max()!) {
            errors.push(`El valor máximo es ${this.max()}`);
          }
        }
      }

      // Length validations
      if (this.minLength() !== null && value.length < this.minLength()!) {
        errors.push(`Mínimo ${this.minLength()} caracteres`);
      }
      if (this.maxLength() !== null && value.length > this.maxLength()!) {
        errors.push(`Máximo ${this.maxLength()} caracteres`);
      }

      // Pattern validation
      if (this.pattern() && !new RegExp(this.pattern()!).test(value)) {
        errors.push('Formato inválido');
      }
    }

    return errors.length > 0 ? errors[0] : null;
  });

  hasValidationError = computed(() => {
    return this.validationError() !== null;
  });

  ngAfterContentInit() {
    this.hasLabel = !!this.labelContent;
    this.hasPrefix = !!this.prefixContent;
    this.hasSuffix = !!this.suffixContent;
    this.hasError = !!this.errorContent;
  }

  // ControlValueAccessor implementation
  writeValue(value: string): void {
    this.value.set(value || '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    // Handled by disabled input
  }

  // Validator implementation
  validate(control: AbstractControl): ValidationErrors | null {
    const value = control.value || '';
    const errors: ValidationErrors = {};

    if (this.required() && !value.trim()) {
      errors['required'] = true;
    }

    if (value.trim()) {
      if (this.type() === 'email' && !this.isValidEmail(value)) {
        errors['email'] = true;
      }

      if (this.type() === 'number') {
        const numValue = parseFloat(value);
        if (isNaN(numValue)) {
          errors['number'] = true;
        } else {
          if (this.min() !== null && numValue < this.min()!) {
            errors['min'] = { min: this.min(), actual: numValue };
          }
          if (this.max() !== null && numValue > this.max()!) {
            errors['max'] = { max: this.max(), actual: numValue };
          }
        }
      }

      if (this.minLength() !== null && value.length < this.minLength()!) {
        errors['minlength'] = {
          requiredLength: this.minLength(),
          actualLength: value.length,
        };
      }
      if (this.maxLength() !== null && value.length > this.maxLength()!) {
        errors['maxlength'] = {
          requiredLength: this.maxLength(),
          actualLength: value.length,
        };
      }

      if (this.pattern() && !new RegExp(this.pattern()!).test(value)) {
        errors['pattern'] = {
          requiredPattern: this.pattern(),
          actualValue: value,
        };
      }
    }

    return Object.keys(errors).length > 0 ? errors : null;
  }

  // Event handlers
  onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const value = target.value;

    this.value.set(value);
    this.dirty.set(true);
    this.onChange(value);
  }

  onBlur(): void {
    this.focused.set(false);
    this.touched.set(true);
    this.onTouched();
  }

  onFocus(): void {
    this.focused.set(true);
  }

  togglePasswordVisibility(): void {
    this.showPassword.update((show) => !show);
    const input = this.inputElement.nativeElement;
    input.type = this.showPassword() ? 'text' : 'password';
  }

  // Helper methods
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  focus(): void {
    this.inputElement.nativeElement.focus();
  }

  blur(): void {
    this.inputElement.nativeElement.blur();
  }
}
