import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { Cliente } from '../../models/cliente';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ClienteService {
  private baseUrl: string;
  private myApiUrl: string;

  constructor(private http: HttpClient) {
    this.baseUrl = environment.endpoint;
    this.myApiUrl = '/api/Clientes';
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
    return this.http.post<Cliente>(this.baseUrl + this.myApiUrl, cliente);
  }

  // Actualizar un cliente existente
  updateCliente(clientId: number, cliente: Cliente): Observable<Cliente> {
    return this.http.put<Cliente>(
      `${this.baseUrl + this.myApiUrl}/${clientId}`,
      cliente
    );
  }

  // Eliminar un cliente
  deleteCliente(clientId: number): Observable<void> {
    return this.http.delete<void>(
      `${this.baseUrl + this.myApiUrl}/${clientId}`
    );
  }

  getClientesPaginados(pageNumber: number, pageSize: number, searchTerm: string = ''): Observable<any> {
    let params = new HttpParams()
      .set('pageNumber', pageNumber.toString())
      .set('pageSize', pageSize.toString());

    if (searchTerm) {
      params = params.set('searchTerm', searchTerm);
    }

    return this.http.get(`${this.baseUrl + this.myApiUrl}/paginados`, { params });
  }
}
