using { sap.capire.materialshop as ms } from '../db/schema';

service MaterialService @(path: '/materialshop') {
  entity Materials @(restrict : [
    { grant: ['READ'],
      to : ['MaterialViewer'] 
       },

       { grant: ['*'],
      to : ['MaterialManager'] 
       }


  ])
   as projection on ms.Materials;


  entity Plants @(restrict : [
    { grant: ['READ'],
      to : ['PlantViewer'] 
       },

       { grant: ['*'],
      to : ['PlantManager'] 
       }


  ]) as projection on ms.Plants;



  entity PurchDocs 
  @(restrict : [
    { grant: ['READ'],
      to : ['PurchDocsViewer'] 
       },

       { grant: ['*'],
      to : ['PurchDocsManager'] 
       }


  ])
  as projection on ms.PurchDocs;
  entity PurchDocItems
    @(restrict : [
        { grant: ['READ'],
        to : ['PurchDocItemsViewer'] 
         },
    
         { grant: ['*'],
        to : ['PurchDocItemsManager'] 
         }
  ])
   as projection on ms.PurchDocItems;
}


annotate MaterialService.Materials with @odata.fiori.enabled;
annotate MaterialService.Plants with @odata.fiori.enabled;
annotate MaterialService.PurchDocs with @odata.fiori.enabled;
annotate MaterialService.PurchDocItems with @odata.fiori.enabled;

