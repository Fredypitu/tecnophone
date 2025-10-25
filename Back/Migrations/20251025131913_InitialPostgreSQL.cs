using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Back.Migrations
{
    /// <inheritdoc />
    public partial class InitialPostgreSQL : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Clientes",
                columns: table => new
                {
                    ClienteId = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Nombre = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    Apellido = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    Telefono = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    Email = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    Dni = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    Direccion = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Clientes", x => x.ClienteId);
                });

            migrationBuilder.CreateTable(
                name: "OrdenesDeReparacion",
                columns: table => new
                {
                    OrdenDeReparacionId = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    FechaIngreso = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    FechaEgreso = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    Estado = table.Column<string>(type: "text", nullable: false),
                    TipoDeOrden = table.Column<string>(type: "text", nullable: false),
                    Precio = table.Column<double>(type: "double precision", nullable: true),
                    DetalleReparacion = table.Column<string>(type: "text", nullable: true),
                    Presupuesto = table.Column<double>(type: "double precision", nullable: true),
                    Senia = table.Column<double>(type: "double precision", nullable: true),
                    Proveedor = table.Column<string>(type: "text", nullable: true),
                    CostoRepuesto = table.Column<double>(type: "double precision", nullable: false),
                    ClienteId = table.Column<int>(type: "integer", nullable: false),
                    NombreMarcaCelular = table.Column<string>(type: "text", nullable: true),
                    NombreModeloCelular = table.Column<string>(type: "text", nullable: true),
                    VersionCelular = table.Column<string>(type: "text", nullable: true),
                    Empresa = table.Column<string>(type: "text", nullable: true),
                    Pin = table.Column<string>(type: "text", nullable: true),
                    Patron = table.Column<string>(type: "text", nullable: true),
                    Enciende = table.Column<bool>(type: "boolean", nullable: true),
                    Chip = table.Column<bool>(type: "boolean", nullable: true),
                    TarjetaSD = table.Column<bool>(type: "boolean", nullable: true),
                    DiagnosticoCelular = table.Column<string>(type: "text", nullable: true),
                    DiagnosticoPc = table.Column<string>(type: "text", nullable: true),
                    NombreMarcaPc = table.Column<string>(type: "text", nullable: true),
                    NombreModeloPc = table.Column<string>(type: "text", nullable: true),
                    VersionPc = table.Column<string>(type: "text", nullable: true)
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
