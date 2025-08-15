import { Injectable } from '@angular/core';
import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import { OrdenReparacion } from 'src/app/models/ordenReparacion';
import { saveAs } from 'file-saver';

(pdfMake as any).vfs = pdfFonts.vfs;

export interface PrintOptions {
  logoBase64?: string;         // 'data:image/png;base64,...'
  backgroundBase64?: string;   // 'data:image/png;base64,...'
  hideZero?: boolean;          // si true oculta valores numéricos igual a 0
}

@Injectable({
  providedIn: 'root'
})
export class OrdenPdfService {

  constructor() { }

  imprimirOrden(orden: OrdenReparacion, opts?: PrintOptions): void {
    opts = opts || {};

    // --- Helpers ---
    const formatearFecha = (fechaStr?: string | Date): string | null => {
      if (!fechaStr) return null;
      const fecha = new Date(fechaStr);
      if (isNaN(fecha.getTime())) return null;
      const dia = String(fecha.getDate()).padStart(2, '0');
      const mes = String(fecha.getMonth() + 1).padStart(2, '0');
      const anio = fecha.getFullYear();
      return `${dia}-${mes}-${anio}`;
    };

    const isEmpty = (v: any) => v === null || v === undefined || v === '' || v === 'null';

    // si hideZero = true, también consideramos 0 como vacío
    const isMissing = (v: any) => {
      if (opts!.hideZero && typeof v === 'number' && v === 0) return true;
      return isEmpty(v);
    };

    // obtiene la primera propiedad definida entre varios nombres (fallbacks)
    const getProp = (obj: any, ...names: string[]) => {
      for (const n of names) {
        if (obj && obj[n] !== undefined && obj[n] !== null) return obj[n];
      }
      return undefined;
    };

    // crea celda solo si existe
    const campoSiExiste = (titulo: string, valor: any, formato?: (v: any) => string) => {
      if (isMissing(valor)) return null;
      if (typeof valor === 'boolean') return { text: `${titulo}: ${valor ? 'Sí' : 'No'}`, margin: [0, 2, 0, 2] };
      let out = valor;
      if (formato) out = formato(valor);
      return { text: `${titulo}: ${out}`, margin: [0, 2, 0, 2] };
    };

    const formatCurrency = (v: any) => {
      if (typeof v === 'number') return `$${v}`;
      // intentar parsear
      const n = Number(v);
      return isNaN(n) ? `${v}` : `$${n}`;
    };

    // --- Determinar si es celular ---
    const esCelular = (orden as any).tipoDeOrden === 1 ||
                      (orden as any).tipoOrden && String((orden as any).tipoOrden).toLowerCase().includes('celular');

    // --- Campos comunes ---
    const fechaFormateada = formatearFecha(getProp(orden, 'fechaIngreso', 'fecha', 'fecha_ingreso'));
    const camposComunes = [
      campoSiExiste('N° Orden', getProp(orden, 'ordenDeReparacionId', 'id', 'ordenId')),
      campoSiExiste('Fecha de Ingreso', fechaFormateada),
      campoSiExiste('Precio', getProp(orden, 'precio'), formatCurrency),
      campoSiExiste('Presupuesto', getProp(orden, 'presupuesto'), formatCurrency),
      campoSiExiste('Seña', getProp(orden, 'senia', 'seña', 'señaImporte'), formatCurrency)
    ].filter(Boolean) as any[];

    // --- Campos específicos ---
    let camposEspecificos: any[] = [];
    let diagnosticoText: string | null = null;

    if (esCelular) {
      const marca = getProp(orden, 'nombreMarcaCelular', 'marcaCelular', 'marca');
      const modelo = getProp(orden, 'nombreModeloCelular', 'modeloCelular', 'modelo');
      const version = getProp(orden, 'versionCelular', 'version');
      const empresa = getProp(orden, 'empresa');
      const enciende = getProp(orden, 'enciende');
      const chip = getProp(orden, 'chip');
      const sd = getProp(orden, 'tarjetaSD', 'tarjetaSd', 'sd');

      camposEspecificos = [
        campoSiExiste('Marca', marca),
        campoSiExiste('Modelo', modelo),
        campoSiExiste('Versión', version),
        campoSiExiste('Empresa', empresa),
        campoSiExiste('Enciende', enciende),
        campoSiExiste('Chip', chip),
        campoSiExiste('Tarjeta SD', sd)
      ].filter(Boolean) as any[];

      diagnosticoText = getProp(orden, 'diagnosticoCelular', 'diagnostico');
    } else {
      const marcaPc = getProp(orden, 'nombreMarcaPc', 'marcaPC', 'marcaPc', 'marca');
      const modeloPc = getProp(orden, 'nombreModeloPc', 'modeloPC', 'modeloPc', 'modelo');
      const versionPc = getProp(orden, 'versionPc', 'versionPC', 'version');

      camposEspecificos = [
        campoSiExiste('Marca', marcaPc),
        campoSiExiste('Modelo', modeloPc),
        campoSiExiste('Versión', versionPc)
      ].filter(Boolean) as any[];

      diagnosticoText = getProp(orden, 'diagnosticoPc', 'diagnostico');
    }

    // --- Armar tabla 3 columnas (cada fila 3 celdas) ---
    const todosCampos = [...camposComunes, ...camposEspecificos];
    const filasCampos: any[] = [];
    for (let i = 0; i < todosCampos.length; i += 3) {
      const slice = todosCampos.slice(i, i + 3).map(c => c ?? { text: '' });
      while (slice.length < 3) slice.push({ text: '' });
      filasCampos.push(slice);
    }
    // Si no hay campos, añadimos una fila vacía para mantener estructura
    if (filasCampos.length === 0) filasCampos.push([{ text: '' }, { text: '' }, { text: '' }]);

    const tablaCampos = {
      table: {
        widths: ['33%', '33%', '34%'], // porcentajes para evitar overflow
        body: filasCampos
      },
      layout: 'noBorders',
      margin: [0, 4, 0, 8]
    };

    // Diagnóstico: siempre en bloque separado, full width, con wrap
    const tablaDiagnostico = !isMissing(diagnosticoText) ? {
      table: {
        widths: ['*'],
        body: [
          [{
            text: [{ text: 'Diagnóstico:', bold: true }, '\n', String(diagnosticoText)],
            margin: [0, 6, 0, 2],
            // si el texto es muy largo pdfmake hace wrap automáticamente si hay espacios
            // si el usuario tuviera una línea sin espacios extrema, considera insertar soft hyphens o dividir el texto
          }]
        ]
      },
      layout: 'noBorders',
      margin: [0, 0, 0, 4]
    } : null;

    // --- Sección (Original / Duplicado) con borde ---
   const crearSeccion = (titulo: string, orden: OrdenReparacion) => {
    // Funciones helpers iguales que antes
    const formatearFecha = (fechaStr?: string | Date): string | null => {
      if (!fechaStr) return null;
      const fecha = new Date(fechaStr);
      if (isNaN(fecha.getTime())) return null;
      const dia = String(fecha.getDate()).padStart(2, '0');
      const mes = String(fecha.getMonth() + 1).padStart(2, '0');
      const anio = fecha.getFullYear();
      return `${dia}-${mes}-${anio}`;
    };

    const isEmpty = (v: any) => v === null || v === undefined || v === '' || v === 'null';
    const isMissing = (v: any) => {
      if (opts!.hideZero && typeof v === 'number' && v === 0) return true;
      return isEmpty(v);
    };
    const getProp = (obj: any, ...names: string[]) => {
      for (const n of names) {
        if (obj && obj[n] !== undefined && obj[n] !== null) return obj[n];
      }
      return undefined;
    };
    const campoSiExiste = (titulo: string, valor: any, formato?: (v: any) => string) => {
      if (isMissing(valor)) return null;
      if (typeof valor === 'boolean') return { text: `${titulo}: ${valor ? 'Sí' : 'No'}`, margin: [0, 2, 0, 2] };
      let out = valor;
      if (formato) out = formato(valor);
      return { text: `${titulo}: ${out}`, margin: [0, 2, 0, 2] };
    };
    const formatCurrency = (v: any) => {
      if (typeof v === 'number') return `$${v}`;
      const n = Number(v);
      return isNaN(n) ? `${v}` : `$${n}`;
    };

    // Determinar si es celular
    const esCelular = (orden as any).tipoDeOrden === 1 ||
                      (orden as any).tipoOrden && String((orden as any).tipoOrden).toLowerCase().includes('celular');

    // Campos comunes
    const fechaFormateada = formatearFecha(getProp(orden, 'fechaIngreso', 'fecha', 'fecha_ingreso'));
    const camposComunes = [
      campoSiExiste('N° Orden', getProp(orden, 'ordenDeReparacionId', 'id', 'ordenId')),
      campoSiExiste('Fecha de Ingreso', fechaFormateada),
      campoSiExiste('Precio', getProp(orden, 'precio'), formatCurrency),
      campoSiExiste('Presupuesto', getProp(orden, 'presupuesto'), formatCurrency),
      campoSiExiste('Seña', getProp(orden, 'senia', 'seña', 'señaImporte'), formatCurrency)
    ].filter(Boolean) as any[];

    // Campos específicos y diagnóstico
    let camposEspecificos: any[] = [];
    let diagnosticoText: string | null = null;

    if (esCelular) {
      const marca = getProp(orden, 'nombreMarcaCelular', 'marcaCelular', 'marca');
      const modelo = getProp(orden, 'nombreModeloCelular', 'modeloCelular', 'modelo');
      const version = getProp(orden, 'versionCelular', 'version');
      const empresa = getProp(orden, 'empresa');
      const enciende = getProp(orden, 'enciende');
      const chip = getProp(orden, 'chip');
      const sd = getProp(orden, 'tarjetaSD', 'tarjetaSd', 'sd');

      camposEspecificos = [
        campoSiExiste('Marca', marca),
        campoSiExiste('Modelo', modelo),
        campoSiExiste('Versión', version),
        campoSiExiste('Empresa', empresa),
        campoSiExiste('Enciende', enciende),
        campoSiExiste('Chip', chip),
        campoSiExiste('Tarjeta SD', sd)
      ].filter(Boolean) as any[];

      diagnosticoText = getProp(orden, 'diagnosticoCelular', 'diagnostico');
    } else {
      const marcaPc = getProp(orden, 'nombreMarcaPc', 'marcaPC', 'marcaPc', 'marca');
      const modeloPc = getProp(orden, 'nombreModeloPc', 'modeloPC', 'modeloPc', 'modelo');
      const versionPc = getProp(orden, 'versionPc', 'versionPC', 'version');

      camposEspecificos = [
        campoSiExiste('Marca', marcaPc),
        campoSiExiste('Modelo', modeloPc),
        campoSiExiste('Versión', versionPc)
      ].filter(Boolean) as any[];

      diagnosticoText = getProp(orden, 'diagnosticoPc', 'diagnostico');
    }

    // Construir filas de tabla en grupos de 3 columnas
    const todosCampos = [...camposComunes, ...camposEspecificos];
    const filasCampos: any[] = [];
    for (let i = 0; i < todosCampos.length; i += 3) {
      const slice = todosCampos.slice(i, i + 3).map(c => c ?? { text: '' });
      while (slice.length < 3) slice.push({ text: '' });
      filasCampos.push(slice);
    }
    if (filasCampos.length === 0) filasCampos.push([{ text: '' }, { text: '' }, { text: '' }]);

    const tablaCamposLocal = {
      table: {
        widths: ['33%', '33%', '34%'],
        body: filasCampos
      },
      layout: 'noBorders',
      margin: [0, 4, 0, 8]
    };

    const tablaDiagnosticoLocal = !isMissing(diagnosticoText) ? {
      table: {
        widths: ['*'],
        body: [
          [{
            text: [{ text: 'Diagnóstico:', bold: true }, '\n', String(diagnosticoText)],
            margin: [0, 6, 0, 2],
          }]
        ]
      },
      layout: 'noBorders',
      margin: [0, 0, 0, 4]
    } : null;

    const textoImportante = {
      text: `Importante: Para retirar el producto deberá presentar este comprobante. 
  Transcurrido los 15 días a partir de la fecha de recepción del producto, la empresa facturará al cliente un cargo diario por depósito. 
  Si el producto no fuera retirado dentro del plazo de 10 días a partir de la fecha de recepción del mismo por parte de la empresa, será considerado abandono en los términos de los artículos 2375/2525/2524 del código civil, quedando la empresa facultada a darle el destino que considere pertinente sin necesidad de informar previamente al cliente. 
  Las señas tomadas tendrán una vigencia de 15 días de la fecha, sin derecho a reclamo ni reintegro.`,
      margin: [0, 8, 0, 0],
      fontSize: 8
    };

    return {
      table: {
        widths: ['*'],
        body: [[
          {
            stack: [
              { text: titulo, style: 'header', alignment: 'center', margin: [0, 6, 0, 8] },
              ...(opts!.logoBase64 ? [{ image: 'logo', width: 60, alignment: 'center', margin: [0, 0, 0, 6] }] : []),
              tablaCamposLocal,
              ...(tablaDiagnosticoLocal ? [tablaDiagnosticoLocal] : []),
              textoImportante
            ],
            margin: [8, 8, 8, 8]
          }
        ]]
      },
      layout: {
        hLineWidth: () => 1,
        vLineWidth: () => 1,
        hLineColor: () => 'black',
        vLineColor: () => 'black',
        paddingLeft: () => 8,
        paddingRight: () => 8,
        paddingTop: () => 8,
        paddingBottom: () => 8
      },
      margin: [0, 0, 0, 8]
    };
  };

    // --- docDefinition final ---
    const docDefinition: any = {
      pageSize: 'A4',
      pageMargins: [40, 40, 40, 40],
      content: [
        crearSeccion('TecnoPhone - San Martin 781 - Cel: 3442485405', orden),
        { text: '\n' },
        crearSeccion('Duplicado', orden),
      ],
      styles: {
        header: { fontSize: 14, bold: true },
        normal: { fontSize: 10 }
      },
      defaultStyle: {
        fontSize: 10
      },
      images: {
        ...(opts.logoBase64 ? { logo: opts.logoBase64 } : {}),
        ...(opts.backgroundBase64 ? { bg: opts.backgroundBase64 } : {})
      }
    };
    const imgWidth = 590;
    const imgHeight = 600;
    if (opts.backgroundBase64) {
      docDefinition.background = (currentPage: number, pageSize: any) => {
        return {
          image: 'bg',
          width: imgWidth,
          height: imgHeight,
          opacity: 0.2
        };
      };
    }

    const nombreArchivo = `orden-n${orden.ordenDeReparacionId || orden.ordenDeReparacionId }.pdf`;
    const pdfDocGenerator = (pdfMake as any).createPdf(docDefinition);

    pdfDocGenerator.getBlob((blob: Blob) => {
      saveAs(blob, nombreArchivo);
    });
  }}
