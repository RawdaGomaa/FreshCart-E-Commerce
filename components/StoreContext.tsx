
'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
} from 'react';

import toast from 'react-hot-toast';
import { request, Cart } from '@/lib/api';

type User = {
  name: string;
  email: string;
  role?: string;
  id?: string;
  _id?: string;
};

type Store = {
  token: string | null;
  user: User | null;
  cart: Cart | null;
  wishlist: string[];
  busy: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  refresh: () => Promise<void>;
  addCart: (id: string, count?: number) => Promise<void>;
  buyNow: (id: string, count: number) => Promise<boolean>;
  changeCount: (id: string, count: number) => Promise<void>;
  removeCart: (id: string) => Promise<void>;
  clearCart: () => Promise<void>;
  toggleWish: (id: string) => Promise<void>;
};

const C = createContext<Store | null>(null);

export function StoreProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [cart, setCart] = useState<Cart | null>(null);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  // Refresh cart
  const refreshCartFor = useCallback(async (t: string) => {
    const response = await request<{ data: Cart }>(
      '/cart',
      {},
      t
    );

    setCart(response.data);
  }, []);

  // Refresh cart and wishlist
  const refreshFor = useCallback(async (t: string) => {
    const [c, w] = await Promise.allSettled([
      request<any>('/cart', {}, t),
      request<any>('/wishlist', {}, t),
    ]);

    setCart(
      c.status === 'fulfilled' ? c.value.data : null
    );

    setWishlist(
      w.status === 'fulfilled' && Array.isArray(w.value.data)
        ? w.value.data.map((p: any) =>
            typeof p === 'string' ? p : p._id
          )
        : []
    );
  }, []);

  // Restore saved session
  useEffect(() => {
    const t = localStorage.getItem('fc_token');
    const u = localStorage.getItem('fc_user');

    if (t) {
      setToken(t);

      if (u) {
        try {
          setUser(JSON.parse(u));
        } catch {}
      }

      refreshFor(t).catch(() => {});
    }
  }, [refreshFor]);

  // Login
  const login = (t: string, u: User) => {
    localStorage.setItem('fc_token', t);
    localStorage.setItem('fc_user', JSON.stringify(u));

    setToken(t);
    setUser(u);

    refreshFor(t).catch(() => {});
  };

  // Logout
  const logout = () => {
    localStorage.removeItem('fc_token');
    localStorage.removeItem('fc_user');

    setToken(null);
    setUser(null);
    setCart(null);
    setWishlist([]);
  };

  // Authentication check
  const guard = () => {
    if (!token) {
      toast.error('Please sign in first');
      return false;
    }

    return true;
  };

  // Handle loading and errors
  const perform = async (fn: () => Promise<void>) => {
    setBusy(true);

    try {
      await fn();
    } catch (e: any) {
      toast.error(e.message || 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  // Refresh everything
  const refresh = async () => {
    if (token) {
      await refreshFor(token);
    }
  };

  // Add to cart
  const addCart = async (
    id: string,
    count: number = 1
  ) => {
    if (!guard()) return;

    if (!Number.isInteger(count) || count < 1) {
      toast.error('Please select a valid quantity');
      return;
    }

    await perform(async () => {
      await request<any>(
        '/cart',
        {
          method: 'POST',
          body: JSON.stringify({
            productId: id,
          }),
        },
        token!
      );

      if (count > 1) {
        await request<any>(
          '/cart/' + id,
          {
            method: 'PUT',
            body: JSON.stringify({ count }),
          },
          token!
        );
      }

      await refreshCartFor(token!);

      toast.success(
        count > 1
          ? `${count} items added to cart`
          : 'Added to cart'
      );
    });
  };

  // Buy Now: update existing product or add a new one
  const buyNow = async (
    id: string,
    count: number
  ): Promise<boolean> => {
    if (!guard()) return false;

    if (!Number.isInteger(count) || count < 1) {
      toast.error('Please select a valid quantity');
      return false;
    }

    if (busy) return false;

    setBusy(true);

    try {
      // Get the latest cart from the server
      const latest = await request<{ data: Cart }>(
        '/cart',
        {},
        token!
      );

      // Check if product already exists
      const existingItem = latest.data.products?.find(
        item => item.product?._id === id
      );

      if (existingItem) {
        // Update existing product quantity
        await request<any>(
          '/cart/' + id,
          {
            method: 'PUT',
            body: JSON.stringify({ count }),
          },
          token!
        );
      } else {
        // Add new product
        await request<any>(
          '/cart',
          {
            method: 'POST',
            body: JSON.stringify({
              productId: id,
            }),
          },
          token!
        );

        // Set selected quantity
        if (count > 1) {
          await request<any>(
            '/cart/' + id,
            {
              method: 'PUT',
              body: JSON.stringify({ count }),
            },
            token!
          );
        }
      }

      await refreshCartFor(token!);

      toast.success('Product ready for checkout');

      return true;
    } catch (e: any) {
      toast.error(
        e.message || 'Could not process your request'
      );

      return false;
    } finally {
      setBusy(false);
    }
  };

  // Change cart quantity
  const changeCount = async (
    id: string,
    count: number
  ) => {
    if (!guard()) return;

    if (!/^[0-9a-f]{24}$/i.test(id)) {
      toast.error('Product ID is missing. Reload the cart.');
      return;
    }

    if (!Number.isInteger(count) || count < 1) {
      toast.error('Quantity must be at least 1');
      return;
    }

    await perform(async () => {
      await request<any>(
        '/cart/' + id,
        {
          method: 'PUT',
          body: JSON.stringify({ count }),
        },
        token!
      );

      await refreshCartFor(token!);
    });
  };

  // Remove product
  const removeCart = async (id: string) => {
    if (!guard()) return;

    if (!/^[0-9a-f]{24}$/i.test(id)) {
      toast.error('Product ID is missing. Reload the cart.');
      return;
    }

    await perform(async () => {
      await request<any>(
        '/cart/' + id,
        {
          method: 'DELETE',
        },
        token!
      );

      await refreshCartFor(token!);

      toast.success('Removed from cart');
    });
  };

  // Clear cart
  const clearCart = async () => {
    if (!guard()) return;

    await perform(async () => {
      await request(
        '/cart',
        {
          method: 'DELETE',
        },
        token!
      );

      setCart(null);

      toast.success('Cart cleared');
    });
  };

  // Toggle wishlist
  const toggleWish = async (id: string) => {
    if (!guard()) return;

    await perform(async () => {
      const exists = wishlist.includes(id);

      const r = await request<any>(
        exists
          ? '/wishlist/' + id
          : '/wishlist',
        {
          method: exists ? 'DELETE' : 'POST',
          ...(!exists
            ? {
                body: JSON.stringify({
                  productId: id,
                }),
              }
            : {}),
        },
        token!
      );

      setWishlist(
        r.data.map(
          (v: string | { _id: string }) =>
            typeof v === 'string' ? v : v._id
        )
      );

      toast.success(
        exists
          ? 'Removed from wishlist'
          : 'Added to wishlist'
      );
    });
  };

  return (
    <C.Provider
      value={{
        token,
        user,
        cart,
        wishlist,
        busy,
        login,
        logout,
        refresh,
        addCart,
        buyNow,
        changeCount,
        removeCart,
        clearCart,
        toggleWish,
      }}
    >
      {children}
    </C.Provider>
  );
}

export const useStore = () => {
  const c = useContext(C);

  if (!c) {
    throw new Error('StoreProvider missing');
  }

  return c;
};
