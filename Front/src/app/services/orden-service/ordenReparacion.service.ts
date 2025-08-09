import { OrdenReparacion } from './../../models/ordenReparacion';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class OrdenReparacionService {
  private baseUrl: string;
  private myApiUrl: string;
  
  constructor(private http: HttpClient) {
    this.baseUrl = environment.endpoint;
    this.myApiUrl = '/api/OrdenDeReparacion';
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
    updateOrdenReparacion(ordenReparacionId: number, ordenData: any, tipoDeOrden: '1' | '2'): Observable<any> {
    const endpointSuffix = tipoDeOrden === '1' ? 'celular' : 'pc';
    const updateUrl = `${this.baseUrl}${this.myApiUrl}/${endpointSuffix}/${ordenReparacionId}`;

    const payload = {
      ordenDeReparacionId: ordenData.ordenDeReparacionId,
      clienteId: ordenData.clienteId,
      fechaIngreso: ordenData.fechaIngreso,
      fechaEgreso: ordenData.fechaEgreso,
      estado: Number(ordenData.estado),
      precio: ordenData.precio,
      presupuesto: ordenData.presupuesto,
      seña: ordenData.seña,
      detalleReparacion: ordenData.detalleReparacion,
      tipoDeOrden: tipoDeOrden,

      // Campos específicos del tipo, añadidos condicionalmente
      ...(tipoDeOrden === '1' ? { // Celular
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
        diagnosticoPc: ordenData.diagnosticoPC,
      })
    };
    return this.http.put(updateUrl, payload);
  }

  getOrdenesPaginados(pageNumber: number, pageSize: number,  searchTerm:  string = ''): Observable<any> {
    let params = new HttpParams()
      .set('pageNumber', pageNumber.toString())
      .set('pageSize', pageSize.toString());

    if (searchTerm) {
      params = params.set('searchTerm', searchTerm);
    }

    return this.http.get(`${this.baseUrl+this.myApiUrl}/paginados`, { params });
  }
}