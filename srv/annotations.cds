using MaterialService as service from './mat-service';



// =============================================
// Materials - List Report + Object Page
// =============================================

annotate service.Materials with @(
  UI : {
    // ---------- Selection Fields (Filter Bar) ----------
    SelectionFields : [
      MaterialNumber,
      Materialdescription,
      Quantity,
      plant_plantID
    ],

    // ---------- List Report - Line Item ----------
    LineItem : [
      { Value : MaterialNumber,        Label : 'Material Number' },
      { Value : Materialdescription,   Label : 'Material Description' },
      { Value : Quantity,              Label : 'Quantity' },
      { Value : Price,                 Label : 'Price' },
      { Value : plant_plantID,         Label : 'Plant' }
    ],

    // ---------- Object Page - Header ----------
    HeaderInfo : {
      TypeName       : 'Material',
      TypeNamePlural : 'Materials',
      Title          : { Value : Materialdescription },
      Description    : { Value : MaterialNumber }
    },

    // ---------- Object Page - Header Facets ----------
    HeaderFacets : [
      {
        $Type  : 'UI.ReferenceFacet',
        Target : '@UI.FieldGroup#Price',
        Label  : 'Price Info'
      }
    ],

    // ---------- Object Page - Facets ----------
    Facets : [
      {
        $Type  : 'UI.ReferenceFacet',
        Target : '@UI.FieldGroup#GeneralInfo',
        Label  : 'General Information'
      },
      {
        $Type  : 'UI.ReferenceFacet',
        Target : '@UI.FieldGroup#PlantInfo',
        Label  : 'Plant Information'
      }
    ],

    // ---------- Field Groups ----------
    FieldGroup #GeneralInfo : {
      Data : [
        { Value : MaterialNumber,      Label : 'Material Number' },
        { Value : Materialdescription, Label : 'Material Description' },
        { Value : Quantity,            Label : 'Quantity' }
      ]
    },

    FieldGroup #Price : {
      Data : [
        { Value : Price, Label : 'Price' }
      ]
    },

    FieldGroup #PlantInfo : {
      Data : [
        { Value : plant_plantID,               Label : 'Plant ID' },
        { Value : plant.Maintenancestatus,     Label : 'Maintenance Status' },
        { Value : plant.MRPType,               Label : 'MRP Type' },
        { Value : plant.ProcurementType,       Label : 'Procurement Type' }
      ]
    }
  }
);


// =============================================
// Plants - List Report + Object Page
// =============================================

annotate service.Plants with @(
  UI : {
    SelectionFields : [
      plantID,
      Maintenancestatus,
      MRPType,
      ProcurementType
    ],

    LineItem : [
      { Value : plantID,             Label : 'Plant ID' },
      { Value : Maintenancestatus,   Label : 'Maintenance Status' },
      { Value : MRPType,             Label : 'MRP Type' },
      { Value : ProcurementType,     Label : 'Procurement Type' }
    ],

    HeaderInfo : {
      TypeName       : 'Plant',
      TypeNamePlural : 'Plants',
      Title          : { Value : plantID },
      Description    : { Value : MRPType }
    },

    Facets : [
      {
        $Type  : 'UI.ReferenceFacet',
        Target : '@UI.FieldGroup#PlantDetails',
        Label  : 'Plant Details'
      },
      {
        $Type  : 'UI.ReferenceFacet',
        Target : 'materials/@UI.LineItem',
        Label  : 'Materials'
      }
    ],

    FieldGroup #PlantDetails : {
      Data : [
        { Value : plantID,             Label : 'Plant ID' },
        { Value : Maintenancestatus,   Label : 'Maintenance Status' },
        { Value : MRPType,             Label : 'MRP Type' },
        { Value : ProcurementType,     Label : 'Procurement Type' }
      ]
    }
  }
);


// =============================================
// PurchDocs - List Report + Object Page
// =============================================

annotate service.PurchDocs with @(
  UI : {
    SelectionFields : [
      PurchDocNum,
      companycode
    ],

    LineItem : [
      { Value : PurchDocNum,   Label : 'Purchase Document No.' },
      { Value : companycode,   Label : 'Company Code' },
      { Value : totalamount,   Label : 'Total Amount' }
    ],

    HeaderInfo : {
      TypeName       : 'Purchase Document',
      TypeNamePlural : 'Purchase Documents',
      Title          : { Value : PurchDocNum },
      Description    : { Value : companycode }
    },

    HeaderFacets : [
      {
        $Type  : 'UI.ReferenceFacet',
        Target : '@UI.FieldGroup#Amount',
        Label  : 'Amount'
      }
    ],

    Facets : [
      {
        $Type  : 'UI.ReferenceFacet',
        Target : '@UI.FieldGroup#DocInfo',
        Label  : 'Document Information'
      },
      {
        $Type  : 'UI.ReferenceFacet',
        Target : 'Items/@UI.LineItem',
        Label  : 'Items'
      }
    ],

    FieldGroup #DocInfo : {
      Data : [
        { Value : PurchDocNum, Label : 'Purchase Document No.' },
        { Value : companycode, Label : 'Company Code' }
      ]
    },

    FieldGroup #Amount : {
      Data : [
        { Value : totalamount, Label : 'Total Amount' }  
      ]
    }
  }
);


// =============================================
// PurchDocItems - Line Item inside Object Page
// =============================================

annotate service.PurchDocItems with @(
  UI : {
    LineItem : [
      { Value : PurchDocNum,                Label : 'Purchase Doc No.' },
      { Value : purdocitem,                 Label : 'Item No.' },
      { Value : material_MaterialNumber,    Label : 'Material Number' },
      { Value : amount,                     Label : 'Amount' },
      { Value : netAmount,                  Label : 'Net Amount' }
    ],

    HeaderInfo : {
      TypeName       : 'Purchase Document Item',
      TypeNamePlural : 'Purchase Document Items',
      Title          : { Value : purdocitem },
      Description    : { Value : PurchDocNum }
    },

    Facets : [
      {
        $Type  : 'UI.ReferenceFacet',
        Target : '@UI.FieldGroup#ItemDetails',
        Label  : 'Item Details'
      }
    ],

    FieldGroup #ItemDetails : {
      Data : [
        { Value : PurchDocNum,                Label : 'Purchase Doc No.' },
        { Value : purdocitem,                 Label : 'Item No.' },
        { Value : material_MaterialNumber,    Label : 'Material Number' },
        { Value : amount,                     Label : 'Amount' },
        { Value : netAmount,                  Label : 'Net Amount' }
      ]
    }
  }
);


// =============================================
// Value Help annotations
// =============================================

annotate service.Materials with {
  plant @(
    Common : {
      Text            : plant.plantID,
      TextArrangement : #TextOnly,
      ValueList       : {
        Label          : 'Plants',
        CollectionPath : 'Plants',
        Parameters     : [
          { $Type : 'Common.ValueListParameterInOut', LocalDataProperty : plant_plantID, ValueListProperty : 'plantID' },
          { $Type : 'Common.ValueListParameterDisplayOnly', ValueListProperty : 'Maintenancestatus' },
          { $Type : 'Common.ValueListParameterDisplayOnly', ValueListProperty : 'MRPType' }
        ]
      }
    }
  );
};

annotate service.PurchDocItems with {
  material @(
    Common : {
      Text            : material.Materialdescription,
      TextArrangement : #TextFirst,
      ValueList       : {
        Label          : 'Materials',
        CollectionPath : 'Materials',
        Parameters     : [
          { $Type : 'Common.ValueListParameterInOut', LocalDataProperty : material_MaterialNumber, ValueListProperty : 'MaterialNumber' },
          { $Type : 'Common.ValueListParameterDisplayOnly', ValueListProperty : 'Materialdescription' },
          { $Type : 'Common.ValueListParameterDisplayOnly', ValueListProperty : 'Price' }
        ]
      }
    }
  );
};


