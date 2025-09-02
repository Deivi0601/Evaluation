# Componentes Reutilizables

Este directorio contiene componentes reutilizables para el proyecto, incluyendo Button e Input con ControlValueAccessor.

## Button Component

### Uso Básico
```html
<app-button>Click me</app-button>
```

### Variantes de Color
```html
<app-button variant="primary">Primary</app-button>
<app-button variant="secondary">Secondary</app-button>
<app-button variant="success">Success</app-button>
<app-button variant="warning">Warning</app-button>
<app-button variant="danger">Danger</app-button>
<app-button variant="outline">Outline</app-button>
```

### Tamaños
```html
<app-button size="xs">Extra Small</app-button>
<app-button size="sm">Small</app-button>
<app-button size="md">Medium</app-button>
<app-button size="lg">Large</app-button>
<app-button size="xl">Extra Large</app-button>
```

### Estados
```html
<app-button [disabled]="true">Disabled</app-button>
<app-button [loading]="true">Loading</app-button>
<app-button [fullWidth]="true">Full Width</app-button>
```

### Tipos
```html
<app-button type="submit">Submit</app-button>
<app-button type="reset">Reset</app-button>
<app-button type="button">Button</app-button>
```

## Input Component

### Uso Básico
```html
<app-input placeholder="Enter text">
  <label label>Name</label>
</app-input>
```

### Con Reactive Forms
```html
<form [formGroup]="myForm">
  <app-input formControlName="email" type="email">
    <label label>Email Address</label>
    <span error>Please enter a valid email</span>
  </app-input>
</form>
```

### Tipos de Input
```html
<!-- Email con validación automática -->
<app-input type="email" [required]="true">
  <label label>Email</label>
</app-input>

<!-- Password con validación automática -->
<app-input type="password" [required]="true">
  <label label>Password</label>
</app-input>

<!-- Number con min/max -->
<app-input type="number" [min]="0" [max]="100">
  <label label>Age</label>
</app-input>
```

### Con Prefix y Suffix
```html
<app-input type="number">
  <label label>Price</label>
  <span prefix>$</span>
  <span suffix>.00</span>
</app-input>

<app-input type="text">
  <label label>Website</label>
  <span prefix>https://</span>
  <span suffix>.com</span>
</app-input>
```

### Validaciones
```html
<app-input 
  type="text" 
  [required]="true"
  [minLength]="3"
  [maxLength]="50"
  pattern="^[a-zA-Z\s]+$">
  <label label>Full Name</label>
  <span error>Name must be 3-50 characters and contain only letters</span>
</app-input>
```

### Tamaños
```html
<app-input size="sm">
  <label label>Small Input</label>
</app-input>

<app-input size="md">
  <label label>Medium Input</label>
</app-input>

<app-input size="lg">
  <label label>Large Input</label>
</app-input>
```

### Con Helper Text
```html
<app-input helperText="This field is optional">
  <label label>Optional Field</label>
</app-input>
```

## Ejemplo Completo de Formulario

```html
<form [formGroup]="registrationForm" (ngSubmit)="onSubmit()">
  <!-- Email -->
  <app-input 
    formControlName="email" 
    type="email" 
    [required]="true"
    size="md">
    <label label>Email Address</label>
    <span prefix>📧</span>
    <span error>Please enter a valid email address</span>
  </app-input>

  <!-- Password -->
  <app-input 
    formControlName="password" 
    type="password" 
    [required]="true">
    <label label>Password</label>
    <span error>Password must be at least 8 characters with uppercase, lowercase and number</span>
  </app-input>

  <!-- Age -->
  <app-input 
    formControlName="age" 
    type="number" 
    [min]="18" 
    [max]="120">
    <label label>Age</label>
    <span suffix>years</span>
  </app-input>

  <!-- Submit Button -->
  <app-button 
    type="submit" 
    variant="primary" 
    size="lg" 
    [fullWidth]="true"
    [loading]="isSubmitting"
    [disabled]="registrationForm.invalid">
    Create Account
  </app-button>
</form>
```

## Características

### Button Component
- ✅ Proyección de contenido
- ✅ 6 variantes de color (primary, secondary, success, warning, danger, outline)
- ✅ 5 tamaños (xs, sm, md, lg, xl)
- ✅ Estados (disabled, loading, fullWidth)
- ✅ Tipos (button, submit, reset)
- ✅ Animaciones hover y focus
- ✅ Accesibilidad completa

### Input Component
- ✅ ControlValueAccessor implementation
- ✅ Proyección de contenido para label, prefix, suffix y error
- ✅ Validaciones automáticas por tipo (email, password, number)
- ✅ Validaciones personalizables (required, minLength, maxLength, min, max, pattern)
- ✅ 3 tamaños (sm, md, lg)
- ✅ Toggle de visibilidad para passwords
- ✅ Helper text
- ✅ Estados de focus, touched, dirty
- ✅ Integración completa con Angular Reactive Forms
- ✅ Accesibilidad completa
