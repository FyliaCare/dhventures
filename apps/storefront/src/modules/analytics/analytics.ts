// Analytics integration for DH Ventures

declare global {
  interface Window {
    gtag: (...args: any[]) => void;
    dataLayer: any[];
  }
}

export const GA_TRACKING_ID = process.env.NEXT_PUBLIC_GTM_ID || '';

// Track page views
export const pageview = (url: string) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('config', GA_TRACKING_ID, {
      page_path: url,
    });
  }
};

// Track custom events
interface EventParams {
  action: string;
  category: string;
  label?: string;
  value?: number;
  [key: string]: any;
}

export const event = ({ action, category, label, value, ...params }: EventParams) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', action, {
      event_category: category,
      event_label: label,
      value: value,
      ...params,
    });
  }
};

// E-commerce tracking
export const trackProductView = (product: {
  id: string;
  name: string;
  price: number;
  brand?: string;
  category?: string;
}) => {
  event({
    action: 'view_item',
    category: 'ecommerce',
    label: product.name,
    value: product.price,
    items: [
      {
        item_id: product.id,
        item_name: product.name,
        item_brand: product.brand,
        item_category: product.category,
        price: product.price,
      },
    ],
  });
};

export const trackAddToCart = (product: {
  id: string;
  name: string;
  price: number;
  quantity: number;
}) => {
  event({
    action: 'add_to_cart',
    category: 'ecommerce',
    label: product.name,
    value: product.price * product.quantity,
    items: [
      {
        item_id: product.id,
        item_name: product.name,
        price: product.price,
        quantity: product.quantity,
      },
    ],
  });
};

export const trackPurchase = (order: {
  transactionId: string;
  value: number;
  currency: string;
  items: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
  }>;
}) => {
  event({
    action: 'purchase',
    category: 'ecommerce',
    label: order.transactionId,
    value: order.value,
    transaction_id: order.transactionId,
    currency: order.currency,
    items: order.items.map((item) => ({
      item_id: item.id,
      item_name: item.name,
      price: item.price,
      quantity: item.quantity,
    })),
  });
};

export const trackSearch = (searchTerm: string, resultsCount: number) => {
  event({
    action: 'search',
    category: 'engagement',
    label: searchTerm,
    value: resultsCount,
    search_term: searchTerm,
  });
};

export const trackSignup = (method: string) => {
  event({
    action: 'sign_up',
    category: 'user',
    label: method,
    method: method,
  });
};

export const trackLogin = (method: string) => {
  event({
    action: 'login',
    category: 'user',
    label: method,
    method: method,
  });
};

// Error tracking
export const trackError = (error: {
  description: string;
  fatal?: boolean;
  page?: string;
}) => {
  event({
    action: 'exception',
    category: 'error',
    label: error.description,
    description: error.description,
    fatal: error.fatal || false,
    page: error.page || window.location.pathname,
  });
};

// User engagement
export const trackEngagement = (action: string, label?: string, value?: number) => {
  event({
    action,
    category: 'engagement',
    label,
    value,
  });
};

// Track scroll depth
export const initScrollTracking = () => {
  if (typeof window === 'undefined') return;

  const scrollDepths = [25, 50, 75, 100];
  const tracked = new Set<number>();

  const handleScroll = () => {
    const scrollPercent =
      (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;

    scrollDepths.forEach((depth) => {
      if (scrollPercent >= depth && !tracked.has(depth)) {
        tracked.add(depth);
        event({
          action: 'scroll',
          category: 'engagement',
          label: `${depth}%`,
          value: depth,
        });
      }
    });
  };

  window.addEventListener('scroll', handleScroll, { passive: true });

  return () => {
    window.removeEventListener('scroll', handleScroll);
  };
};

// Track time on page
export const trackTimeOnPage = () => {
  if (typeof window === 'undefined') return;

  const startTime = Date.now();

  const sendTimeOnPage = () => {
    const timeOnPage = Math.round((Date.now() - startTime) / 1000);
    event({
      action: 'time_on_page',
      category: 'engagement',
      label: window.location.pathname,
      value: timeOnPage,
    });
  };

  // Send on page unload
  window.addEventListener('beforeunload', sendTimeOnPage);

  return () => {
    window.removeEventListener('beforeunload', sendTimeOnPage);
  };
};
