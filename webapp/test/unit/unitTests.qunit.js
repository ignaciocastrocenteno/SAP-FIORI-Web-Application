/* global QUnit */
QUnit.config.autostart = false;

sap.ui.getCore().attachInit(function () {
	"use strict";

	sap.ui.require([
		"com/expassio/fiori/practice/fioripractice/test/unit/AllTests"
	], function () {
		QUnit.start();
	});
});
