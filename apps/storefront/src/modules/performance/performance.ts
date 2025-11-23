// Performance monitoring utilities for DH Ventures

export interface PerformanceMetrics {
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  navigationType?: string;
}

// Web Vitals thresholds
const WEB_VITALS_THRESHOLDS = {
  FCP: { good: 1800, poor: 3000 }, // First Contentful Paint
  LCP: { good: 2500, poor: 4000 }, // Largest Contentful Paint
  FID: { good: 100, poor: 300 },   // First Input Delay
  CLS: { good: 0.1, poor: 0.25 },  // Cumulative Layout Shift
  TTFB: { good: 800, poor: 1800 }, // Time to First Byte
  INP: { good: 200, poor: 500 },   // Interaction to Next Paint
};

function getRating(name: string, value: number): 'good' | 'needs-improvement' | 'poor' {
  const thresholds = WEB_VITALS_THRESHOLDS[name as keyof typeof WEB_VITALS_THRESHOLDS];
  if (!thresholds) return 'good';
  
  if (value <= thresholds.good) return 'good';
  if (value <= thresholds.poor) return 'needs-improvement';
  return 'poor';
}

export function sendToAnalytics(metric: PerformanceMetrics) {
  // Send to Google Analytics
  if (typeof window !== 'undefined' && (window as any).gtag) {
    (window as any).gtag('event', metric.name, {
      value: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value),
      event_category: 'Web Vitals',
      event_label: metric.rating,
      non_interaction: true,
    });
  }

  // Log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.log(`[Performance] ${metric.name}:`, {
      value: metric.value,
      rating: metric.rating,
      navigationType: metric.navigationType,
    });
  }

  // Send to custom analytics endpoint
  if (process.env.NEXT_PUBLIC_API_URL) {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/analytics/performance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(metric),
      keepalive: true,
    }).catch((error) => {
      console.error('Failed to send performance metrics:', error);
    });
  }
}

export function reportWebVitals(metric: any) {
  const { name, value, id, navigationType } = metric;

  const performanceMetric: PerformanceMetrics = {
    name,
    value,
    rating: getRating(name, value),
    navigationType,
  };

  sendToAnalytics(performanceMetric);
}

// Custom performance marks and measures
export class PerformanceMonitor {
  private static marks: Map<string, number> = new Map();

  static mark(name: string) {
    if (typeof window !== 'undefined' && window.performance) {
      window.performance.mark(name);
      this.marks.set(name, performance.now());
    }
  }

  static measure(name: string, startMark: string, endMark?: string) {
    if (typeof window !== 'undefined' && window.performance) {
      try {
        window.performance.measure(name, startMark, endMark);
        
        const measure = window.performance.getEntriesByName(name)[0];
        if (measure) {
          sendToAnalytics({
            name: `custom_${name}`,
            value: measure.duration,
            rating: measure.duration < 1000 ? 'good' : measure.duration < 2000 ? 'needs-improvement' : 'poor',
          });
        }
      } catch (error) {
        console.error('Failed to measure performance:', error);
      }
    }
  }

  static getDuration(startMark: string): number {
    const startTime = this.marks.get(startMark);
    if (!startTime) return 0;
    return performance.now() - startTime;
  }

  static clearMarks(name?: string) {
    if (typeof window !== 'undefined' && window.performance) {
      if (name) {
        window.performance.clearMarks(name);
        this.marks.delete(name);
      } else {
        window.performance.clearMarks();
        this.marks.clear();
      }
    }
  }
}

// Resource loading performance
export function monitorResourceLoading() {
  if (typeof window === 'undefined' || !window.PerformanceObserver) return;

  try {
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.entryType === 'resource') {
          const resourceEntry = entry as PerformanceResourceTiming;
          
          // Log slow resources (>1s)
          if (resourceEntry.duration > 1000) {
            console.warn(`Slow resource: ${resourceEntry.name} took ${resourceEntry.duration}ms`);
            
            sendToAnalytics({
              name: 'slow_resource',
              value: resourceEntry.duration,
              rating: 'poor',
            });
          }
        }
      }
    });

    observer.observe({ entryTypes: ['resource'] });
  } catch (error) {
    console.error('Failed to monitor resource loading:', error);
  }
}

// Long task monitoring
export function monitorLongTasks() {
  if (typeof window === 'undefined' || !window.PerformanceObserver) return;

  try {
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        // Log tasks longer than 50ms
        if (entry.duration > 50) {
          console.warn(`Long task detected: ${entry.duration}ms`);
          
          sendToAnalytics({
            name: 'long_task',
            value: entry.duration,
            rating: entry.duration < 100 ? 'needs-improvement' : 'poor',
          });
        }
      }
    });

    observer.observe({ entryTypes: ['longtask'] });
  } catch (error) {
    // Long task API not supported
    console.log('Long task monitoring not supported');
  }
}

// Initialize performance monitoring
export function initPerformanceMonitoring() {
  if (typeof window !== 'undefined') {
    monitorResourceLoading();
    monitorLongTasks();
    
    // Mark app initialization
    PerformanceMonitor.mark('app_init');
  }
}
