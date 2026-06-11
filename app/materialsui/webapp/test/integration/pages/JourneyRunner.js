sap.ui.define([
    "sap/fe/test/JourneyRunner",
	"materialsui/test/integration/pages/MaterialsList",
	"materialsui/test/integration/pages/MaterialsObjectPage"
], function (JourneyRunner, MaterialsList, MaterialsObjectPage) {
    'use strict';

    var runner = new JourneyRunner({
        launchUrl: sap.ui.require.toUrl('materialsui') + '/test/flp.html#app-preview',
        pages: {
			onTheMaterialsList: MaterialsList,
			onTheMaterialsObjectPage: MaterialsObjectPage
        },
        async: true
    });

    return runner;
});

