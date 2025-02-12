export class Cliente {
    clienteId?:string;
    dni:string;
    nombre:string;
    apellido:string;
    telefono:string;
    direccion:string;
    email:string;

    constructor(clienteId:string, dni: string, nombre: string, apellido: string, telefono: string, direccion: string,  email: string
      ) {
        this.clienteId = clienteId;
        this.dni = dni;
        this.nombre = nombre;
        this.apellido = apellido;
        this.telefono = telefono;
        this.direccion = direccion;
        this.email = email;
    }
}


