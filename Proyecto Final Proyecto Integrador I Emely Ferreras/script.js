const BASE_URL_API = "http://127.0.0.1:5000";

document.addEventListener("DOMContentLoaded", async () => {
    await actualizarInventario();
    await actualizarVentas();
});

document
    .getElementById("formProducto")
    .addEventListener("submit", async (e) => {
        e.preventDefault();

        const nombre = document.getElementById("nombreProducto").value.trim();
        const precio = Number.parseFloat(
            document.getElementById("precioProducto").value,
        );
        const cantidad = Number.parseInt(
            document.getElementById("cantidadProducto").value,
            10,
        );

        if (!nombre || Number.isNaN(precio) || Number.isNaN(cantidad)) {
            alert("Ingresa valores validos...");
            return;
        }

        const response = await fetch(`${BASE_URL_API}/agregar_producto`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nombre, precio, cantidad }),
        });

        const data = await response.json();

        alert(data.mensaje);
        console.log(data.mensaje);

        if (response.ok) actualizarInventario();
    });

async function actualizarInventario() {
    const response = await fetch(`${BASE_URL_API}/obtener_inventario`);
    const productos = await response.json();

    const table = document.getElementById("tablaInventario");
    table.innerHTML = "";

    console.log(productos)
    for ({ id, nombre, precio, cantidad } of productos) {
        const rowClass = cantidad < 5 ? "table-warning" : "";
        const stockLowIcon = cantidad < 5
            ? `<i class="bi bi-exclamation-triangle-fill text-warning" title="Hay bajo stock" style="margin-left: 5px;"></i>`
            : "";

        const row = `<tr class="${rowClass}">
			<td>${nombre}</td>
			<td>${precio}</td>
			<td>${cantidad}</td>
			<td>
				<button class="btn btn-sm btn-danger" onclick="eliminarProducto(${id})"
					<i class="bi bi-trash">Eliminar</i>
				</button>
                ${stockLowIcon}
			</td>
		</tr>`;

        table.innerHTML += row;
    }

    window.productosInventario = productos;
}


//funcion para eliminar producto del inventario
async function eliminarProducto(id) {
    if (!confirm("Estas seguro de que quieres elimianr este producto?")) return

    const response = await fetch(`${BASE_URL_API}/eliminar_producto`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
    })

    const data = await response.json()
    alert(data.mensaje || data.error)

    console.log(response)
    if (response.ok) actualizarInventario()
}

// logica para registrar ventas
document.getElementById("ventaForm").addEventListener("submit", async (e) => {
    e.preventDefault()

    const nombre = document.getElementById("producto").value;
    const precio = Number.parseFloat(document.getElementById("precio").value)
    const cantidad = Number.parseInt(document.getElementById("cantidad").value, 10)
    const fecha = document.getElementById("fecha").value;

    console.log(nombre, precio, cantidad, fecha)

    if (!nombre || Number.isNaN(precio) || Number.isNaN(cantidad) || !fecha) {
        alert("Ingresa valores validos...");
        return;
    }

    const response = await fetch(`${BASE_URL_API}/agregar_venta`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, precio, cantidad, fecha })
    })

    const data = await response.json()
    alert(data.mensaje || data.error)

    if (response.ok) {
        await actualizarVentas()
    }
})

//funcion para buscar producto del inventario
document
    .getElementById("buscarProducto")
    .addEventListener("input", function () {
        const query = this.value.trim().toLowerCase();
        const productosFilter = window.productosInventario.filter((producto) =>
            producto.nombre.toLowerCase().includes(query),
        );

        const table = document.getElementById("tablaInventario");
        table.innerHTML = "";

        for ({ nombre, precio, cantidad } of productosFilter) {
            const row = `<tr>
				<td>${nombre}</td>
				<td>${precio}</td>
				<td>${cantidad}</td>
			</tr>`;
            table.innerHTML += row;
        }
    });

async function actualizarVentas() {
    try {
        const response = await fetch(`${BASE_URL_API}/obtener_ventas`);
        const ventas = await response.json();

        const table = document.getElementById("tablaVentas");
        table.innerHTML = "";

        ventas.forEach(({ nombre, precio, cantidad, fecha }) => {
            const row = `<tr>
                    <td>${nombre}</td>
                    <td>${precio}</td>
                    <td>${cantidad}</td>
                    <td>${fecha}</td>
                    <td>...</td>
                </tr>`;
            table.innerHTML += row;
        });
    } catch (error) {
        console.error("Error al actualizar ventas:", error);
    }
}