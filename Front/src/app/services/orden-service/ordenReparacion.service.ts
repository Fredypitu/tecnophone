import { HttpClient } from '@angular/common/http';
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

}