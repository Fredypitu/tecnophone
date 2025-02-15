export class Cliente {
    clienteId:number;
    dni:string;
    nombre:string;
    apellido:string;
    telefono:string;
    direccion:string;
    email:string;

    constructor(clienteId:number, dni: string, nombre: string, apellido: string, telefono: string, direccion: string,  email: string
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


