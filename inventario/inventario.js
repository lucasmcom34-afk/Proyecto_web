const contenedorProductos = document.getElementById("contenedor");
const resumenStock = document.getElementById("resumenStock");
const modalSumarStock = document.getElementById("modalSumarStock");
const formSumarStock = document.getElementById("formSumarStock");
const productoSumarStock = document.getElementById("productoSumarStock");
const cantidadSumarStock = document.getElementById("cantidadSumarStock");
const mensajeSumarStock = document.getElementById("mensajeSumarStock");
const avisoBajoStock = document.getElementById("avisoBajoStock");
let productoSeleccionadoStock = null;
const formatoMoneda = new Intl.NumberFormat("es-AR", {
	style: "currency",
	currency: "ARS"
});

function obtenerProductos() {
	try {
		const productos = JSON.parse(localStorage.getItem("productos") || "[]");
		return Array.isArray(productos) ? productos : [];
	} catch {
		return [];
	}
}

function crearDato(etiqueta, valor, clase = "") {
	const dato = document.createElement("div");
	dato.className = "producto-dato";
	const titulo = document.createElement("span");
	titulo.textContent = etiqueta;
	const contenido = document.createElement("strong");
	contenido.className = clase;
	contenido.textContent = valor;
	dato.append(titulo, contenido);
	return dato;
}

function obtenerConfiguracionAlertaStock() {
	const activa = localStorage.getItem("alertasBajoStock") === "true";
	const umbralGuardado = Number(localStorage.getItem("umbralBajoStock"));
	const umbral = Number.isInteger(umbralGuardado) && umbralGuardado >= 1
		? umbralGuardado
		: 5;
	return { activa, umbral };
}

function renderizarProductos() {
	const productos = obtenerProductos();
	const configuracionStock = obtenerConfiguracionAlertaStock();
	const productosOrdenados = [...productos].sort((productoA, productoB) => {
		if (!configuracionStock.activa) return 0;
		const stockA = Number(productoA.stock) || 0;
		const stockB = Number(productoB.stock) || 0;
		const bajoA = stockA <= configuracionStock.umbral;
		const bajoB = stockB <= configuracionStock.umbral;
		if (bajoA !== bajoB) return bajoA ? -1 : 1;
		if (bajoA && bajoB) return stockA - stockB;
		return 0;
	});
	contenedorProductos.replaceChildren();
	resumenStock.textContent = `${productos.length} ${productos.length === 1 ? "producto" : "productos"} registrados`;

	if (avisoBajoStock) {
		const cantidadBajoStock = configuracionStock.activa
			? productos.filter((producto) =>
				(Number(producto.stock) || 0) <= configuracionStock.umbral
			).length
			: 0;
		avisoBajoStock.hidden = cantidadBajoStock === 0;
		avisoBajoStock.textContent = cantidadBajoStock === 0
			? ""
			: `Alerta: hay ${cantidadBajoStock} ${cantidadBajoStock === 1 ? "producto" : "productos"} con stock bajo`;
	}

	if (productos.length === 0) {
		const estadoVacio = document.createElement("p");
		estadoVacio.className = "estado-vacio";
		estadoVacio.textContent = "Todavía no hay productos en el inventario.";
		contenedorProductos.append(estadoVacio);
		return;
	}

	productosOrdenados.forEach((producto) => {
		const tarjeta = document.createElement("article");
		tarjeta.className = "producto-card";
		const etiqueta = document.createElement("p");
		etiqueta.className = "producto-etiqueta";
		etiqueta.textContent = "PRODUCTO";
		const nombre = document.createElement("h3");
		nombre.textContent = producto.nombre || "Producto sin nombre";
		const detalles = document.createElement("div");
		detalles.className = "producto-detalles";
		const precio = Number(producto.precio) || 0;
		const stock = Number(producto.stock) || 0;
		detalles.append(
			crearDato("Precio", formatoMoneda.format(precio)),
			crearDato("Disponible", `${stock} ${stock === 1 ? "unidad" : "unidades"}`, stock === 0 ? "stock-agotado" : "")
		);
		const configuracionStock = obtenerConfiguracionAlertaStock();
		let alerta = null;
		if (configuracionStock.activa && stock <= configuracionStock.umbral) {
			alerta = document.createElement("p");
			alerta.className = "alerta-bajo-stock";
			alerta.setAttribute("role", "status");
			alerta.textContent = stock === 0
				? "Sin stock"
				: `Bajo stock: quedan ${stock} ${stock === 1 ? "unidad" : "unidades"}`;
		}
		const acciones = document.createElement("div");
		acciones.className = "producto-acciones";
		const sumar = document.createElement("button");
		sumar.type = "button";
		sumar.className = "boton-sumar-stock";
		sumar.dataset.addStock = producto.id;
		const signoMas = document.createElement("span");
		signoMas.textContent = "+";
		sumar.append(signoMas);
		sumar.title = `Sumar stock a ${producto.nombre || "producto"}`;
		sumar.setAttribute("aria-label", `Sumar stock a ${producto.nombre || "producto"}`);
		const eliminar = document.createElement("button");
		eliminar.type = "button";
		eliminar.className = "boton-eliminar";
		eliminar.dataset.deleteProduct = producto.id;
		eliminar.textContent = "Eliminar producto";
		eliminar.setAttribute("aria-label", `Eliminar ${producto.nombre || "producto"}`);
		acciones.append(sumar, eliminar);
		tarjeta.append(etiqueta, nombre, detalles);
		if (alerta) tarjeta.append(alerta);
		tarjeta.append(acciones);
		contenedorProductos.append(tarjeta);
	});
}

contenedorProductos.addEventListener("click", (evento) => {
	const botonSumar = evento.target.closest("button[data-add-stock]");
	if (botonSumar) {
		const producto = obtenerProductos().find((item) => item.id === botonSumar.dataset.addStock);
		if (!producto) return;

		productoSeleccionadoStock = producto.id;
		productoSumarStock.textContent = producto.nombre || "Producto sin nombre";
		cantidadSumarStock.value = "1";
		mensajeSumarStock.textContent = "";
		modalSumarStock.showModal();
		cantidadSumarStock.focus();
		return;
	}

	const boton = evento.target.closest("button[data-delete-product]");
	if (!boton) return;

	const producto = obtenerProductos().find((item) => item.id === boton.dataset.deleteProduct);
	if (!producto || !window.confirm(`¿Eliminar el producto "${producto.nombre}"?`)) return;

	const productosActualizados = obtenerProductos()
		.filter((item) => item.id !== boton.dataset.deleteProduct);
	localStorage.setItem("productos", JSON.stringify(productosActualizados));
	renderizarProductos();
});

formSumarStock.addEventListener("submit", (evento) => {
	evento.preventDefault();
	const cantidad = Number(cantidadSumarStock.value);

	if (!Number.isInteger(cantidad) || cantidad <= 0) {
		mensajeSumarStock.textContent = "La cantidad debe ser un número entero mayor que cero.";
		cantidadSumarStock.setCustomValidity("Ingresá una cantidad mayor que cero.");
		return;
	}

	cantidadSumarStock.setCustomValidity("");
	const productos = obtenerProductos();
	const producto = productos.find((item) => item.id === productoSeleccionadoStock);
	if (!producto) {
		mensajeSumarStock.textContent = "No se encontró el producto.";
		return;
	}

	producto.stock = (Number(producto.stock) || 0) + cantidad;
	localStorage.setItem("productos", JSON.stringify(productos));
	modalSumarStock.close();
	renderizarProductos();
});

cantidadSumarStock.addEventListener("input", () => cantidadSumarStock.setCustomValidity(""));

modalSumarStock.addEventListener("click", (evento) => {
	if (evento.target === modalSumarStock) modalSumarStock.close();
});

renderizarProductos();
window.addEventListener("storage", (evento) => {
	if (evento.key === "productos") renderizarProductos();
});
window.addEventListener("stockactualizado", renderizarProductos);