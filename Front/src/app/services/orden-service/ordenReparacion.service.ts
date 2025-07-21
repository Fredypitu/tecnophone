import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { OrdenReparacion } from 'src/app/models/ordenReparacion';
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

    // Obtener todas las ordenes
  getOrdenesAll(): Observable<OrdenReparacion[]> {
    return this.http.get<OrdenReparacion[]>(this.baseUrl+this.myApiUrl);
  }

  // Actualizar un cliente existente
  updateOrdenReparacion(ordenReparacionId: number, orden: OrdenReparacion): Observable<OrdenReparacion> {
    debugger
    return this.http.put<OrdenReparacion>(`${this.baseUrl+this.myApiUrl}/${ordenReparacionId}`, orden);
  }

    getOrdenesPaginados(pageNumber: number, pageSize: number): Observable<any> {
      const params = new HttpParams()
        .set('pageNumber', pageNumber.toString())
        .set('pageSize', pageSize.toString());
  
      return this.http.get(`${this.baseUrl+this.myApiUrl}/paginados`, { params });
    }
}