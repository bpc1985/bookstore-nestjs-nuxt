import type {
  User,
  Book,
  BookListItem,
  Category,
  Cart,
  CartItem,
  Order,
  OrderListItem,
  OrderTracking,
  Review,
  PaginatedResponse,
  Token,
  Analytics,
} from "@bookstore/types";

export interface ApiConfig {
  baseUrl: string;
}

export class ApiClient {
  private baseUrl: string;
  private accessToken: string | null = null;

  constructor(config: ApiConfig) {
    this.baseUrl = config.baseUrl;
  }

  setAccessToken(token: string | null) {
    this.accessToken = token;
  }

  private getHeaders(includeAuth = true): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    if (includeAuth && this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }
    return headers;
  }

  async register(data: {
    email: string;
    password: string;
    full_name: string;
  }): Promise<User> {
    return fetch(`${this.baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Registration failed');
      }
      return response.json();
    });
  }

  async login(data: { email: string; password: string }): Promise<Token> {
    return fetch(`${this.baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Login failed');
      }
      return response.json();
    });
  }

  async refreshToken(refreshToken: string): Promise<Token> {
    return fetch(`${this.baseUrl}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Token refresh failed');
      }
      return response.json();
    });
  }

  async logout(): Promise<void> {
    return fetch(`${this.baseUrl}/auth/logout`, {
      method: 'POST',
      headers: this.getHeaders(),
    }).then(() => {
      this.accessToken = null;
    });
  }

  async getCurrentUser(): Promise<User> {
    return fetch(`${this.baseUrl}/users/me`, {
      headers: this.getHeaders(),
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to get user');
      }
      return response.json();
    });
  }

  async updateProfile(data: {
    full_name?: string;
    password?: string;
  }): Promise<User> {
    return fetch(`${this.baseUrl}/users/me`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to update profile');
      }
      return response.json();
    });
  }

  async getCategories(): Promise<Category[]> {
    return fetch(`${this.baseUrl}/categories`).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to get categories');
      }
      return response.json();
    });
  }

  async createBook(
    data: Partial<Book> & { category_ids?: number[] },
  ): Promise<Book> {
    return fetch(`${this.baseUrl}/books`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to create book');
      }
      return response.json();
    });
  }

  async updateBook(
    id: number,
    data: Partial<Book> & { category_ids?: number[] },
  ): Promise<Book> {
    return fetch(`${this.baseUrl}/books/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to update book');
      }
      return response.json();
    });
  }

  async deleteBook(id: number): Promise<void> {
    return fetch(`${this.baseUrl}/books/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to delete book');
      }
      return;
    });
  }

  async getBooks(params?: {
    search?: string;
    category_id?: number;
    min_price?: number;
    max_price?: number;
    in_stock?: boolean;
    sort_by?: string;
    sort_order?: string;
    page?: number;
    size?: number;
  }): Promise<PaginatedResponse<BookListItem>> {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          searchParams.append(key, String(value));
        }
      });
    }
    const query = searchParams.toString();
    return fetch(`${this.baseUrl}/books${query ? `?${query}` : ""}`).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to get books');
      }
      return response.json();
    });
  }

  async getBook(id: number): Promise<Book> {
    return fetch(`${this.baseUrl}/books/${id}`).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to get book');
      }
      return response.json();
    });
  }

  async getBookRecommendations(id: number, limit = 5): Promise<BookListItem[]> {
    return fetch(`${this.baseUrl}/books/${id}/recommendations?limit=${limit}`).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to get recommendations');
      }
      return response.json();
    });
  }

  async getCart(): Promise<Cart> {
    return fetch(`${this.baseUrl}/cart`, {
      headers: this.getHeaders(),
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to get cart');
      }
      return response.json();
    });
  }

  async addToCart(bookId: number, quantity = 1): Promise<CartItem> {
    return fetch(`${this.baseUrl}/cart/items`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ book_id: bookId, quantity }),
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to add to cart');
      }
      return response.json();
    });
  }

  async updateCartItem(itemId: number, quantity: number): Promise<CartItem> {
    return fetch(`${this.baseUrl}/cart/items/${itemId}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify({ quantity }),
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to update cart item');
      }
      return response.json();
    });
  }

  async removeCartItem(itemId: number): Promise<void> {
    return fetch(`${this.baseUrl}/cart/items/${itemId}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to remove cart item');
      }
      return;
    });
  }

  async clearCart(): Promise<void> {
    return fetch(`${this.baseUrl}/cart`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to clear cart');
      }
      return;
    });
  }

  async createOrder(shippingAddress: string): Promise<Order> {
    return fetch(`${this.baseUrl}/orders`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ shipping_address: shippingAddress }),
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to create order');
      }
      return response.json();
    });
  }

  async getOrders(params?: {
    status?: string;
    page?: number;
    size?: number;
  }): Promise<PaginatedResponse<OrderListItem>> {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          searchParams.append(key, String(value));
        }
      });
    }
    const query = searchParams.toString();
    return fetch(`${this.baseUrl}/orders${query ? `?${query}` : ""}`, {
      headers: this.getHeaders(),
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to get orders');
      }
      return response.json();
    });
  }

  async getOrder(id: number): Promise<Order> {
    return fetch(`${this.baseUrl}/orders/${id}`, {
      headers: this.getHeaders(),
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to get order');
      }
      return response.json();
    });
  }

  async cancelOrder(id: number): Promise<Order> {
    return fetch(`${this.baseUrl}/orders/${id}/cancel`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify({}),
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to cancel order');
      }
      return response.json();
    });
  }

  async getOrderTracking(id: number): Promise<OrderTracking> {
    return fetch(`${this.baseUrl}/orders/${id}/tracking`, {
      headers: this.getHeaders(),
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to get order tracking');
      }
      return response.json();
    });
  }

  async completeOrder(orderId: number): Promise<void> {
    return fetch(`${this.baseUrl}/payments/checkout`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ order_id: orderId }),
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to complete order');
      }
      return;
    });
  }

  async getBookReviews(
    bookId: number,
    page = 1,
    size = 20,
  ): Promise<PaginatedResponse<Review>> {
    return fetch(`${this.baseUrl}/books/${bookId}/reviews?page=${page}&size=${size}`).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to get reviews');
      }
      return response.json();
    });
  }

  async createReview(
    bookId: number,
    data: { rating: number; comment?: string },
  ): Promise<Review> {
    return fetch(`${this.baseUrl}/books/${bookId}/reviews`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to create review');
      }
      return response.json();
    });
  }

  async updateReview(
    reviewId: number,
    data: { rating?: number; comment?: string },
  ): Promise<Review> {
    return fetch(`${this.baseUrl}/reviews/${reviewId}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to update review');
      }
      return response.json();
    });
  }

  async deleteReview(reviewId: number): Promise<void> {
    return fetch(`${this.baseUrl}/reviews/${reviewId}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to delete review');
      }
      return;
    });
  }

  async getAdminOrders(params?: {
    status?: string;
    page?: number;
    size?: number;
  }): Promise<PaginatedResponse<OrderListItem>> {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          searchParams.append(key, String(value));
        }
      });
    }
    const query = searchParams.toString();
    return fetch(`${this.baseUrl}/admin/orders${query ? `?${query}` : ""}`, {
      headers: this.getHeaders(),
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to get admin orders');
      }
      return response.json();
    });
  }

  async getAdminOrder(id: number): Promise<Order> {
    return fetch(`${this.baseUrl}/admin/orders/${id}`, {
      headers: this.getHeaders(),
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to get admin order');
      }
      return response.json();
    });
  }

  async updateOrderStatus(
    id: number,
    status: string,
    note?: string,
  ): Promise<Order> {
    return fetch(`${this.baseUrl}/admin/orders/${id}/status`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify({ status, note }),
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to update order status');
      }
      return response.json();
    });
  }

  async getAnalytics(): Promise<Analytics> {
    return fetch(`${this.baseUrl}/admin/analytics`, {
      headers: this.getHeaders(),
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to get analytics');
      }
      return response.json();
    });
  }
}

export const api = new ApiClient({ baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:8001' });
