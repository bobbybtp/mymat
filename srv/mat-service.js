const cds =  require('@sap/cds');
const { executeHttpRequest } = require('@sap-cloud-sdk/http-client');

const s4_destination = 's4hana2023';
const s4_materail_path = '/sap/opu/odata/sap/zcpisupp_srv/MaterialSet';

module.exports = cds.service.impl(async function() {

    const { Materials, Plants, PurchDocs, PurchDocItems } = this.entities;

    ///Materials - CRUD Handlers

    this.before('CREATE', 'Materials', async (req) => {

        const { MaterialNumber,Materialdescription,Quantity,Price } = req.data;

        if (!MaterialNumber) {
            return req.error(400, 'MaterialNumber is required');
        }

        if (!Materialdescription) {
            return req.error(400, 'MaterialDescription is required');
        }

        if (!Quantity) {
            return req.error(400, 'Quantity is required');
        }

        if (!Price) {
            return req.error(400, 'Price is required');
        }

        const exist = await SELECT.one.from(Materials).where({ MaterialNumber });

        if (exist) {
            return req.error(400, 'Material with this MaterialNumber already exists');
        }

    });


    //After CREATE : push data to S4HANA via OData API

    this.after('CREATE', 'Materials', async (data, req) => {
       
        try { 
            //step 1 fetch CSRF token
            const tokenResponse = await executeHttpRequest(
              { destinationName : s4_destination },
              { method: 'GET', url: s4_materail_path, headers: { 'x-csrf-token': 'fetch', 'Accept': 'application/json' } }
            );
            const csrfToken = tokenResponse.headers['x-csrf-token'];
            const cookies = tokenResponse.headers['set-cookie'];

            if (!csrfToken) throw new Error('Failed to fetch CSRF token from S4HANA');

            //step 2 push new material data to S4HANA
            const materialPayload = {
                MaterialNumber: data.MaterialNumber,
                Materialdescription: data.Materialdescription,
                Quantity: data.Quantity,
                Price: data.Price
            };

            console.log('Pushing new material to S4HANA:', JSON.stringify(materialPayload));

            await executeHttpRequest(
              { destinationName : s4_destination },
              { method: 'POST', 
                url: s4_materail_path, 
                headers: { 'Accept': 'application/json', 'x-csrf-token': csrfToken, 'Cookie': cookies.join('; '), 'Content-Type': 'application/json' },
                data: materialPayload
              }
            );

            console.log(`Material ${data.MaterialNumber} successfully created in S4HANA`);

        } catch (error) {
            console.error('Error pushing material to S4HANA:', error);
             // Optionally, you can choose to rollback the creation in case of failure
             // await DELETE.from(Materials).where({ MaterialNumber: data.MaterialNumber });
        }   


    });

    //update Materials

    this.before('UPDATE', 'Materials', async (req) => {

        const { Quantity,Price } = req.data;

        if (Quantity != null && Quantity < 0) {
            return req.error(400, 'Quantity cannot be negative');
        }

        if (Price != null && Price < 0) {
            return req.error(400, 'Price cannot be negative');
        }


    });


    //delete Material

    this.before('DELETE', 'Materials', async (req) => {


        const materialNumber = req.data.MaterialNumber;

        
        const refs = await SELECT.from(PurchDocItems).where({ material_MaterialNumber: materialNumber });
        if (refs.length > 0) {
            return req.error(400, `Material cannot be deleted ${materialNumber} as it is referenced in Purchase Documents`);
        }
    });



    //Plants - crud handlers

    this.before('CREATE', 'Plants', async (req) => {

        const { plantID} = req.data;

        if (!plantID) {
            return req.error(400, 'PlantID is required');
        }

      

        const exist = await SELECT.one.from(Plants).where({ plantID });

        if (exist) {
            return req.error(400, 'Plant with this PlantID already exists');
        }
    });

    
    this.after('CREATE','Plants', async (req) => {
  console.log(`Plant created with ID: ${req.plantID}`);

    });


    this.before('DELETE', 'Plants', async (req) => {

        const plantID = req.data.plantID;

            const refs = await SELECT.from(Materials).where({ plant_plantID: plantID });
        if (refs.length > 0) {
            return req.error(400, `Plant cannot be deleted ${plantID} as it is Associated to Materails`);
        }
    });


    //Purchase Document - CRUD Handlers

    this.before('CREATE', 'PurchDocs', async (req) => {

        const { PurchDocNum, companycode } = req.data;

        if (!PurchDocNum) {
            return req.error(400, 'PurchDocNum is required');
        }

         if (!companycode) {
            return req.error(400, 'companycode is required');
        }

        const exist = await SELECT.one.from(PurchDocs).where({ PurchDocNum });

        if (exist) {
            return req.error(400, 'Purchase Document with this PurchDocNum already exists');
        }

        if (req.data.Items && req.data.Items.length > 0) {

            let total = 0;

            for (const item of req.data.Items) {
               total += parseFloat(item.netAmount) || 0;
            }
            req.data.totalAmount = total;

        }

    });


    this.after('CREATE', 'PurchDocs', async (req) => {
        console.log(`Purchase Document created with Number: ${req.PurchDocNum}`);
    });

    this.before('UPDATE', 'PurchDocs', async (req) => {

        if (req.data.Items) {
            let total = 0;

            for (const item of req.data.Items) {
                total += parseFloat(item.netAmount) || 0;
            }
            req.data.totalamount = total;
        }

    });

    this.after('UPDATE', 'PurchDocs', async (req) => {
        console.log(`Purchase Document updated with Number: ${req.data.PurchDocNum}`);
    });

    this.after('DELETE', 'PurchDocs', async (req) => {
     console.log(`Purchase Document deleted with Number: ${req.data.PurchDocNum}`);
    });

    //Purchase Document Items - CRUD Handlers

    this.before('CREATE', 'PurchDocItems', async (req) => {

        const { PurchDocNum, purdocitem, material_MaterialNumber, amount, netAmount } = req.data;

        if (!PurchDocNum || !purdocitem ) {
            return req.error(400, 'PurchDocNum and purdocitem are required');
        }

        if (material_MaterialNumber) {
            const mat = await SELECT.one.from(Materials).where({ MaterialNumber: material_MaterialNumber });
            if (!mat) {
                return req.error(400, 'Material with this MaterialNumber does not exist');
            }
        }

        if (amount != null && amount < 0) {
            return req.error(400, 'Amount cannot be negative');
        }

        if (netAmount != null && netAmount < 0) {
            return req.error(400, 'Net Amount cannot be negative');
        }

    });

    this.after('CREATE', 'PurchDocItems', async (data,req) => {
        console.log(`Purchase Document Item created for Document Number: ${req.data.PurchDocNum} and Item: ${req.purdocitem}`);        
        await _recalcTotalAmount(data.parent_PurchDocNum || req.PurchDocNum || data.PurchDocNum || req.parent_PurchDocNum );
    });

    this.after('UPDATE', 'PurchDocItems', async (data,req) => {
        console.log(`Purchase Document Item updated for Document Number: ${req.data.PurchDocNum} and Item: ${req.data.purdocitem}`);        
        await _recalcTotalAmount(data.parent_PurchDocNum || req.data.PurchDocNum || data.PurchDocNum || req.data.parent_PurchDocNum );
    });

    this.after('DELETE', 'PurchDocItems', async (data,req) => {
        console.log(`Purchase Document Item deleted for Document Number: ${req.data.PurchDocNum} and Item: ${req.data.purdocitem}`);        
        await _recalcTotalAmount(data.parent_PurchDocNum || req.data.PurchDocNum || data.PurchDocNum || req.data.parent_PurchDocNum );
    });


    async function _recalcTotalAmount(purchDocNum) {

        if (!purchDocNum) return;

        
        const items = await SELECT.from(PurchDocItems).where({ parent_PurchDocNum: purchDocNum });
        
        let total = 0;  

        for (const item of items) {
            total += parseFloat(item.netAmount) || 0;
        }

        await UPDATE(PurchDocs).set({ totalamount : total }).where({ PurchDocNum: purchDocNum });
        console.log(`Total amount recalculated for Purchase Document Number: ${purchDocNum}, New Total: ${total}`); 
    }


});