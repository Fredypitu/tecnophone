import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { catchError, Observable, throwError, tap } from 'rxjs';
import { Cliente } from '../../models/cliente';
import { environment } from 'src/environments/environment';
import { APP_CONSTANTS } from '../../shared/constants/app-constants';
import { CacheService } from '../cache/cache.service';
import { DataStateService } from '../data-state/data-state.service';

@Injectable({
  providedIn: 'root',
})
export class ClienteService {
  private baseUrl: string;
  private myApiUrl: string;
  private readonly CACHE_KEY_PREFIX = 'clientes';
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutos

  constructor(
    private http: HttpClient,
    private cacheService: CacheService,
    private dataStateService: DataStateService
  ) {
    this.baseUrl = environment.endpoint;
    this.myApiUrl = APP_CONSTANTS.API_ENDPOINTS.CLIENTES;
  }

  // Obtener todos los clientes
  getClientes(): Observable<Cliente[]> {
    return this.http.get<Cliente[]>(this.baseUrl + this.myApiUrl);
  }

  // Obtener un cliente por ID
  getClienteById(clientId: number): Observable<Cliente> {
    return this.http.get<Cliente>(
      `${this.baseUrl + this.myApiUrl}/${clientId}`
    );
  }

  // Crear un nuevo cliente
  addCliente(cliente: Cliente): Observable<Cliente> {
    // Optimistic update: incrementar contador antes de la respuesta
    this.dataStateService.incrementClientes();
    
    return this.http.post<Cliente>(this.baseUrl + this.myApiUrl, cliente).pipe(
      tap(() => {
        // Invalidar caché de listados
        this.cacheService.invalidatePattern(`${this.CACHE_KEY_PREFIX}_.*`);
      }),
      catchError(error => {
        // Revertir optimistic update en caso de error
        this.dataStateService.decrementClientes();
        return throwError(() => error);
      })
    );
  }

  // Actualizar un cliente existente
  updateCliente(clientId: number, cliente: Cliente): Observable<Cliente> {
    return this.http.put<Cliente>(
      `${this.baseUrl + this.myApiUrl}/${clientId}`,
      cliente
    ).pipe(
      tap(() => {
        // Invalidar caché específico y listados
        this.cacheService.invalidate(`${this.CACHE_KEY_PREFIX}_${clientId}`);
        this.cacheService.invalidatePattern(`${this.CACHE_KEY_PREFIX}_.*`);
      })
    );
  }

  // Eliminar un cliente
  deleteCliente(clientId: number): Observable<void> {
    // Optimistic update: decrementar contador antes de la respuesta
    this.dataStateService.decrementClientes();
    
    return this.http.delete<void>(
      `${this.baseUrl + this.myApiUrl}/${clientId}`
    ).pipe(
      tap(() => {
        // Invalidar caché
        this.cacheService.invalidate(`${this.CACHE_KEY_PREFIX}_${clientId}`);
        this.cacheService.invalidatePattern(`${this.CACHE_KEY_PREFIX}_.*`);
      }),
      catchError(error => {
        // Revertir optimistic update en caso de error
        this.dataStateService.incrementClientes();
        return throwError(() => error);
      })
    );
  }

  getClientesPaginados(
    pageNumber: number = 1, 
    pageSize: number = APP_CONSTANTS.PAGINATION.DEFAULT_PAGE_SIZE, 
    searchTerm: string = ''
  ): Observable<any> {
    // Validar parámetros
    pageSize = Math.min(pageSize, APP_CONSTANTS.PAGINATION.MAX_PAGE_SIZE);
    
    let params = new HttpParams()
      .set('pageNumber', pageNumber.toString())
      .set('pageSize', pageSize.toString());

    if (searchTerm?.trim()) {
      params = params.set('searchTerm', searchTerm.trim());
    }

    return this.http.get(`${this.baseUrl + this.myApiUrl}/paginados`, { params });
  }

  async getTotalClientes(searchTerm: string = ''): Promise<number> {
    const cacheKey = `${this.CACHE_KEY_PREFIX}_total_${searchTerm}`;
    
    // Intentar obtener del caché primero
    if (this.cacheService.isValid(cacheKey)) {
      const cached = this.cacheService.getValue<number>(cacheKey);
      if (cached !== null) {
        return cached;
      }
    }

    try {
      const response = await this.getClientesPaginados(1, 1, searchTerm).toPromise();
      const total = response.totalRecords;
      
      // Guardar en caché
      this.cacheService.set(cacheKey, total, this.CACHE_DURATION);
      
      // Actualizar estado global si no hay filtro de búsqueda
      if (!searchTerm) {
        this.dataStateService.updateStats({ totalClientes: total });
      }
      
      return total;
    } catch (error) {
      console.error('Error al obtener total de clientes', error);
      return 0;
    }
  }
}
