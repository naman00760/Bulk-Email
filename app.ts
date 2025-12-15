interface AuthResponse {
  success: boolean;
  message?: string;
  user?: { id: string; name: string; email: string };
}

class AuthApp {
  private currentTab: 'login' | 'register' = 'login';
  private elements!: {
    loginForm: HTMLFormElement;
    registerForm: HTMLFormElement;
    loginTab: HTMLButtonElement;
    registerTab: HTMLButtonElement;
    alertContainer: HTMLElement;
    loginButton: HTMLButtonElement;
    registerButton: HTMLButtonElement;
    loginButtonText: HTMLElement;
    loginSpinner: HTMLElement;
    registerButtonText: HTMLElement;
    registerSpinner: HTMLElement;
  };

  constructor() {
    this.initializeElements();
    this.bindEvents();
    this.checkAuth();
  }

  private initializeElements(): void {
    this.elements = {
      loginForm: document.getElementById('loginForm') as HTMLFormElement,
      registerForm: document.getElementById('registerForm') as HTMLFormElement,
      loginTab: document.getElementById('loginTab') as HTMLButtonElement,
      registerTab: document.getElementById('registerTab') as HTMLButtonElement,
      alertContainer: document.getElementById('alertContainer') as HTMLElement,
      loginButton: document.getElementById('loginButton') as HTMLButtonElement,
      registerButton: document.getElementById('registerButton') as HTMLButtonElement,
      loginButtonText: document.getElementById('loginButtonText') as HTMLElement,
      loginSpinner: document.getElementById('loginSpinner') as HTMLElement,
      registerButtonText: document.getElementById('registerButtonText') as HTMLElement,
      registerSpinner: document.getElementById('registerSpinner') as HTMLElement,
    };
  }

  private bindEvents(): void {
    this.elements.loginTab.addEventListener('click', () => this.showTab('login'));
    this.elements.registerTab.addEventListener('click', () => this.showTab('register'));
    this.elements.loginForm.addEventListener('submit', (e) => this.handleLogin(e));
    this.elements.registerForm.addEventListener('submit', (e) => this.handleRegister(e));
  }

  showTab(tab: 'login' | 'register'): void {
    this.currentTab = tab;
    
    if (tab === 'login') {
      this.elements.loginForm.classList.remove('d-none');
      this.elements.registerForm.classList.add('d-none');
      this.elements.loginTab.classList.add('active');
      this.elements.registerTab.classList.remove('active');
    } else {
      this.elements.loginForm.classList.add('d-none');
      this.elements.registerForm.classList.remove('d-none');
      this.elements.loginTab.classList.remove('active');
      this.elements.registerTab.classList.add('active');
    }

    this.clearAlert();
  }

  showAlert(type: 'success' | 'danger' | 'warning', message: string): void {
    this.elements.alertContainer.innerHTML = `
      <div class="alert alert-${type} alert-dismissible fade show" role="alert">
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
      </div>
    `;
  }

  clearAlert(): void {
    this.elements.alertContainer.innerHTML = '';
  }

  private setLoading(form: 'login' | 'register', loading: boolean): void {
    const button = form === 'login' ? this.elements.loginButton : this.elements.registerButton;
    const text = form === 'login' ? this.elements.loginButtonText : this.elements.registerButtonText;
    const spinner = form === 'login' ? this.elements.loginSpinner : this.elements.registerSpinner;

    button.disabled = loading;
    if (loading) {
      text?.classList.add('d-none');
      spinner?.classList.remove('d-none');
    } else {
      text?.classList.remove('d-none');
      spinner?.classList.add('d-none');
    }
  }

  private async handleLogin(event: Event): Promise<void> {
    event.preventDefault();
    this.clearAlert();
    this.setLoading('login', true);

    const email = (document.getElementById('loginEmail') as HTMLInputElement).value;
    const password = (document.getElementById('loginPassword') as HTMLInputElement).value;

    try {
      const response = await fetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const result: AuthResponse = await response.json();

      if (result.success) {
        this.showAlert('success', 'Login successful! Redirecting...');
        setTimeout(() => {
          window.location.href = '/';
        }, 1000);
      } else {
        this.showAlert('danger', result.message || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      this.showAlert('danger', 'Network error. Please try again.');
    } finally {
      this.setLoading('login', false);
    }
  }

  private async handleRegister(event: Event): Promise<void> {
    event.preventDefault();
    this.clearAlert();
    this.setLoading('register', true);

    const name = (document.getElementById('registerName') as HTMLInputElement).value;
    const email = (document.getElementById('registerEmail') as HTMLInputElement).value;
    const password = (document.getElementById('registerPassword') as HTMLInputElement).value;

    try {
      const response = await fetch('/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const result: AuthResponse = await response.json();

      if (result.success) {
        this.showAlert('success', 'Account created successfully! Redirecting...');
        setTimeout(() => {
          window.location.href = '/';
        }, 1000);
      } else {
        this.showAlert('danger', result.message || 'Registration failed');
      }
    } catch (error) {
      console.error('Register error:', error);
      this.showAlert('danger', 'Network error. Please try again.');
    } finally {
      this.setLoading('register', false);
    }
  }

  private async checkAuth(): Promise<void> {
    try {
      const response = await fetch('/auth/me');
      const result: AuthResponse = await response.json();

      if (result.success) {
        window.location.href = '/';
      }
    } catch (error) {
      console.debug('Not authenticated');
    }
  }
}


document.addEventListener('DOMContentLoaded', () => {
  new AuthApp();
});
