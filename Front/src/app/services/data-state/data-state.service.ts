import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { CacheService } from '../cache/cache.service';

export interface DataStats {
  totalClientes: number;
  totalOrdenes: number;
  lastUpdated: number;
}

/**
 * Servicio centralizado para gestionar el estado de datos de la aplicación
 * Implementa caché inteligente y actualización optimista
 */
@Injectable({
  providedIn: 'root'
})
export class DataStateService {
  private readonly STATS_CACHE_KEY = 'dashboard_stats';
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutos

  private statsSubject = new BehaviorSubject<DataStats>({
    totalClientes: 0,
    totalOrdenes: 0,
    lastUpdated: 0
  });

  public stats$: Observable<DataStats> = this.statsSubject.asObservable();

  constructor(private cacheService: CacheService) {
    this.loadFromCache();
  }

  /**
   * Obtiene las estadísticas actuales
   */
  getStats(): DataStats {
    return this.statsSubject.value;
  }

  /**
   * Actualiza las estadísticas completas
   */
  updateStats(stats: Partial<DataStats>): void {
    const currentStats = this.statsSubject.value;
    const newStats: DataStats = {
      ...currentStats,
      ...stats,
      lastUpdated: Date.now()
    };

    this.statsSubject.next(newStats);
    this.cacheService.set(this.STATS_CACHE_KEY, newStats, this.CACHE_DURATION);
  }

  /**
   * Incrementa el contador de clientes (optimistic update)
   */
  incrementClientes(count: number = 1): void {
    const stats = this.statsSubject.value;
    this.updateStats({
      totalClientes: stats.totalClientes + count
    });
  }

  /**
   * Decrementa el contador de clientes (optimistic update)
   */
  decrementClientes(count: number = 1): void {
    const stats = this.statsSubject.value;
    this.updateStats({
      totalClientes: Math.max(0, stats.totalClientes - count)
    });
  }

  /**
   * Incrementa el contador de órdenes (optimistic update)
   */
  incrementOrdenes(count: number = 1): void {
    const stats = this.statsSubject.value;
    this.updateStats({
      totalOrdenes: stats.totalOrdenes + count
    });
  }

  /**
   * Decrementa el contador de órdenes (optimistic update)
   */
  decrementOrdenes(count: number = 1): void {
    const stats = this.statsSubject.value;
    this.updateStats({
      totalOrdenes: Math.max(0, stats.totalOrdenes - count)
    });
  }

  /**
   * Invalida el caché y fuerza recarga
   */
  invalidateStats(): void {
    this.cacheService.invalidate(this.STATS_CACHE_KEY);
  }

  /**
   * Verifica si las estadísticas están cacheadas y son válidas
   */
  isStatsCached(): boolean {
    return this.cacheService.isValid(this.STATS_CACHE_KEY);
  }

  /**
   * Carga estadísticas desde el caché
   */
  private loadFromCache(): void {
    const cached = this.cacheService.getValue<DataStats>(this.STATS_CACHE_KEY);
    if (cached) {
      this.statsSubject.next(cached);
    }
  }
}
