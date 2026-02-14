import { OrdenReparacion } from 'src/app/models/ordenReparacion';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';
import { APP_CONSTANTS } from 'src/app/shared/constants/app-constants';
import { CacheService } from '../cache/cache.service';
import { DataStateService } from '../data-state/data-state.service';

@Injectable({
  providedIn: 'root'
})
export class OrdenReparacionService {
  private baseUrl: string;
  private myApiUrl: string;
  private readonly CACHE_KEY_PREFIX = 'ordenes';
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutos
  
  constructor(
    private http: HttpClient,
    private cacheService: CacheService,
    private dataStateService: DataStateService
  ) {
    this.baseUrl = environment.endpoint;
    this.myApiUrl = APP_CONSTANTS.API_ENDPOINTS.ORDENES;
  }

    // Crear un nueva orden
  addOrdenReparacion(ordenReparacion: OrdenReparacion): Observable<OrdenReparacion> {
    // Optimistic update: incrementar contador antes de la respuesta
    this.dataStateService.incrementOrdenes();
    
    return this.http.post<OrdenReparacion>(this.baseUrl + this.myApiUrl, ordenReparacion).pipe(
      tap(() => {
        // Invalidar caché de listados
        this.cacheService.invalidatePattern(`${this.CACHE_KEY_PREFIX}_.*`);
      }),
      catchError(error => {
        // Revertir optimistic update en caso de error
        this.dataStateService.decrementOrdenes();
        return throwError(() => error);
      })
    );
  }

  // Obtener un orden por ID
  getOrdenById(ordenReparacionId: number): Observable<OrdenReparacion> {
    return this.http.get<OrdenReparacion>(
      `${this.baseUrl + this.myApiUrl}/${ordenReparacionId}`
    );
  }

    // Obtener todas las ordenes
  getOrdenesAll(): Observable<OrdenReparacion[]> {
    return this.http.get<OrdenReparacion[]>(this.baseUrl+this.myApiUrl);
  }

  // Actualizar un orden existente
  updateOrdenReparacion(ordenReparacionId: number, ordenData: any, tipoDeOrden: 1 | 2): Observable<any> {
    const endpointSuffix = tipoDeOrden === 1 ? 'celular' : 'pc';
    const updateUrl = `${this.baseUrl}${this.myApiUrl}/${endpointSuffix}/${ordenReparacionId}`;

    // Formatear fechas correctamente
    let fechaEgresoFormateada = null;
    if (ordenData.fechaEgreso) {
      const fecha = new Date(ordenData.fechaEgreso);
      fechaEgresoFormateada = fecha.toISOString();
    }

    const payload = {
      ordenDeReparacionId: ordenData.ordenDeReparacionId,
      clienteId: ordenData.clienteId,
      fechaIngreso: new Date(ordenData.fechaIngreso).toISOString(),
      fechaEgreso: fechaEgresoFormateada,
      estado: Number(ordenData.estado),
      precio: ordenData.precio ? Number(ordenData.precio) : null,
      presupuesto: ordenData.presupuesto ? Number(ordenData.presupuesto) : null,
      senia: ordenData.senia ? Number(ordenData.senia) : null,
      detalleReparacion: ordenData.detalleReparacion,
      tipoDeOrden: tipoDeOrden,

      // Campos específicos del tipo, añadidos condicionalmente
      ...(tipoDeOrden === 1 ? { // Celular
        nombreMarcaCelular: ordenData.marcaCelular,
        nombreModeloCelular: ordenData.modeloCelular,
        versionCelular: ordenData.versionCelular,
        empresa: ordenData.empresa,
        enciende: Boolean(ordenData.enciende),
        chip: Boolean(ordenData.chip),
        tarjetaSD: Boolean(ordenData.tarjetaSD),
        pin: ordenData.pin,
        patron: ordenData.patron,
        diagnosticoCelular: ordenData.diagnosticoCelular,
      } : { // PC
        nombreMarcaPc: ordenData.marcaPC,
        nombreModeloPc: ordenData.modeloPC,
        versionPc: ordenData.versionPC,
        diagnosticoPc: ordenData.diagnosticoPc,
      })
    };
    
    console.log('Payload enviado al backend:', payload);
    return this.http.put(updateUrl, payload).pipe(
      tap(() => {
        // Invalidar caché específico y listados
        this.cacheService.invalidate(`${this.CACHE_KEY_PREFIX}_${ordenReparacionId}`);
        this.cacheService.invalidatePattern(`${this.CACHE_KEY_PREFIX}_.*`);
      })
    );
  }

  getOrdenesPaginados(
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

    return this.http.get(`${this.baseUrl+this.myApiUrl}/paginados`, { params });
  }

  async getTotalOrdenes(searchTerm: string = ''): Promise<number> {
    const cacheKey = `${this.CACHE_KEY_PREFIX}_total_${searchTerm}`;
    
    // Intentar obtener del caché primero
    if (this.cacheService.isValid(cacheKey)) {
      const cached = this.cacheService.getValue<number>(cacheKey);
      if (cached !== null) {
        return cached;
      }
    }

    try {
      const response = await this.getOrdenesPaginados(1, 1, searchTerm).toPromise();
      const total = response.totalRecords;
      
      // Guardar en caché
      this.cacheService.set(cacheKey, total, this.CACHE_DURATION);
      
      // Actualizar estado global si no hay filtro de búsqueda
      if (!searchTerm) {
        this.dataStateService.updateStats({ totalOrdenes: total });
      }
      
      return total;
    } catch (error) {
      console.error('Error al obtener total de órdenes', error);
      return 0;
    }
  }

}