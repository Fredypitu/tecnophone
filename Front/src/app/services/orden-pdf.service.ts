import { Injectable } from '@angular/core';
import { OrdenReparacion } from 'src/app/models/ordenReparacion';
import { ThemeService } from './theme/theme.service';
import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';

// Configurar fuentes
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

  constructor(private themeService: ThemeService) { }

  imprimirOrden(orden: OrdenReparacion, opts?: PrintOptions): void {
    opts = opts || {};

    // Detectar tema actual para adaptar colores
    const isDarkMode = this.themeService.isDarkMode();
    const themeColors = this.getThemeColors(isDarkMode);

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

    const crearSeccion = (titulo: string, ordenLocal: OrdenReparacion) => {
      const esCelular = (ordenLocal as any).tipoDeOrden === 1 ||
                        (ordenLocal as any).tipoOrden && String((ordenLocal as any).tipoOrden).toLowerCase().includes('celular');

      // Campos comunes
      const fechaFormateada = formatearFecha(getProp(ordenLocal, 'fechaIngreso', 'fecha', 'fecha_ingreso'));
      const camposComunes = [
        campoSiExiste('N° Orden', getProp(ordenLocal, 'ordenDeReparacionId', 'id', 'ordenId')),
        campoSiExiste('Fecha de Ingreso', fechaFormateada),
        campoSiExiste('Precio', getProp(ordenLocal, 'precio'), formatCurrency),
        campoSiExiste('Presupuesto', getProp(ordenLocal, 'presupuesto'), formatCurrency),
        campoSiExiste('Seña', getProp(ordenLocal, 'senia', 'seña', 'señaImporte'), formatCurrency)
      ].filter(Boolean) as any[];

      // Campos específicos y diagnóstico
      let camposEspecificos: any[] = [];
      let diagnosticoText: string | null = null;

      if (esCelular) {
        const marca = getProp(ordenLocal, 'nombreMarcaCelular', 'marcaCelular', 'marca');
        const modelo = getProp(ordenLocal, 'nombreModeloCelular', 'modeloCelular', 'modelo');
        const version = getProp(ordenLocal, 'versionCelular', 'version');
        const empresa = getProp(ordenLocal, 'empresa');
        const enciende = getProp(ordenLocal, 'enciende');
        const chip = getProp(ordenLocal, 'chip');
        const sd = getProp(ordenLocal, 'tarjetaSD', 'tarjetaSd', 'sd');

        camposEspecificos = [
          campoSiExiste('Marca', marca),
          campoSiExiste('Modelo', modelo),
          campoSiExiste('Versión', version),
          campoSiExiste('Empresa', empresa),
          campoSiExiste('Enciende', enciende),
          campoSiExiste('Chip', chip),
          campoSiExiste('Tarjeta SD', sd)
        ].filter(Boolean) as any[];

        diagnosticoText = getProp(ordenLocal, 'diagnosticoCelular', 'diagnostico');
      } else {
        const marcaPc = getProp(ordenLocal, 'nombreMarcaPc', 'marcaPC', 'marcaPc', 'marca');
        const modeloPc = getProp(ordenLocal, 'nombreModeloPc', 'modeloPC', 'modeloPc', 'modelo');
        const versionPc = getProp(ordenLocal, 'versionPc', 'versionPC', 'version');

        camposEspecificos = [
          campoSiExiste('Marca', marcaPc),
          campoSiExiste('Modelo', modeloPc),
          campoSiExiste('Versión', versionPc)
        ].filter(Boolean) as any[];

        diagnosticoText = getProp(ordenLocal, 'diagnosticoPc', 'diagnostico');
      }

      // Construir filas en tabla de 3 columnas
      const todosCampos = [...camposComunes, ...camposEspecificos];
      const filasCampos: any[] = [];
      for (let i = 0; i < todosCampos.length; i += 3) {
        const slice = todosCampos.slice(i, i + 3).map(c => c ?? { text: '' });
        while (slice.length < 3) slice.push({ text: '' });
        filasCampos.push(slice);
      }
      if (filasCampos.length === 0) filasCampos.push([{ text: '' }, { text: '' }, { text: '' }]);

      const tablaCampos = { table: { widths: ['33%', '33%', '34%'], body: filasCampos }, layout: 'noBorders', margin: [0, 4, 0, 8] };

      const tablaDiagnostico = !isMissing(diagnosticoText) ? {
        table: { widths: ['*'], body: [[{ text: [{ text: 'Diagnóstico:', bold: true }, '\n', String(diagnosticoText)], margin: [0, 6, 0, 2], fontSize: 10, noWrap: false, preserveLeadingSpaces: true }]] },
        layout: 'noBorders',
        margin: [0, 0, 0, 4]
      } : null;

      const textoImportante = {
        text: `Importante: Para retirar el producto deberá presentar este comprobante. 
Transcurrido los 15 días a partir de la fecha de recepción del producto, la empresa facturará al cliente un cargo diario por depósito. 
Si el producto no fuera retirado dentro del plazo de 10 días a partir de la fecha de recepción del mismo, será considerado abandono según el código civil, quedando la empresa facultada a darle el destino que considere pertinente.`,
        margin: [0, 8, 0, 0],
        fontSize: 8
      };

      return {
        table: { widths: ['*'], body: [[
          { stack: [
              { text: titulo, style: 'header', alignment: 'center', margin: [0, 6, 0, 8] },
              ...(opts!.logoBase64 ? [{ image: 'logo', width: 60, alignment: 'center', margin: [0, 0, 0, 6] }] : []),
              tablaCampos,
              ...(tablaDiagnostico ? [tablaDiagnostico] : []),
              textoImportante
            ],
            margin: [8, 8, 8, 8]
          }
        ]]},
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
        crearSeccion('Duplicado', orden)
      ],
      styles: { header: { fontSize: 14, bold: true }, normal: { fontSize: 10 } },
      defaultStyle: { fontSize: 10 },
      images: {
        ...(opts.logoBase64 ? { logo: opts.logoBase64 } : {}),
        ...(opts.backgroundBase64 ? { bg: opts.backgroundBase64 } : {})
      }
    };

    if (opts.backgroundBase64) {
      docDefinition.background = (currentPage: number, pageSize: any) => ({
        image: 'bg',
        width: 590,
        height: 600,
        opacity: 0.2
      });
    }

    // Aplicar colores del tema
    this.applyThemeColors(docDefinition, themeColors);

    const nombreArchivo = `orden-n${orden.ordenDeReparacionId || orden.ordenDeReparacionId}.pdf`;
    const pdfDocGenerator = (pdfMake as any).createPdf(docDefinition);

    // --- Abrir en pestaña y descargar ---
    pdfDocGenerator.getBlob((blob: Blob) => {
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank'); // abrir en nueva pestaña
      const a = document.createElement('a');
      a.href = url;
      a.download = nombreArchivo;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  private getThemeColors(isDarkMode: boolean) {
    return {
      background: isDarkMode ? '#1f2937' : '#ffffff',
      text: isDarkMode ? '#f9fafb' : '#111827',
      border: isDarkMode ? '#4b5563' : '#e5e7eb',
      header: isDarkMode ? '#374151' : '#f3f4f6',
      accent: isDarkMode ? '#3b82f6' : '#2563eb'
    };
  }

  private applyThemeColors(docDefinition: any, colors: any): void {
    // Aplicar colores del tema al documento
    if (docDefinition.styles) {
      docDefinition.styles.header = {
        ...docDefinition.styles.header,
        color: colors.text
      };
    }
    
    // Aplicar color de fondo si es modo oscuro
    if (colors.background !== '#ffffff') {
      docDefinition.pageMargins = [40, 40, 40, 40];
      docDefinition.background = {
        color: colors.background
      };
    }
  }
}


