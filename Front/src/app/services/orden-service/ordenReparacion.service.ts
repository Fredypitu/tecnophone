import { OrdenReparacion } from 'src/app/models/ordenReparacion';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { APP_CONSTANTS } from 'src/app/shared/constants/app-constants';

@Injectable({
  providedIn: 'root'
})
export class OrdenReparacionService {
  private baseUrl: string;
  private myApiUrl: string;
  
  constructor(private http: HttpClient) {
    this.baseUrl = environment.endpoint;
    this.myApiUrl = APP_CONSTANTS.API_ENDPOINTS.ORDENES;
  }

    // Crear un nueva orden
  addOrdenReparacion(ordenReparacion: OrdenReparacion): Observable<OrdenReparacion> {
      return this.http.post<OrdenReparacion>(this.baseUrl + this.myApiUrl, ordenReparacion)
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

    const payload = {
      ordenDeReparacionId: ordenData.ordenDeReparacionId,
      clienteId: ordenData.clienteId,
      fechaIngreso: ordenData.fechaIngreso,
      fechaEgreso: ordenData.fechaEgreso,
      estado: Number(ordenData.estado),
      precio: ordenData.precio,
      presupuesto: ordenData.presupuesto,
      senia: ordenData.senia,
      detalleReparacion: ordenData.detalleReparacion,
      tipoDeOrden: tipoDeOrden,

      // Campos específicos del tipo, añadidos condicionalmente
      ...(tipoDeOrden === 1 ? { // Celular
        nombreMarcaCelular: ordenData.marcaCelular,
        nombreModeloCelular: ordenData.modeloCelular,
        versionCelular: ordenData.versionCelular,
        empresa: ordenData.empresa,
        enciende: ordenData.enciende,
        chip: ordenData.chip,
        tarjetaSD: ordenData.tarjetaSD,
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
    return this.http.put(updateUrl, payload);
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
    try {
      const response = await this.getOrdenesPaginados(1, 1, searchTerm).toPromise();
      return response.totalRecords;
    } catch (error) {
      console.error('Error al obtener total de órdenes', error);
      return 0;
    }
  }

}