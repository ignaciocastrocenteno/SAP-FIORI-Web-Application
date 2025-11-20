sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast"
], (Controller, MessageToast) => {
    "use strict";

    // helper que carga un script externo y resuelve cuando está listo
    function loadExternalScript(url) {
        return new Promise(function (resolve, reject) {
            if (window.XLSX) {
                resolve(window.XLSX);
                return;
            }
            var script = document.createElement("script");
            script.src = url;
            script.onload = function () {
                if (window.XLSX) {
                    resolve(window.XLSX);
                } else {
                    reject(new Error("XLSX no quedó disponible tras la carga"));
                }
            };
            script.onerror = function (err) {
                reject(err || new Error("Error cargando " + url));
            };
            document.head.appendChild(script);
        });
    }

    function excelDateToJSDate(serial) {
        const utc_days = Math.floor(serial - 25569);
        const utc_value = utc_days * 86400;                                        
        const date_info = new Date(utc_value * 1000);

        const year = date_info.getUTCFullYear();
        const month = String(date_info.getUTCMonth() + 1).padStart(2, '0');
        const day = String(date_info.getUTCDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    }

    return Controller.extend("com.expassio.fiori.practice.fioripractice.controller.Main", {
        onInit() {
        },
       onFileChange: async function (oEvent) {
            // 1) Asegurar que la librería XLSX esté cargada (si no, la descarga ahora)
            try {
                await loadExternalScript("https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js");
            } catch (err) {
                MessageToast.show("No se pudo cargar la librería XLSX: " + (err.message || err));
                return;
            }

            // 2) Procesar el archivo
            var oFile = oEvent.getParameter("files")[0];
            if (!oFile) {
                return;
            }

            var reader = new FileReader();
            reader.onload = function (e) {
                try {
                    var data = new Uint8Array(e.target.result);
                    var workbook = XLSX.read(data, { type: "array" });

                    // tomar la primera hoja
                    var sheetName = workbook.SheetNames[0];
                    var worksheet = workbook.Sheets[sheetName];

                    // convertir a JSON (defval: "" evita undefined)
                    var excelData = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

                    // mapear al formato esperado
                    var productsData = excelData.map(function (item) {
                        return {
                            nombre: item["nombre"] || "",
                            categoria: item["categoria"] || "",
                            precio: Number(item["precio"]) || 0,
                            fechaCreacion: excelDateToJSDate(item["fechaCreacion"]) || ""
                        };
                    });

                    // actualizar o crear el modelo "products"
                    var oModel = this.getView().getModel("products");
                    if (oModel) {
                        oModel.setData(productsData);
                    } else {
                        oModel = new sap.ui.model.json.JSONModel(productsData);
                        this.getView().setModel(oModel, "products");
                    }

                    MessageToast.show("Datos cargados desde Excel");
                } catch (err) {
                    MessageToast.show("Error procesando archivo Excel: " + (err.message || err));
                }
            }.bind(this);

            reader.readAsArrayBuffer(oFile);
        }
    });
});
