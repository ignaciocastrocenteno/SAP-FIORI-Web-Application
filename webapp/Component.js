sap.ui.define([
    "sap/ui/core/UIComponent",
    "com/expassio/fiori/practice/fioripractice/model/models",
    "sap/ui/model/json/JSONModel",
], (UIComponent, models) => {
    "use strict";

    return UIComponent.extend("com.expassio.fiori.practice.fioripractice.Component", {
        metadata: {
            manifest: "json",
            interfaces: [
                "sap.ui.core.IAsyncContentCreation"
            ]
        },

        init() {
            // call the base component's init function
            UIComponent.prototype.init.apply(this, arguments);

            // set the device model
            this.setModel(models.createDeviceModel(), "device");

            // enable routing
            this.getRouter().initialize();
        }
    });
});
