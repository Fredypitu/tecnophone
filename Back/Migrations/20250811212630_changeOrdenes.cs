using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Back.Migrations
{
    /// <inheritdoc />
    public partial class changeOrdenes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Seña",
                table: "OrdenesDeReparacion");

            migrationBuilder.AlterColumn<double>(
                name: "Presupuesto",
                table: "OrdenesDeReparacion",
                type: "float",
                nullable: false,
                defaultValue: 0.0,
                oldClrType: typeof(double),
                oldType: "float",
                oldNullable: true);

            migrationBuilder.AlterColumn<double>(
                name: "CostoRepuesto",
                table: "OrdenesDeReparacion",
                type: "float",
                nullable: false,
                defaultValue: 0.0,
                oldClrType: typeof(double),
                oldType: "float",
                oldNullable: true);

            migrationBuilder.AddColumn<double>(
                name: "Senia",
                table: "OrdenesDeReparacion",
                type: "float",
                nullable: false,
                defaultValue: 0.0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Senia",
                table: "OrdenesDeReparacion");

            migrationBuilder.AlterColumn<double>(
                name: "Presupuesto",
                table: "OrdenesDeReparacion",
                type: "float",
                nullable: true,
                oldClrType: typeof(double),
                oldType: "float");

            migrationBuilder.AlterColumn<double>(
                name: "CostoRepuesto",
                table: "OrdenesDeReparacion",
                type: "float",
                nullable: true,
                oldClrType: typeof(double),
                oldType: "float");

            migrationBuilder.AddColumn<double>(
                name: "Seña",
                table: "OrdenesDeReparacion",
                type: "float",
                nullable: true);
        }
    }
}
