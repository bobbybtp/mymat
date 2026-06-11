sap.ui.define([
    "sap/fe/test/JourneyRunner",
	"purchdocs/test/integration/pages/PurchDocsList",
	"purchdocs/test/integration/pages/PurchDocsObjectPage",
	"purchdocs/test/integration/pages/PurchDocItemsObjectPage"
], function (JourneyRunner, PurchDocsList, PurchDocsObjectPage, PurchDocItemsObjectPage) {
    'use strict';

    var runner = new JourneyRunner({
        launchUrl: sap.ui.require.toUrl('purchdocs') + '/test/flp.html#app-preview',
        pages: {
			onThePurchDocsList: PurchDocsList,
			onThePurchDocsObjectPage: PurchDocsObjectPage,
			onThePurchDocItemsObjectPage: PurchDocItemsObjectPage
        },
        async: true
    });

    return runner;
});

