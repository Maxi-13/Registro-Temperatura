const form = document.getElementById("formRegistro");
        const tabla = document.querySelector("#tablaRegistros tbody");
        const borrarTodoBtn = document.getElementById("borrarTodo");

        let registros = JSON.parse(localStorage.getItem("registrosTemp")) || [];

        form.addEventListener("submit", e => {
            e.preventDefault();
            const fecha = document.getElementById("fecha").value;
            const temp = parseFloat(document.getElementById("temperatura").value);

            if (!fecha || isNaN(temp)) return alert("Completa todos los campos correctamente");

            registros.push({ fecha, temp });
            registros.sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
            
            if (registros.length > 7) {
                registros = registros.slice(-7);
            }

            localStorage.setItem("registrosTemp", JSON.stringify(registros));
            form.reset();
            actualizarTablaYGraficas();
        });

        borrarTodoBtn.addEventListener("click", () => {
            if (confirm("¿Seguro que quieres borrar todos los registros?")) {
                registros = [];
                localStorage.removeItem("registrosTemp");
                actualizarTablaYGraficas();
            }
        });

        function actualizarTablaYGraficas() {
            tabla.innerHTML = "";
            registros.forEach(r => {
                const fila = `<tr><td>${r.fecha}</td><td>${r.temp.toFixed(1)}</td></tr>`;
                tabla.innerHTML += fila;
            });
            actualizarGraficas();
        }

        let graficaGlobal, graficaSemanal;

        function actualizarGraficas() {
            const fechas = registros.map(r => r.fecha);
            const temps = registros.map(r => r.temp);

            if (graficaGlobal) graficaGlobal.destroy();
            graficaGlobal = new Chart(document.getElementById("graficaGlobal"), {
                type: "line",
                data: {
                    labels: fechas,
                    datasets: [{
                        label: "Temperatura (°C)",
                        data: temps,
                        borderColor: "#2563eb",
                        backgroundColor: "rgba(37,99,235,0.1)",
                        borderWidth: 2,
                        fill: true,
                        tension: 0.3
                    }]
                },
                options: {
                    responsive: true,
                    scales: {
                        y: { beginAtZero: false, title: { display: true, text: "°C" } },
                        x: { title: { display: true, text: "Fecha" } }
                    }
                }
            });

            const ultimos7 = registros.slice(-7);
            const fechasSem = ultimos7.map(r => r.fecha);
            const tempsSem = ultimos7.map(r => r.temp);

            if (graficaSemanal) graficaSemanal.destroy();
            graficaSemanal = new Chart(document.getElementById("graficaSemanal"), {
                type: "bar",
                data: {
                    labels: fechasSem,
                    datasets: [{
                        label: "Temperatura (°C)",
                        data: tempsSem,
                        backgroundColor: tempsSem.map(t => {
                            const tempNorm = Math.min(Math.max((t - 0) / 40, 0), 1);
                            const r = Math.round(255 * tempNorm);
                            const b = Math.round(255 * (1 - tempNorm));
                            return `rgba(${r},50,${b},0.8)`;
                        })
                    }]
                },
                options: {
                    responsive: true,
                    scales: {
                        y: { beginAtZero: false, title: { display: true, text: "°C" } },
                        x: { title: { display: true, text: "Fecha" } }
                    }
                }
            });
        }

        actualizarTablaYGraficas();