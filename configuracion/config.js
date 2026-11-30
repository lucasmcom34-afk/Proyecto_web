const toggleModoOscuro = document.getElementById("toggleModoOscuro");
const selectorTamanoFuente = document.getElementById("selectorTamanoFuente");
const selectorTipoGrafico = document.getElementById("selectorTipoGrafico");
const toggleAlertasBajoStock = document.getElementById("toggleAlertasBajoStock");
const ajusteUmbralStock = document.getElementById("ajusteUmbralStock");
const inputUmbralBajoStock = document.getElementById("inputUmbralBajoStock");
const mensajeUmbralBajoStock = document.getElementById("mensajeUmbralBajoStock");
const ayudaUmbralBajoStock = document.getElementById("ayudaUmbralBajoStock");
const tamanosFuente = ["12px", "16px", "20px"];
const tiposGrafico = ["bar", "pie"];
const tamanoGuardado = localStorage.getItem("tamanoFuente");
const tamanoInicial = tamanosFuente.includes(tamanoGuardado) ? tamanoGuardado : "16px";
const tipoGraficoGuardado = localStorage.getItem("tipoGrafico");
const tipoGraficoInicial = tiposGrafico.includes(tipoGraficoGuardado) ? tipoGraficoGuardado : "bar";
const nombreBase = (localStorage.getItem("nombre") || "invitado").trim() || "invitado";
const idUsuario = localStorage.getItem("idUsuario") || nombreBase;
const claveNombrePreferido = `nombrePreferido:${idUsuario}`;
const claveUltimoCambioNombre = `ultimoCambioNombre:${idUsuario}`;
const formCambioNombre = document.getElementById("formCambioNombre");
const inputCambioNombre = document.getElementById("inputCambioNombre");
const botonCambioNombre = formCambioNombre.querySelector("button");
const mensajeCambioNombre = document.getElementById("mensajeCambioNombre");
const duracionBloqueoNombre = 3 * 24 * 60 * 60 * 1000;

toggleModoOscuro.checked = document.documentElement.classList.contains("oscuro");
selectorTamanoFuente.value = tamanoInicial;
selectorTipoGrafico.value = tipoGraficoInicial;
inputCambioNombre.value = localStorage.getItem(claveNombrePreferido) || nombreBase;

const alertasBajoStockGuardadas = localStorage.getItem("alertasBajoStock");
toggleAlertasBajoStock.checked = alertasBajoStockGuardadas === "true";
ajusteUmbralStock.classList.toggle("abierto", toggleAlertasBajoStock.checked);
ajusteUmbralStock.setAttribute("aria-hidden", String(!toggleAlertasBajoStock.checked));

const umbralGuardado = Number(localStorage.getItem("umbralBajoStock"));
inputUmbralBajoStock.value = Number.isInteger(umbralGuardado) && umbralGuardado >= 1
    ? String(umbralGuardado)
    : "5";

function actualizarAyudaUmbralStock() {
    const umbral = Number(inputUmbralBajoStock.value);
    if (!Number.isInteger(umbral) || umbral < 1) {
        ayudaUmbralBajoStock.textContent = "La alerta se mostrará cuando haya un producto con la cantidad indicada de unidades o menos.";
        return;
    }

    ayudaUmbralBajoStock.textContent = `La alerta se mostrará cuando haya un producto con ${umbral} ${umbral === 1 ? "unidad" : "unidades"} o menos.`;
}

actualizarAyudaUmbralStock();

function actualizarEstadoCambioNombre() {
    const ultimoCambioGuardado = localStorage.getItem(claveUltimoCambioNombre);
    const ultimoCambio = Number(ultimoCambioGuardado);
    const proximoCambio = ultimoCambio + duracionBloqueoNombre;
    const bloqueado = ultimoCambioGuardado !== null
        && Number.isFinite(ultimoCambio)
        && Date.now() < proximoCambio;

    inputCambioNombre.disabled = bloqueado;
    botonCambioNombre.disabled = bloqueado;

    if (bloqueado) {
        const fechaDisponible = new Intl.DateTimeFormat("es-AR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        }).format(new Date(proximoCambio));
        mensajeCambioNombre.textContent = `Podrás cambiarlo nuevamente el ${fechaDisponible}.`;
    } else {
        mensajeCambioNombre.textContent = "Podés cambiarlo una vez cada 3 días.";
    }
}

toggleModoOscuro.addEventListener("change", () => {
    const oscuro = toggleModoOscuro.checked;
    document.documentElement.classList.toggle("oscuro", oscuro);
    localStorage.setItem("tema", oscuro ? "oscuro" : "claro");
});

selectorTamanoFuente.addEventListener("change", () => {
    const tamanoFuente = selectorTamanoFuente.value;
    if (!tamanosFuente.includes(tamanoFuente)) {
        throw new RangeError("El tamaño de fuente seleccionado no es válido.");
    }

    localStorage.setItem("tamanoFuente", tamanoFuente);
});

selectorTipoGrafico.addEventListener("change", () => {
    const tipoGrafico = selectorTipoGrafico.value;
    if (!tiposGrafico.includes(tipoGrafico)) {
        throw new RangeError("El tipo de gráfico seleccionado no es válido.");
    }

    localStorage.setItem("tipoGrafico", tipoGrafico);
});

toggleAlertasBajoStock.addEventListener("change", () => {
    const activadas = toggleAlertasBajoStock.checked;
    ajusteUmbralStock.classList.toggle("abierto", activadas);
    ajusteUmbralStock.setAttribute("aria-hidden", String(!activadas));
    localStorage.setItem("alertasBajoStock", String(activadas));
    mensajeUmbralBajoStock.textContent = activadas
        ? "Las alertas de bajo stock están activadas."
        : "";
});

inputUmbralBajoStock.addEventListener("change", () => {
    const umbral = Number(inputUmbralBajoStock.value);
    if (!Number.isInteger(umbral) || umbral < 1) {
        inputUmbralBajoStock.setCustomValidity("Ingresá una cantidad entera mayor que cero.");
        inputUmbralBajoStock.reportValidity();
        mensajeUmbralBajoStock.textContent = "";
        return;
    }

    inputUmbralBajoStock.setCustomValidity("");
    localStorage.setItem("umbralBajoStock", String(umbral));
    mensajeUmbralBajoStock.textContent = `Se notificará cuando haya ${umbral} ${umbral === 1 ? "unidad" : "unidades"} o menos.`;
});

inputUmbralBajoStock.addEventListener("input", () => {
    inputUmbralBajoStock.setCustomValidity("");
    actualizarAyudaUmbralStock();
});

formCambioNombre.addEventListener("submit", (evento) => {
    evento.preventDefault();
    actualizarEstadoCambioNombre();
    if (inputCambioNombre.disabled) return;

    const nombreElegido = inputCambioNombre.value.trim();
    if (!nombreElegido) {
        inputCambioNombre.setCustomValidity("Ingresá el nombre que querés usar.");
        inputCambioNombre.reportValidity();
        return;
    }

    inputCambioNombre.setCustomValidity("");
    localStorage.setItem(claveNombrePreferido, nombreElegido);
    localStorage.setItem(claveUltimoCambioNombre, String(Date.now()));

    const nombreUsuarioPanel = document.getElementById("nombreUsuarioPanel");
    if (nombreUsuarioPanel) nombreUsuarioPanel.textContent = nombreElegido;

    const avatarUsuario = document.getElementById("avatarUsuario");
    if (avatarUsuario) avatarUsuario.textContent = Array.from(nombreElegido)[0].toLocaleUpperCase("es");

    actualizarEstadoCambioNombre();
});

inputCambioNombre.addEventListener("input", () => inputCambioNombre.setCustomValidity(""));
actualizarEstadoCambioNombre();
