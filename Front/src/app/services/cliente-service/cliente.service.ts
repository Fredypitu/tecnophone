import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { Cliente } from '../../models/cliente';
import { environment } from 'src/environments/environment';
import { APP_CONSTANTS } from '../../shared/constants/app-constants';

@Injectable({
  providedIn: 'root',
})
export class ClienteService {
  private baseUrl: string;
  private myApiUrl: string;

  constructor(private http: HttpClient) {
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
    try {
      const response = await this.getClientesPaginados(1, 1, searchTerm).toPromise();
      return response.totalRecords;
    } catch (error) {
      console.error('Error al obtener total de clientes', error);
      return 0;
    }
  }
}
