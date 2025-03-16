using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Back.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Clientes",
                columns: table => new
                {
                    ClienteId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Nombre = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Apellido = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Telefono = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    Email = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Dni = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    Direccion = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Clientes", x => x.ClienteId);
                });

            migrationBuilder.CreateTable(
                name: "OrdenesDeReparacion",
                columns: table => new
                {
                    OrdenDeReparacionId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    FechaIngreso = table.Column<DateTime>(type: "datetime2", nullable: false),
                    FechaEgreso = table.Column<DateTime>(type: "datetime2", nullable: true),
                    Precio = table.Column<double>(type: "float", nullable: false),
                    Estado = table.Column<int>(type: "int", nullable: false),
                    DetalleReparacion = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Presupuesto = table.Column<double>(type: "float", nullable: false),
                    Seña = table.Column<double>(type: "float", nullable: false),
                    Proveedor = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CostoRepuesto = table.Column<double>(type: "float", nullable: false),
                    ClienteId = table.Column<int>(type: "int", nullable: false),
                    TipoDeOrden = table.Column<int>(type: "int", nullable: false),
                    Empresa = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Chip = table.Column<bool>(type: "bit", nullable: true),
                    TarjetaSD = table.Column<bool>(type: "bit", nullable: true),
                    DiagnosticoCelular = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Pin = table.Column<int>(type: "int", nullable: true),
                    Patron = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    NombreMarcaCelular = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    NombreModeloCelular = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    VersionCelular = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Enciende = table.Column<bool>(type: "bit", nullable: true),
                    DiagnosticoPc = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    NombreMarcaPc = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    NombreModeloPc = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    VersionPc = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_OrdenesDeReparacion", x => x.OrdenDeReparacionId);
                    table.ForeignKey(
                        name: "FK_OrdenesDeReparacion_Clientes_ClienteId",
                        column: x => x.ClienteId,
                        principalTable: "Clientes",
                        principalColumn: "ClienteId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_OrdenesDeReparacion_ClienteId",
                table: "OrdenesDeReparacion",
                column: "ClienteId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "OrdenesDeReparacion");

            migrationBuilder.DropTable(
                name: "Clientes");
        }
    }
}
