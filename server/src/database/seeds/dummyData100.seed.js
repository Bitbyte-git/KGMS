const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../../.env') });

const connectDB = require('../../config/database');

// Models
const User = require('../../modules/users/user.model');
const Role = require('../../modules/users/role.model');
const Department = require('../../modules/users/department.model');
const Customer = require('../../modules/crm/customer.model');
const Enquiry = require('../../modules/crm/enquiry.model');
const Category = require('../../modules/inventory/category.model');
const Warehouse = require('../../modules/inventory/warehouse.model');
const Supplier = require('../../modules/inventory/supplier.model');
const Product = require('../../modules/inventory/product.model');
const StockBalance = require('../../modules/inventory/stockBalance.model');
const Quotation = require('../../modules/quotations/quotation.model');
const QuotationItem = require('../../modules/quotations/quotationItem.model');
const SalesOrder = require('../../modules/generator-sales/salesOrder.model');
const Generator = require('../../modules/generator-sales/generator.model');
const WarrantyRecord = require('../../modules/amc-warranty/warrantyRecord.model');
const AmcContract = require('../../modules/amc-warranty/amcContract.model');
const ServiceRequest = require('../../modules/service/serviceRequest.model');
const ComponentMaster = require('../../modules/component-lifecycle/componentMaster.model');
const InstalledComponent = require('../../modules/component-lifecycle/installedComponent.model');
const ExternalInvoice = require('../../modules/finance/externalInvoice.model');
const PaymentRecord = require('../../modules/finance/paymentRecord.model');

const seed100DummyData = async () => {
  console.log('\n======================================================');
  console.log('   KGMS ENERGY ERP - 100+ REALISTIC DOMAIN DATA SEED');
  console.log('======================================================\n');

  await connectDB();

  // 1. Fetch or Create Users & Staff Members
  const adminUser = await User.findOne({ email: 'admin@kgmsenergy.com' });
  if (!adminUser) {
    throw new Error('Admin user not found. Please run "npm run seed" first.');
  }

  const salesRole = await Role.findOne({ name: 'Sales Manager' }) || adminUser.role;
  const techRole = await Role.findOne({ name: 'Service Technician' }) || adminUser.role;
  const invRole = await Role.findOne({ name: 'Inventory Manager' }) || adminUser.role;
  const finRole = await Role.findOne({ name: 'Finance Manager' }) || adminUser.role;

  const hashedPassword = await bcrypt.hash('Staff@12345', 10);

  const staffDefs = [
    { email: 'priya.sundaram@kgmsenergy.com', firstName: 'Priya', lastName: 'Sundaram', mobile: '9840112233', role: salesRole._id },
    { email: 'karthik.ramanathan@kgmsenergy.com', firstName: 'Karthik', lastName: 'Ramanathan', mobile: '9840223344', role: techRole._id },
    { email: 'anand.balakrishnan@kgmsenergy.com', firstName: 'Anand', lastName: 'Balakrishnan', mobile: '9840334455', role: invRole._id },
    { email: 'rajeshwari.natarajan@kgmsenergy.com', firstName: 'Rajeshwari', lastName: 'Natarajan', mobile: '9840445566', role: finRole._id },
  ];

  const staffUsers = {};
  for (const s of staffDefs) {
    let u = await User.findOne({ email: s.email });
    if (!u) {
      u = await User.create({ ...s, passwordHash: hashedPassword, isActive: true });
    }
    staffUsers[s.firstName] = u;
  }
  console.log('✓ Staff accounts initialized (Priya, Karthik, Anand, Rajeshwari)');

  // 2. Warehouses
  const warehouseDefs = [
    { code: 'WH-CHN-MAIN', name: 'Chennai Central Logistics Hub', address: 'Plot 42, Ambattur Industrial Estate, Chennai - 600058', businessEditions: ['HONDA', 'CUMMINS', 'SOLAR'] },
    { code: 'WH-CBE-REG', name: 'Coimbatore Regional Depot', address: '124 Avinashi Road, Peelamedu, Coimbatore - 641004', businessEditions: ['HONDA', 'CUMMINS', 'SOLAR'] },
    { code: 'WH-BLR-SPARE', name: 'Bangalore Spares & Sub-Assembly Center', address: 'Phase 1, Electronic City, Bengaluru - 560100', businessEditions: ['CUMMINS', 'SOLAR'] },
    { code: 'WH-MDU-HUB', name: 'Madurai Southern Distribution Center', address: '88 Ring Road, Kappalur Industrial Estate, Madurai - 625008', businessEditions: ['HONDA', 'CUMMINS'] },
  ];

  const warehouses = [];
  for (const w of warehouseDefs) {
    let doc = await Warehouse.findOne({ code: w.code });
    if (!doc) {
      doc = await Warehouse.create({ ...w, createdBy: adminUser._id });
    }
    warehouses.push(doc);
  }
  console.log(`✓ Warehouses verified: ${warehouses.length}`);

  // 3. Suppliers
  const supplierDefs = [
    { code: 'SUP-CUMMINS', name: 'Cummins India Limited', contactPerson: 'Vinod Kulkarni', mobile: '9822019922', email: 'vinod.kulkarni@cummins.com', gstin: '27AAACC2424E1ZV', address: { city: 'Pune', state: 'Maharashtra', pincode: '411038' } },
    { code: 'SUP-HONDA', name: 'Honda India Power Products Ltd', contactPerson: 'Sandeep Sharma', mobile: '9811045566', email: 'sandeep.sharma@hondapower.in', gstin: '09AAACH0892P1ZF', address: { city: 'Greater Noida', state: 'Uttar Pradesh', pincode: '201306' } },
    { code: 'SUP-TATASOLAR', name: 'Tata Power Solar Systems Ltd', contactPerson: 'Rameshwar Iyer', mobile: '9880192837', email: 'rameshwar.iyer@tatapower.com', gstin: '29AAACT2727Q1ZH', address: { city: 'Bengaluru', state: 'Karnataka', pincode: '560100' } },
    { code: 'SUP-FLEETGUARD', name: 'Fleetguard Filters Pvt Ltd', contactPerson: 'Arun Deshmukh', mobile: '9823048811', email: 'arun.deshmukh@fleetguard-india.com', gstin: '27AAACF3311K1ZX', address: { city: 'Pune', state: 'Maharashtra', pincode: '411004' } },
    { code: 'SUP-EXIDE', name: 'Exide Industries Limited', contactPerson: 'Muralidharan Nair', mobile: '9845012398', email: 'murali.nair@exide.co.in', gstin: '19AAACE0055J1Z3', address: { city: 'Bengaluru', state: 'Karnataka', pincode: '560068' } },
  ];

  const suppliers = [];
  for (const sup of supplierDefs) {
    let doc = await Supplier.findOne({ code: sup.code });
    if (!doc) {
      doc = await Supplier.create({ ...sup, createdBy: adminUser._id });
    }
    suppliers.push(doc);
  }
  console.log(`✓ Suppliers verified: ${suppliers.length}`);

  // 4. Categories
  const categoryDefs = [
    { code: 'CAT-CUM-GEN', name: 'Cummins Industrial Generators', level: 1, businessEditions: ['CUMMINS'] },
    { code: 'CAT-HON-GEN', name: 'Honda Portable & Silent Inverters', level: 1, businessEditions: ['HONDA'] },
    { code: 'CAT-SOLAR-SYS', name: 'Solar Hybrid Arrays & Inverters', level: 1, businessEditions: ['SOLAR'] },
    { code: 'CAT-FILTERS', name: 'Heavy Duty Filters & Separators', level: 1, businessEditions: ['CUMMINS', 'HONDA'] },
    { code: 'CAT-LUBRICANTS', name: 'Engine Oils & Extended Coolants', level: 1, businessEditions: ['CUMMINS', 'HONDA'] },
    { code: 'CAT-BATTERIES', name: 'Lead-Acid & Deep Cycle Batteries', level: 1, businessEditions: ['CUMMINS', 'HONDA', 'SOLAR'] },
    { code: 'CAT-ELECTRICALS', name: 'AVRs, Actuators & Switchgear', level: 1, businessEditions: ['CUMMINS', 'HONDA', 'SOLAR'] },
  ];

  const categories = {};
  for (const cat of categoryDefs) {
    let doc = await Category.findOne({ code: cat.code });
    if (!doc) {
      doc = await Category.create({ ...cat, createdBy: adminUser._id });
    }
    categories[cat.code] = doc;
  }
  console.log('✓ Product categories initialized');

  // 5. Products (25 Realistic Equipment & Spares)
  const productDefs = [
    // Cummins Generators
    { sku: 'CUM-C250D5', name: 'Cummins C250D5 250kVA Silent Industrial DG Set', category: categories['CAT-CUM-GEN']._id, brand: 'Cummins', unit: 'NOS', hsnCode: '85021100', gstRate: 18, purchasePrice: 1350000, sellingPrice: 1680000, minimumStock: 2, businessEditions: ['CUMMINS'], customAttributes: { engine: '6CTA8.3-G2', alternator: 'Stamford UCDI274K', kva: 250 } },
    { sku: 'CUM-C125D5', name: 'Cummins C125D5 125kVA Acoustic Canopy DG Set', category: categories['CAT-CUM-GEN']._id, brand: 'Cummins', unit: 'NOS', hsnCode: '85021100', gstRate: 18, purchasePrice: 780000, sellingPrice: 995000, minimumStock: 3, businessEditions: ['CUMMINS'], customAttributes: { engine: '6BTA5.9-G2', alternator: 'Stamford UCI274D', kva: 125 } },
    { sku: 'CUM-C500D5', name: 'Cummins C500D5 500kVA Heavy Duty Prime Power DG Set', category: categories['CAT-CUM-GEN']._id, brand: 'Cummins', unit: 'NOS', hsnCode: '85021100', gstRate: 18, purchasePrice: 2850000, sellingPrice: 3450000, minimumStock: 1, businessEditions: ['CUMMINS'], customAttributes: { engine: 'QSX15-G8', alternator: 'Stamford HCI534C', kva: 500 } },
    { sku: 'CUM-C62D5', name: 'Cummins C62D5 62.5kVA Silent Commercial Generator', category: categories['CAT-CUM-GEN']._id, brand: 'Cummins', unit: 'NOS', hsnCode: '85021100', gstRate: 18, purchasePrice: 480000, sellingPrice: 620000, minimumStock: 4, businessEditions: ['CUMMINS'], customAttributes: { engine: '4BTA3.9-G2', alternator: 'Stamford SOL2-P1', kva: 62.5 } },

    // Honda Generators
    { sku: 'HON-EU70IS', name: 'Honda EU70is 7kVA Silent Fuel-Injected Inverter Generator', category: categories['CAT-HON-GEN']._id, brand: 'Honda', unit: 'NOS', hsnCode: '85022010', gstRate: 18, purchasePrice: 195000, sellingPrice: 245000, minimumStock: 5, businessEditions: ['HONDA'], customAttributes: { engine: 'GX390 EFI', output: '7000W Pure Sine', fuel: 'Petrol' } },
    { sku: 'HON-EU30IS', name: 'Honda EU30is 3kVA Handy Silent Inverter Generator', category: categories['CAT-HON-GEN']._id, brand: 'Honda', unit: 'NOS', hsnCode: '85022010', gstRate: 18, purchasePrice: 92000, sellingPrice: 118000, minimumStock: 6, businessEditions: ['HONDA'], customAttributes: { engine: 'GX200', output: '3000W', fuel: 'Petrol' } },
    { sku: 'HON-EP1000', name: 'Honda EP1000 1kVA Commercial Portable Generator', category: categories['CAT-HON-GEN']._id, brand: 'Honda', unit: 'NOS', hsnCode: '85022010', gstRate: 18, purchasePrice: 28000, sellingPrice: 36500, minimumStock: 10, businessEditions: ['HONDA'], customAttributes: { engine: 'GX80D', output: '850VA', fuel: 'Petrol' } },
    { sku: 'HON-EU22I', name: 'Honda EU22i 2.2kVA Ultra-Light Inverter Generator', category: categories['CAT-HON-GEN']._id, brand: 'Honda', unit: 'NOS', hsnCode: '85022010', gstRate: 18, purchasePrice: 68000, sellingPrice: 87500, minimumStock: 8, businessEditions: ['HONDA'], customAttributes: { engine: 'GXR120', output: '2200W', fuel: 'Petrol' } },

    // Solar Equipment
    { sku: 'SOL-PRO-50KW', name: 'SolarGrid-Pro 50kW Smart Hybrid Array & MPPT Inverter', category: categories['CAT-SOLAR-SYS']._id, brand: 'SolarGrid', unit: 'SET', hsnCode: '85414300', gstRate: 12, purchasePrice: 1450000, sellingPrice: 1890000, minimumStock: 2, businessEditions: ['SOLAR'], customAttributes: { panels: '92 x 540W Bifacial', inverter: 'Sungrow SG50CX' } },
    { sku: 'SOL-PRO-20KW', name: 'SolarGrid-Pro 20kW Rooftop Commercial Grid-Tie System', category: categories['CAT-SOLAR-SYS']._id, brand: 'SolarGrid', unit: 'SET', hsnCode: '85414300', gstRate: 12, purchasePrice: 680000, sellingPrice: 890000, minimumStock: 3, businessEditions: ['SOLAR'], customAttributes: { panels: '38 x 540W Bifacial', inverter: 'GoodWe GW20K-DT' } },
    { sku: 'SOL-PRO-100KW', name: 'SolarGrid-Pro 100kW Industrial High-Yield Array Package', category: categories['CAT-SOLAR-SYS']._id, brand: 'SolarGrid', unit: 'SET', hsnCode: '85414300', gstRate: 12, purchasePrice: 2950000, sellingPrice: 3750000, minimumStock: 1, businessEditions: ['SOLAR'], customAttributes: { panels: '185 x 540W Bifacial', inverter: 'Sungrow SG110CX' } },
    { sku: 'SOL-INV-SUNGROW-50', name: 'Sungrow 50kW 3-Phase Commercial Grid Inverter (SG50CX)', category: categories['CAT-SOLAR-SYS']._id, brand: 'Sungrow', unit: 'NOS', hsnCode: '85044090', gstRate: 18, purchasePrice: 198000, sellingPrice: 255000, minimumStock: 4, businessEditions: ['SOLAR'], customAttributes: { mpptChannels: 5, efficiency: '98.7%' } },
    { sku: 'SOL-PANEL-WAAREE-540', name: 'Waaree 540W Mono PERC Bifacial Glass-to-Glass Solar Panel', category: categories['CAT-SOLAR-SYS']._id, brand: 'Waaree', unit: 'NOS', hsnCode: '85414300', gstRate: 12, purchasePrice: 8200, sellingPrice: 11400, minimumStock: 60, businessEditions: ['SOLAR'], customAttributes: { wattage: 540, cellType: 'Mono PERC 144 Half-cut' } },

    // Spares, Lubricants & Consumables
    { sku: 'LUB-VAL-15W40-20L', name: 'Valvoline Premium Blue 15W-40 CI-4 Plus Engine Oil (20L Drum)', category: categories['CAT-LUBRICANTS']._id, brand: 'Valvoline', unit: 'NOS', hsnCode: '27101981', gstRate: 18, purchasePrice: 4200, sellingPrice: 5850, minimumStock: 25, businessEditions: ['CUMMINS'], customAttributes: { viscosity: '15W-40', approval: 'Cummins CES 20078' } },
    { sku: 'LUB-SHELL-R4-208L', name: 'Shell Rimula R4 X 15W-40 Heavy Duty Diesel Oil (208L Barrel)', category: categories['CAT-LUBRICANTS']._id, brand: 'Shell', unit: 'NOS', hsnCode: '27101981', gstRate: 18, purchasePrice: 38500, sellingPrice: 49000, minimumStock: 5, businessEditions: ['CUMMINS'], customAttributes: { packSize: '208L' } },
    { sku: 'FLT-FG-LF9009', name: 'Fleetguard LF9009 Combination Venturi Full-Flow Lube Filter', category: categories['CAT-FILTERS']._id, brand: 'Fleetguard', unit: 'NOS', hsnCode: '84212300', gstRate: 18, purchasePrice: 1450, sellingPrice: 2250, minimumStock: 40, businessEditions: ['CUMMINS'], customAttributes: { thread: '1-1/2-16', media: 'StrataPore' } },
    { sku: 'FLT-FG-FS1000', name: 'Fleetguard FS1000 Fuel Water Separator Spin-on Filter', category: categories['CAT-FILTERS']._id, brand: 'Fleetguard', unit: 'NOS', hsnCode: '84212300', gstRate: 18, purchasePrice: 1650, sellingPrice: 2480, minimumStock: 35, businessEditions: ['CUMMINS'], customAttributes: { efficiency: '10 Micron' } },
    { sku: 'FLT-FG-AF25557', name: 'Fleetguard AF25557 Primary RadialSeal Air Filter Element', category: categories['CAT-FILTERS']._id, brand: 'Fleetguard', unit: 'NOS', hsnCode: '84213100', gstRate: 18, purchasePrice: 2100, sellingPrice: 3200, minimumStock: 20, businessEditions: ['CUMMINS'], customAttributes: { type: 'RadialSeal' } },
    { sku: 'FLT-HON-AIR-EU70', name: 'Honda Genuine Air Filter Sponge Element for EU70is', category: categories['CAT-FILTERS']._id, brand: 'Honda', unit: 'NOS', hsnCode: '84213100', gstRate: 18, purchasePrice: 480, sellingPrice: 850, minimumStock: 25, businessEditions: ['HONDA'] },
    { sku: 'BAT-EXD-180AH', name: 'Exide Express 180Ah 12V Commercial Generator Cranking Battery', category: categories['CAT-BATTERIES']._id, brand: 'Exide', unit: 'NOS', hsnCode: '85072000', gstRate: 28, purchasePrice: 9800, sellingPrice: 13900, minimumStock: 15, businessEditions: ['CUMMINS'], customAttributes: { capacity: '180Ah', warranty: '36 Months' } },
    { sku: 'BAT-AMR-100AH', name: 'Amaron Hi-Life 12V 100Ah Maintenance Free Battery', category: categories['CAT-BATTERIES']._id, brand: 'Amaron', unit: 'NOS', hsnCode: '85072000', gstRate: 28, purchasePrice: 6200, sellingPrice: 8950, minimumStock: 15, businessEditions: ['CUMMINS', 'HONDA'] },
    { sku: 'BLT-GATES-VEE-C83', name: 'Gates Quad-Power Raw Edge Molded Cogged V-Belt (Cummins 8.3L)', category: categories['CAT-ELECTRICALS']._id, brand: 'Gates', unit: 'SET', hsnCode: '40103990', gstRate: 18, purchasePrice: 1800, sellingPrice: 2850, minimumStock: 18, businessEditions: ['CUMMINS'] },
    { sku: 'ELC-AVR-MX341', name: 'Stamford AVR MX341 2-Phase PMG Sensing Automatic Voltage Regulator', category: categories['CAT-ELECTRICALS']._id, brand: 'Stamford', unit: 'NOS', hsnCode: '90328910', gstRate: 18, purchasePrice: 8500, sellingPrice: 13200, minimumStock: 8, businessEditions: ['CUMMINS'], customAttributes: { sensing: '190-264V ac' } },
    { sku: 'ELC-ATS-400A', name: 'Schneider Electric 400A 4-Pole Motorized Automatic Transfer Switch', category: categories['CAT-ELECTRICALS']._id, brand: 'Schneider', unit: 'NOS', hsnCode: '85365090', gstRate: 18, purchasePrice: 42000, sellingPrice: 58000, minimumStock: 4, businessEditions: ['CUMMINS', 'SOLAR'] },
    { sku: 'LUB-COOL-OAT-20L', name: 'Fleetguard Fleetcool OAT Extended Life Premix Engine Coolant (20L)', category: categories['CAT-LUBRICANTS']._id, brand: 'Fleetguard', unit: 'NOS', hsnCode: '38200000', gstRate: 18, purchasePrice: 2600, sellingPrice: 3800, minimumStock: 30, businessEditions: ['CUMMINS'], customAttributes: { life: '6 Years / 6000 Hours' } },
  ];

  const products = {};
  for (const p of productDefs) {
    let doc = await Product.findOne({ sku: p.sku });
    if (!doc) {
      doc = await Product.create({ ...p, createdBy: adminUser._id });
    }
    products[p.sku] = doc;

    // Initialize Stock Balance across the 4 warehouses
    for (let i = 0; i < warehouses.length; i++) {
      const wh = warehouses[i];
      let bal = await StockBalance.findOne({ product: doc._id, warehouse: wh._id });
      if (!bal) {
        const qty = i === 0 ? (p.minimumStock * 4) : (p.minimumStock * 2);
        await StockBalance.create({ product: doc._id, warehouse: wh._id, quantity: qty, reservedQty: 0 });
      }
    }
  }
  console.log(`✓ Products & Stock Balances initialized: ${Object.keys(products).length} products across 4 warehouses`);

  // 6. Customers (20 Realistic Enterprise & Commercial Clients)
  const customerDefs = [
    { customerId: 'CUST-00001', firstName: 'Dr. K.', lastName: 'Hariprasad', companyName: 'Apollo Specialty Hospitals', mobile: '9840182736', email: 'procurement@apollohospitals.com', gstin: '33AAACA0892D1ZV', businessEditions: ['CUMMINS'], source: 'REFERENCE', address: { line1: '21 Greams Lane, Thousand Lights', city: 'Chennai', state: 'Tamil Nadu', pincode: '600006' } },
    { customerId: 'CUST-00002', firstName: 'Vikram', lastName: 'Cotah', companyName: 'ITC Grand Chola Luxury Collection', mobile: '9841029384', email: 'chief.engineer@itchotels.in', gstin: '33AAACI1289J1ZX', businessEditions: ['CUMMINS'], source: 'ONLINE', address: { line1: '63 Mount Road, Guindy', city: 'Chennai', state: 'Tamil Nadu', pincode: '600032' } },
    { customerId: 'CUST-00003', firstName: 'Percy', lastName: 'Avari', companyName: 'Taj Coromandel Luxury Hotel', mobile: '9840339911', email: 'engineering.coromandel@tajhotels.com', gstin: '33AAACT1984K1Z2', businessEditions: ['CUMMINS'], source: 'REFERENCE', address: { line1: '37 Mahatma Gandhi Road, Nungambakkam', city: 'Chennai', state: 'Tamil Nadu', pincode: '600034' } },
    { customerId: 'CUST-00004', firstName: 'S. N.', lastName: 'Subrahmanyan', companyName: 'Larsen & Toubro Construction HQ', mobile: '9840918273', email: 'plantmachinery@lntecc.com', gstin: '33AAACL0140P1ZU', businessEditions: ['CUMMINS', 'SOLAR'], source: 'CAMPAIGN', address: { line1: 'Mount Poonamallee Road, Manapakkam', city: 'Chennai', state: 'Tamil Nadu', pincode: '600089' } },
    { customerId: 'CUST-00005', firstName: 'Unsoo', lastName: 'Kim', companyName: 'Hyundai Motor India Limited', mobile: '9841827364', email: 'facilities@hmil.net', gstin: '33AAACH5829E1ZW', businessEditions: ['CUMMINS'], source: 'REFERENCE', address: { line1: 'Plot H-1, SIPCOT Industrial Park, Irungattukottai', city: 'Sriperumbudur', state: 'Tamil Nadu', pincode: '602117' } },
    { customerId: 'CUST-00006', firstName: 'C. K.', lastName: 'Venkataraman', companyName: 'Titan Company Limited (Precision Division)', mobile: '9845029384', email: 'energy@titan.co.in', gstin: '33AAACT2839F1Z1', businessEditions: ['CUMMINS', 'SOLAR'], source: 'REFERENCE', address: { line1: 'Plot 3, SIPCOT Industrial Complex', city: 'Hosur', state: 'Tamil Nadu', pincode: '635126' } },
    { customerId: 'CUST-00007', firstName: 'Sridhar', lastName: 'Vembu', companyName: 'Zoho Corporation Global HQ', mobile: '9840192837', email: 'infra-energy@zohocorp.com', gstin: '33AAACZ9821L1ZB', businessEditions: ['SOLAR', 'CUMMINS'], source: 'CAMPAIGN', address: { line1: 'Estancia IT Park, GST Road, Vallanchery', city: 'Guduvanchery', state: 'Tamil Nadu', pincode: '603202' } },
    { customerId: 'CUST-00008', firstName: 'Irfan', lastName: 'Razack', companyName: 'Prestige Tech Park Facilities Ltd', mobile: '9845182736', email: 'operations@prestigeconstructions.com', gstin: '29AAACP8472M1ZD', businessEditions: ['CUMMINS'], source: 'COLD_CALL', address: { line1: 'Marathahalli-Sarjapur Outer Ring Road, Kadubeesanahalli', city: 'Bengaluru', state: 'Karnataka', pincode: '560103' } },
    { customerId: 'CUST-00009', firstName: 'Dr. P.', lastName: 'Sathyanarayanan', companyName: 'SRM Institute of Science & Technology', mobile: '9840283746', email: 'maintenance@srmist.edu.in', gstin: '33AAATS3928G1Z9', businessEditions: ['CUMMINS', 'SOLAR'], source: 'WALK_IN', address: { line1: 'SRM Nagar, Potheri', city: 'Kattankulathur', state: 'Tamil Nadu', pincode: '603203' } },
    { customerId: 'CUST-00010', firstName: 'B.', lastName: 'Santhanam', companyName: 'Saint-Gobain India World Glass Complex', mobile: '9841928374', email: 'utilities@saint-gobain.com', gstin: '33AAACS1829H1Z0', businessEditions: ['CUMMINS'], source: 'REFERENCE', address: { line1: 'Plot A-1, SIPCOT Industrial Park', city: 'Sriperumbudur', state: 'Tamil Nadu', pincode: '602105' } },
    { customerId: 'CUST-00011', firstName: 'L.', lastName: 'Gopalakrishnan', companyName: 'PSG & Sons Charities & Hospitals', mobile: '9842219283', email: 'procurement@psgtech.edu', gstin: '33AAATP1284D1ZX', businessEditions: ['CUMMINS', 'HONDA'], source: 'REFERENCE', address: { line1: 'Post Box 1609, Avinashi Road, Peelamedu', city: 'Coimbatore', state: 'Tamil Nadu', pincode: '641004' } },
    { customerId: 'CUST-00012', firstName: 'G.', lastName: 'Rajendran', companyName: 'GRT Grand Hotel & Jewel Palace', mobile: '9840392817', email: 'stores@grtjewels.com', gstin: '33AAACG2938J1ZK', businessEditions: ['HONDA', 'CUMMINS'], source: 'WALK_IN', address: { line1: '120 Sir Thyagaraya Road, Pondy Bazaar, T. Nagar', city: 'Chennai', state: 'Tamil Nadu', pincode: '600017' } },
    { customerId: 'CUST-00013', firstName: 'T. K.', lastName: 'Balaji', companyName: 'Lucas TVS Auto Electricals Ltd', mobile: '9840482910', email: 'energy@lucas-tvs.com', gstin: '33AAACL1928C1ZP', businessEditions: ['CUMMINS'], source: 'CAMPAIGN', address: { line1: 'MTH Road, Padi', city: 'Chennai', state: 'Tamil Nadu', pincode: '600050' } },
    { customerId: 'CUST-00014', firstName: 'S.', lastName: 'Yogarathinam', companyName: 'Saravana Stores Elite Mega Mart', mobile: '9840582918', email: 'saravana.elite@saravanastores.in', gstin: '33AAACS4829K1Z4', businessEditions: ['HONDA'], source: 'WALK_IN', address: { line1: '3 Usman Road, Panagal Park, T. Nagar', city: 'Chennai', state: 'Tamil Nadu', pincode: '600017' } },
    { customerId: 'CUST-00015', firstName: 'K. T.', lastName: 'Venkatesan', companyName: 'Adyar Ananda Bhavan Sweets & Snacks', mobile: '9840682919', email: 'engineering@aabsweets.in', gstin: '33AAACA3829L1Z7', businessEditions: ['HONDA'], source: 'REFERENCE', address: { line1: '19 Lattice Bridge Road, Adyar', city: 'Chennai', state: 'Tamil Nadu', pincode: '600020' } },
    { customerId: 'CUST-00016', firstName: 'Gokulam', lastName: 'Gopalan', companyName: 'Gokulam Park Hotel & Convention Center', mobile: '9841782912', email: 'generalmanager@gokulamparkchennai.com', gstin: '33AAACG9281M1Z2', businessEditions: ['HONDA', 'CUMMINS'], source: 'ONLINE', address: { line1: '1 Jawaharlal Nehru Road, Koyambedu', city: 'Chennai', state: 'Tamil Nadu', pincode: '600107' } },
    { customerId: 'CUST-00017', firstName: 'Dr. S.', lastName: 'Gurushankar', companyName: 'Meenakshi Mission Hospital & Research Centre', mobile: '9842182930', email: 'chiefengineer@mmhrc.in', gstin: '33AAACM3928N1Z5', businessEditions: ['CUMMINS'], source: 'REFERENCE', address: { line1: 'Lake Area, Melur Road', city: 'Madurai', state: 'Tamil Nadu', pincode: '625107' } },
    { customerId: 'CUST-00018', firstName: 'R.', lastName: 'Palaniswami', companyName: 'GreenField Agri Farms & Cold Storage Ltd', mobile: '9842819283', email: 'greenfield.coldstorage@gmail.com', gstin: '33AAACG1928B1ZS', businessEditions: ['SOLAR'], source: 'CAMPAIGN', address: { line1: 'SF 214, Valparai Main Road, Makkinampatti', city: 'Pollachi', state: 'Tamil Nadu', pincode: '642003' } },
    { customerId: 'CUST-00019', firstName: 'K.', lastName: 'Nachimuthu', companyName: 'Sunshine Agro Solar Tech Park', mobile: '9842918274', email: 'sunshineagro.solar@yahoo.com', gstin: '33AAACS9281R1ZT', businessEditions: ['SOLAR'], source: 'ONLINE', address: { line1: 'Palani Road, Bodipatti', city: 'Udumalaipettai', state: 'Tamil Nadu', pincode: '642154' } },
    { customerId: 'CUST-00020', firstName: 'Prof. R.', lastName: 'Kathiresan', companyName: 'Rajah Muthiah Medical College & Hospital', mobile: '9843019283', email: 'hospitaladmin@annamalaiuniv.ac.in', gstin: '33AAATA1928U1ZV', businessEditions: ['CUMMINS'], source: 'OTHER', address: { line1: 'Annamalai Nagar', city: 'Chidambaram', state: 'Tamil Nadu', pincode: '608002' } },
  ];

  const customers = [];
  for (const c of customerDefs) {
    let doc = await Customer.findOne({ customerId: c.customerId });
    if (!doc) {
      doc = await Customer.create({ ...c, assignedTo: staffUsers['Priya']._id, createdBy: adminUser._id });
    }
    customers.push(doc);
  }
  console.log(`✓ Customers verified: ${customers.length} enterprise accounts`);

  // 7. Enquiries (20 Diverse Inquiries Across Editions)
  const enquiryDefs = [
    { enquiryId: 'ENQ-00001', customer: customers[0]._id, businessEdition: 'CUMMINS', enquiryType: 'GENERATOR', priority: 'HIGH', status: 'WON', estimatedValue: 3360000, source: 'REFERENCE', requirementDescription: 'Turnkey supply of 2x Cummins C250D5 silent generators for the new ICU and surgical tower with automatic changeover ATS panels.' },
    { enquiryId: 'ENQ-00002', customer: customers[1]._id, businessEdition: 'CUMMINS', enquiryType: 'SERVICE', priority: 'HIGH', status: 'WON', estimatedValue: 450000, source: 'ONLINE', requirementDescription: 'Comprehensive annual AMC contract renewal including Fleetguard filters, Coolant OAT, and round-the-clock standby technician support.' },
    { enquiryId: 'ENQ-00003', customer: customers[2]._id, businessEdition: 'CUMMINS', enquiryType: 'SPARE_PARTS', priority: 'MEDIUM', status: 'QUOTATION_SENT', estimatedValue: 185000, source: 'REFERENCE', requirementDescription: 'Emergency replacement of Stamford MX341 AVR and drive belts for 500kVA backup diesel generator.' },
    { enquiryId: 'ENQ-00004', customer: customers[3]._id, businessEdition: 'SOLAR', enquiryType: 'SOLAR', priority: 'HIGH', status: 'IN_DISCUSSION', estimatedValue: 7500000, source: 'CAMPAIGN', requirementDescription: 'Design and installation of 200kW bifacial commercial rooftop solar PV plant with Sungrow string inverters for admin block.' },
    { enquiryId: 'ENQ-00005', customer: customers[4]._id, businessEdition: 'CUMMINS', enquiryType: 'GENERATOR', priority: 'HIGH', status: 'WON', estimatedValue: 6900000, source: 'REFERENCE', requirementDescription: 'Procurement of 2x Cummins C500D5 heavy duty prime generators for stamping press and paint shop backup power.' },
    { enquiryId: 'ENQ-00006', customer: customers[5]._id, businessEdition: 'SOLAR', enquiryType: 'SOLAR', priority: 'MEDIUM', status: 'QUALIFIED', estimatedValue: 3750000, source: 'REFERENCE', requirementDescription: '100kW rooftop captive solar power plant for watch component precision machining shop floor.' },
    { enquiryId: 'ENQ-00007', customer: customers[6]._id, businessEdition: 'SOLAR', enquiryType: 'SOLAR', priority: 'HIGH', status: 'WON', estimatedValue: 5670000, source: 'CAMPAIGN', requirementDescription: '3x SolarGrid-Pro 50kW hybrid arrays for zero-carbon campus initiative with battery energy storage integration.' },
    { enquiryId: 'ENQ-00008', customer: customers[7]._id, businessEdition: 'CUMMINS', enquiryType: 'SERVICE', priority: 'MEDIUM', status: 'ASSIGNED', estimatedValue: 650000, source: 'COLD_CALL', requirementDescription: 'Major 1000-hour top-overhaul and decarbonization of 3x 500kVA DG sets across IT park basements.' },
    { enquiryId: 'ENQ-00009', customer: customers[8]._id, businessEdition: 'CUMMINS', enquiryType: 'GENERATOR', priority: 'HIGH', status: 'WON', estimatedValue: 1990000, source: 'WALK_IN', requirementDescription: '2x Cummins C125D5 silent acoustic generators for central server data center and biotechnology laboratory.' },
    { enquiryId: 'ENQ-00010', customer: customers[9]._id, businessEdition: 'CUMMINS', enquiryType: 'SPARE_PARTS', priority: 'HIGH', status: 'QUOTATION_SENT', estimatedValue: 320000, source: 'REFERENCE', requirementDescription: 'Bulk supply of Valvoline 15W-40 CI-4 oil drums, Fleetguard LF9009 oil filters, and FS1000 fuel separators.' },
    { enquiryId: 'ENQ-00011', customer: customers[10]._id, businessEdition: 'HONDA', enquiryType: 'GENERATOR', priority: 'MEDIUM', status: 'WON', estimatedValue: 490000, source: 'REFERENCE', requirementDescription: '2x Honda EU70is silent fuel-injected generators for mobile medical diagnostics camp vans.' },
    { enquiryId: 'ENQ-00012', customer: customers[11]._id, businessEdition: 'HONDA', enquiryType: 'GENERATOR', priority: 'MEDIUM', status: 'WON', estimatedValue: 735000, source: 'WALK_IN', requirementDescription: '3x Honda EU70is inverter generators for banquet hall and outdoor rooftop garden events.' },
    { enquiryId: 'ENQ-00013', customer: customers[12]._id, businessEdition: 'CUMMINS', enquiryType: 'SERVICE', priority: 'HIGH', status: 'IN_DISCUSSION', estimatedValue: 280000, source: 'CAMPAIGN', requirementDescription: 'Periodic 250-hour B-check maintenance and vibration analysis for factory power plant.' },
    { enquiryId: 'ENQ-00014', customer: customers[13]._id, businessEdition: 'HONDA', enquiryType: 'GENERATOR', priority: 'LOW', status: 'WON', estimatedValue: 354000, source: 'WALK_IN', requirementDescription: '3x Honda EU30is portable inverter generators for bill desk and jewellery display case lighting.' },
    { enquiryId: 'ENQ-00015', customer: customers[14]._id, businessEdition: 'HONDA', enquiryType: 'GENERATOR', priority: 'HIGH', status: 'WON', estimatedValue: 490000, source: 'REFERENCE', requirementDescription: '2x Honda EU70is silent generators for sweet manufacturing kitchen cold room compressors.' },
    { enquiryId: 'ENQ-00016', customer: customers[15]._id, businessEdition: 'HONDA', enquiryType: 'GENERATOR', priority: 'LOW', status: 'ASSIGNED', estimatedValue: 175000, source: 'ONLINE', requirementDescription: '2x Honda EU22i portable generators for outdoor catering and poolside buffet lighting.' },
    { enquiryId: 'ENQ-00017', customer: customers[16]._id, businessEdition: 'CUMMINS', enquiryType: 'GENERATOR', priority: 'HIGH', status: 'WON', estimatedValue: 3360000, source: 'REFERENCE', requirementDescription: '2x Cummins C250D5 silent acoustic generators for cardiac catheterization lab and emergency trauma unit.' },
    { enquiryId: 'ENQ-00018', customer: customers[17]._id, businessEdition: 'SOLAR', enquiryType: 'SOLAR', priority: 'HIGH', status: 'WON', estimatedValue: 1890000, source: 'CAMPAIGN', requirementDescription: 'SolarGrid-Pro 50kW smart hybrid array for agricultural cold storage banana ripening chambers.' },
    { enquiryId: 'ENQ-00019', customer: customers[18]._id, businessEdition: 'SOLAR', enquiryType: 'SOLAR', priority: 'MEDIUM', status: 'QUALIFIED', estimatedValue: 890000, source: 'ONLINE', requirementDescription: 'SolarGrid-Pro 20kW rooftop array for organic fertilizer processing plant.' },
    { enquiryId: 'ENQ-00020', customer: customers[19]._id, businessEdition: 'CUMMINS', enquiryType: 'SERVICE', priority: 'MEDIUM', status: 'NEW', estimatedValue: 520000, source: 'OTHER', requirementDescription: 'Annual maintenance contract inspection and battery replacement for 2x hospital campus diesel generators.' },
  ];

  const enquiries = [];
  for (const eq of enquiryDefs) {
    let doc = await Enquiry.findOne({ enquiryId: eq.enquiryId });
    if (!doc) {
      doc = await Enquiry.create({ ...eq, assignedTo: staffUsers['Priya']._id, createdBy: adminUser._id });
    }
    enquiries.push(doc);
  }
  console.log(`✓ Enquiries verified: ${enquiries.length} requirements tracked`);

  // 8. Quotations & Quotation Line Items (15 Quotations)
  const quotationDefs = [
    { quotationNumber: 'QT-CUM-2026-00001', enquiry: enquiries[0]._id, customer: customers[0]._id, businessEdition: 'CUMMINS', status: 'CONVERTED', paymentTerms: '30% Advance, 70% against delivery', deliveryTerms: 'Within 2 weeks at site', items: [{ product: products['CUM-C250D5']._id, description: 'Cummins C250D5 250kVA Silent DG Set', quantity: 2, unitPrice: 1680000, taxRate: 18 }] },
    { quotationNumber: 'QT-CUM-2026-00002', enquiry: enquiries[1]._id, customer: customers[1]._id, businessEdition: 'CUMMINS', status: 'CONVERTED', paymentTerms: 'Quarterly advance', deliveryTerms: 'Immediate service onset', items: [{ product: products['LUB-VAL-15W40-20L']._id, description: 'Annual AMC Service Package with Valvoline 15W40 Oil', quantity: 12, unitPrice: 5850, taxRate: 18 }, { product: products['FLT-FG-LF9009']._id, description: 'Fleetguard LF9009 Lube Filters', quantity: 12, unitPrice: 2250, taxRate: 18 }] },
    { quotationNumber: 'QT-CUM-2026-00003', enquiry: enquiries[2]._id, customer: customers[2]._id, businessEdition: 'CUMMINS', status: 'SENT', paymentTerms: '100% on delivery', deliveryTerms: 'Ex-Stock Chennai Hub', items: [{ product: products['ELC-AVR-MX341']._id, description: 'Stamford AVR MX341 Voltage Regulator', quantity: 1, unitPrice: 13200, taxRate: 18 }, { product: products['BLT-GATES-VEE-C83']._id, description: 'Gates Molded Cogged V-Belt Set', quantity: 2, unitPrice: 2850, taxRate: 18 }] },
    { quotationNumber: 'QT-SOL-2026-00004', enquiry: enquiries[3]._id, customer: customers[3]._id, businessEdition: 'SOLAR', status: 'APPROVED', paymentTerms: 'Milestone based 40-40-20', deliveryTerms: '4 Weeks installation', items: [{ product: products['SOL-PRO-100KW']._id, description: 'SolarGrid-Pro 100kW Industrial Rooftop Array Package', quantity: 2, unitPrice: 3750000, taxRate: 12 }] },
    { quotationNumber: 'QT-CUM-2026-00005', enquiry: enquiries[4]._id, customer: customers[4]._id, businessEdition: 'CUMMINS', status: 'CONVERTED', paymentTerms: 'LC 60 Days', deliveryTerms: 'Site delivery Sriperumbudur', items: [{ product: products['CUM-C500D5']._id, description: 'Cummins C500D5 500kVA Heavy Duty DG Set', quantity: 2, unitPrice: 3450000, taxRate: 18 }] },
    { quotationNumber: 'QT-SOL-2026-00006', enquiry: enquiries[5]._id, customer: customers[5]._id, businessEdition: 'SOLAR', status: 'SENT', paymentTerms: '25% Advance, balance against delivery', deliveryTerms: '3 Weeks site readiness', items: [{ product: products['SOL-PRO-100KW']._id, description: 'SolarGrid-Pro 100kW Turnkey Solar Package', quantity: 1, unitPrice: 3750000, taxRate: 12 }] },
    { quotationNumber: 'QT-SOL-2026-00007', enquiry: enquiries[6]._id, customer: customers[6]._id, businessEdition: 'SOLAR', status: 'CONVERTED', paymentTerms: 'Immediate wire transfer', deliveryTerms: '2 Weeks Estancia campus', items: [{ product: products['SOL-PRO-50KW']._id, description: 'SolarGrid-Pro 50kW Smart Hybrid Array & MPPT Inverter', quantity: 3, unitPrice: 1890000, taxRate: 12 }] },
    { quotationNumber: 'QT-CUM-2026-00008', enquiry: enquiries[7]._id, customer: customers[7]._id, businessEdition: 'CUMMINS', status: 'DRAFT', paymentTerms: 'Net 30 Days', deliveryTerms: 'Scheduled shutdown window', items: [{ product: products['LUB-SHELL-R4-208L']._id, description: 'Shell Rimula R4 X 208L Barrel Overhaul Supply', quantity: 2, unitPrice: 49000, taxRate: 18 }] },
    { quotationNumber: 'QT-CUM-2026-00009', enquiry: enquiries[8]._id, customer: customers[8]._id, businessEdition: 'CUMMINS', status: 'CONVERTED', paymentTerms: '50% advance, balance on commissioning', deliveryTerms: '10 Days Kattankulathur', items: [{ product: products['CUM-C125D5']._id, description: 'Cummins C125D5 125kVA Acoustic Canopy DG Set', quantity: 2, unitPrice: 995000, taxRate: 18 }] },
    { quotationNumber: 'QT-CUM-2026-00010', enquiry: enquiries[9]._id, customer: customers[9]._id, businessEdition: 'CUMMINS', status: 'SENT', paymentTerms: 'Net 45 Days', deliveryTerms: 'Direct to Sriperumbudur stores', items: [{ product: products['FLT-FG-LF9009']._id, description: 'Fleetguard LF9009 Filter Lot', quantity: 20, unitPrice: 2250, taxRate: 18 }, { product: products['FLT-FG-FS1000']._id, description: 'Fleetguard FS1000 Fuel Water Separator', quantity: 20, unitPrice: 2480, taxRate: 18 }] },
    { quotationNumber: 'QT-HON-2026-00011', enquiry: enquiries[10]._id, customer: customers[10]._id, businessEdition: 'HONDA', status: 'CONVERTED', paymentTerms: '100% on delivery', deliveryTerms: 'Ex-depot Coimbatore', items: [{ product: products['HON-EU70IS']._id, description: 'Honda EU70is 7kVA Silent Inverter DG Set', quantity: 2, unitPrice: 245000, taxRate: 18 }] },
    { quotationNumber: 'QT-HON-2026-00012', enquiry: enquiries[11]._id, customer: customers[11]._id, businessEdition: 'HONDA', status: 'CONVERTED', paymentTerms: 'Immediate payment', deliveryTerms: 'T. Nagar delivery', items: [{ product: products['HON-EU70IS']._id, description: 'Honda EU70is Inverter DG Set', quantity: 3, unitPrice: 245000, taxRate: 18 }] },
    { quotationNumber: 'QT-HON-2026-00013', enquiry: enquiries[13]._id, customer: customers[13]._id, businessEdition: 'HONDA', status: 'CONVERTED', paymentTerms: 'Spot payment', deliveryTerms: 'Same day store dispatch', items: [{ product: products['HON-EU30IS']._id, description: 'Honda EU30is 3kVA Inverter DG Set', quantity: 3, unitPrice: 118000, taxRate: 18 }] },
    { quotationNumber: 'QT-HON-2026-00014', enquiry: enquiries[14]._id, customer: customers[14]._id, businessEdition: 'HONDA', status: 'CONVERTED', paymentTerms: 'Immediate RTGS', deliveryTerms: 'Adyar central kitchen', items: [{ product: products['HON-EU70IS']._id, description: 'Honda EU70is Inverter DG Set', quantity: 2, unitPrice: 245000, taxRate: 18 }] },
    { quotationNumber: 'QT-CUM-2026-00015', enquiry: enquiries[16]._id, customer: customers[16]._id, businessEdition: 'CUMMINS', status: 'CONVERTED', paymentTerms: 'Hospital trust sanction', deliveryTerms: 'Madurai emergency wing', items: [{ product: products['CUM-C250D5']._id, description: 'Cummins C250D5 250kVA Silent DG Set', quantity: 2, unitPrice: 1680000, taxRate: 18 }] },
  ];

  const quotations = [];
  for (const q of quotationDefs) {
    let doc = await Quotation.findOne({ quotationNumber: q.quotationNumber });
    let subtotal = 0;
    let totalTax = 0;

    for (const it of q.items) {
      const lineSub = it.quantity * it.unitPrice;
      const lineTax = (lineSub * it.taxRate) / 100;
      subtotal += lineSub;
      totalTax += lineTax;
    }
    const grandTotal = subtotal + totalTax;

    if (!doc) {
      doc = await Quotation.create({
        quotationNumber: q.quotationNumber,
        enquiry: q.enquiry,
        customer: q.customer,
        businessEdition: q.businessEdition,
        status: q.status,
        paymentTerms: q.paymentTerms,
        deliveryTerms: q.deliveryTerms,
        subtotal,
        totalTax,
        grandTotal,
        approvedBy: adminUser._id,
        approvedAt: new Date(),
        createdBy: staffUsers['Priya']._id,
      });

      // Create line items
      for (let i = 0; i < q.items.length; i++) {
        const item = q.items[i];
        const lineTotal = item.quantity * item.unitPrice * (1 + item.taxRate / 100);
        await QuotationItem.create({
          quotation: doc._id,
          lineNumber: i + 1,
          itemType: 'GENERATOR',
          product: item.product,
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          taxRate: item.taxRate,
          taxAmount: (item.quantity * item.unitPrice * item.taxRate) / 100,
          lineTotal,
        });
      }
    }
    quotations.push(doc);
  }
  console.log(`✓ Quotations verified: ${quotations.length} formal quotes with line items & tax breakdowns`);

  // 9. Sales Orders (15 Orders)
  const salesOrders = [];
  const soMappings = [
    { quotation: quotations[0], orderNumber: 'SO-CUM-2026-00001', expectedDate: new Date('2026-06-15'), status: 'HANDED_OVER' },
    { quotation: quotations[1], orderNumber: 'SO-CUM-2026-00002', expectedDate: new Date('2026-06-20'), status: 'CLOSED' },
    { quotation: quotations[4], orderNumber: 'SO-CUM-2026-00003', expectedDate: new Date('2026-07-10'), status: 'HANDED_OVER' },
    { quotation: quotations[6], orderNumber: 'SO-SOL-2026-00004', expectedDate: new Date('2026-07-25'), status: 'HANDED_OVER' },
    { quotation: quotations[8], orderNumber: 'SO-CUM-2026-00005', expectedDate: new Date('2026-08-05'), status: 'HANDED_OVER' },
    { quotation: quotations[10], orderNumber: 'SO-HON-2026-00006', expectedDate: new Date('2026-08-15'), status: 'HANDED_OVER' },
    { quotation: quotations[11], orderNumber: 'SO-HON-2026-00007', expectedDate: new Date('2026-08-25'), status: 'HANDED_OVER' },
    { quotation: quotations[12], orderNumber: 'SO-HON-2026-00008', expectedDate: new Date('2026-09-02'), status: 'HANDED_OVER' },
    { quotation: quotations[13], orderNumber: 'SO-HON-2026-00009', expectedDate: new Date('2026-09-18'), status: 'HANDED_OVER' },
    { quotation: quotations[14], orderNumber: 'SO-CUM-2026-00010', expectedDate: new Date('2026-10-01'), status: 'HANDED_OVER' },
    // Orders in active commissioning or delivery
    { quotation: quotations[3], orderNumber: 'SO-SOL-2026-00011', expectedDate: new Date('2026-11-28'), status: 'COMMISSIONING' },
    { quotation: quotations[5], orderNumber: 'SO-SOL-2026-00012', expectedDate: new Date('2026-12-05'), status: 'INSTALLATION_SCHEDULED' },
    { quotation: quotations[2], orderNumber: 'SO-CUM-2026-00013', expectedDate: new Date('2026-12-10'), status: 'CONFIRMED' },
    { quotation: quotations[9], orderNumber: 'SO-CUM-2026-00014', expectedDate: new Date('2026-12-15'), status: 'ALLOCATED' },
    { quotation: quotations[7], orderNumber: 'SO-CUM-2026-00015', expectedDate: new Date('2026-12-20'), status: 'DELIVERY_SCHEDULED' },
  ];

  for (const so of soMappings) {
    let doc = await SalesOrder.findOne({ orderNumber: so.orderNumber });
    if (!doc) {
      doc = await SalesOrder.create({
        orderNumber: so.orderNumber,
        quotation: so.quotation._id,
        customer: so.quotation.customer,
        businessEdition: so.quotation.businessEdition,
        status: so.status,
        totalAmount: so.quotation.grandTotal,
        expectedDeliveryDate: so.expectedDate,
        actualDeliveryDate: so.status === 'HANDED_OVER' || so.status === 'CLOSED' ? so.expectedDate : null,
        installationDate: so.status === 'HANDED_OVER' || so.status === 'CLOSED' ? so.expectedDate : null,
        handoverDate: so.status === 'HANDED_OVER' || so.status === 'CLOSED' ? so.expectedDate : null,
        installedBy: staffUsers['Karthik']._id,
        createdBy: staffUsers['Priya']._id,
      });
    }
    salesOrders.push(doc);
  }
  console.log(`✓ Sales Orders verified: ${salesOrders.length} commercial orders logged`);

  // 10. Generators & Digital Twins (15 Installed Assets)
  const generatorDefs = [
    { equipmentId: 'GEN-CUM-2026-00001', serialNumber: 'CUM-2026-C250-891', salesOrder: salesOrders[0]._id, customer: customers[0]._id, businessEdition: 'CUMMINS', brand: 'Cummins', model: 'C250D5 Silent', kvaRating: 250, engineModel: '6CTA8.3-G2', alternatorModel: 'Stamford UCDI274K', fuelType: 'DIESEL', manufacturingYear: 2026, installationDate: new Date('2026-06-18') },
    { equipmentId: 'GEN-CUM-2026-00002', serialNumber: 'CUM-2026-C250-892', salesOrder: salesOrders[0]._id, customer: customers[0]._id, businessEdition: 'CUMMINS', brand: 'Cummins', model: 'C250D5 Silent', kvaRating: 250, engineModel: '6CTA8.3-G2', alternatorModel: 'Stamford UCDI274K', fuelType: 'DIESEL', manufacturingYear: 2026, installationDate: new Date('2026-06-18') },
    { equipmentId: 'GEN-CUM-2026-00003', serialNumber: 'CUM-2025-C500-101', salesOrder: salesOrders[1]._id, customer: customers[1]._id, businessEdition: 'CUMMINS', brand: 'Cummins', model: 'C500D5 Prime', kvaRating: 500, engineModel: 'QSX15-G8', alternatorModel: 'Stamford HCI534C', fuelType: 'DIESEL', manufacturingYear: 2025, installationDate: new Date('2025-05-10') },
    { equipmentId: 'GEN-CUM-2026-00004', serialNumber: 'CUM-2026-C500-202', salesOrder: salesOrders[2]._id, customer: customers[4]._id, businessEdition: 'CUMMINS', brand: 'Cummins', model: 'C500D5 Heavy Duty', kvaRating: 500, engineModel: 'QSX15-G8', alternatorModel: 'Stamford HCI534C', fuelType: 'DIESEL', manufacturingYear: 2026, installationDate: new Date('2026-07-15') },
    { equipmentId: 'GEN-SOL-2026-00005', serialNumber: 'SOL-2026-PRO50-01', salesOrder: salesOrders[3]._id, customer: customers[6]._id, businessEdition: 'SOLAR', brand: 'SolarGrid', model: 'SolarGrid-Pro 50kW', kvaRating: 50, engineModel: '92x Bifacial 540W', alternatorModel: 'Sungrow SG50CX', fuelType: 'OTHER', manufacturingYear: 2026, installationDate: new Date('2026-08-01') },
    { equipmentId: 'GEN-CUM-2026-00006', serialNumber: 'CUM-2026-C125-441', salesOrder: salesOrders[4]._id, customer: customers[8]._id, businessEdition: 'CUMMINS', brand: 'Cummins', model: 'C125D5 Acoustic', kvaRating: 125, engineModel: '6BTA5.9-G2', alternatorModel: 'Stamford UCI274D', fuelType: 'DIESEL', manufacturingYear: 2026, installationDate: new Date('2026-08-10') },
    { equipmentId: 'GEN-HON-2026-00007', serialNumber: 'HON-2026-EU70-301', salesOrder: salesOrders[5]._id, customer: customers[10]._id, businessEdition: 'HONDA', brand: 'Honda', model: 'EU70is Silent Inverter', kvaRating: 7, engineModel: 'GX390 EFI', alternatorModel: 'Honda Inverter Wave', fuelType: 'PETROL', manufacturingYear: 2026, installationDate: new Date('2026-08-20') },
    { equipmentId: 'GEN-HON-2026-00008', serialNumber: 'HON-2026-EU70-302', salesOrder: salesOrders[6]._id, customer: customers[11]._id, businessEdition: 'HONDA', brand: 'Honda', model: 'EU70is Silent Inverter', kvaRating: 7, engineModel: 'GX390 EFI', alternatorModel: 'Honda Inverter Wave', fuelType: 'PETROL', manufacturingYear: 2026, installationDate: new Date('2026-08-28') },
    { equipmentId: 'GEN-HON-2026-00009', serialNumber: 'HON-2026-EU30-511', salesOrder: salesOrders[7]._id, customer: customers[13]._id, businessEdition: 'HONDA', brand: 'Honda', model: 'EU30is Portable Inverter', kvaRating: 3, engineModel: 'GX200', alternatorModel: 'Honda Pure Wave', fuelType: 'PETROL', manufacturingYear: 2026, installationDate: new Date('2026-09-05') },
    { equipmentId: 'GEN-HON-2026-00010', serialNumber: 'HON-2026-EU70-405', salesOrder: salesOrders[8]._id, customer: customers[14]._id, businessEdition: 'HONDA', brand: 'Honda', model: 'EU70is Silent Inverter', kvaRating: 7, engineModel: 'GX390 EFI', alternatorModel: 'Honda Inverter Wave', fuelType: 'PETROL', manufacturingYear: 2026, installationDate: new Date('2026-09-22') },
    { equipmentId: 'GEN-CUM-2026-00011', serialNumber: 'CUM-2026-C250-915', salesOrder: salesOrders[9]._id, customer: customers[16]._id, businessEdition: 'CUMMINS', brand: 'Cummins', model: 'C250D5 Silent', kvaRating: 250, engineModel: '6CTA8.3-G2', alternatorModel: 'Stamford UCDI274K', fuelType: 'DIESEL', manufacturingYear: 2026, installationDate: new Date('2026-10-05') },
    { equipmentId: 'GEN-SOL-2026-00012', serialNumber: 'SOL-2026-PRO50-02', salesOrder: salesOrders[3]._id, customer: customers[17]._id, businessEdition: 'SOLAR', brand: 'SolarGrid', model: 'SolarGrid-Pro 50kW Agri Hybrid', kvaRating: 50, engineModel: '92x Bifacial 540W', alternatorModel: 'Sungrow SG50CX', fuelType: 'OTHER', manufacturingYear: 2026, installationDate: new Date('2026-10-15') },
    { equipmentId: 'GEN-CUM-2026-00013', serialNumber: 'CUM-2024-C250-710', salesOrder: salesOrders[0]._id, customer: customers[2]._id, businessEdition: 'CUMMINS', brand: 'Cummins', model: 'C250D5 Silent', kvaRating: 250, engineModel: '6CTA8.3-G2', alternatorModel: 'Stamford UCDI274K', fuelType: 'DIESEL', manufacturingYear: 2024, installationDate: new Date('2024-03-12') },
    { equipmentId: 'GEN-CUM-2026-00014', serialNumber: 'CUM-2024-C125-301', salesOrder: salesOrders[4]._id, customer: customers[12]._id, businessEdition: 'CUMMINS', brand: 'Cummins', model: 'C125D5 Acoustic', kvaRating: 125, engineModel: '6BTA5.9-G2', alternatorModel: 'Stamford UCI274D', fuelType: 'DIESEL', manufacturingYear: 2024, installationDate: new Date('2024-04-18') },
    { equipmentId: 'GEN-HON-2026-00015', serialNumber: 'HON-2025-EU70-198', salesOrder: salesOrders[5]._id, customer: customers[15]._id, businessEdition: 'HONDA', brand: 'Honda', model: 'EU70is Silent Inverter', kvaRating: 7, engineModel: 'GX390 EFI', alternatorModel: 'Honda Inverter Wave', fuelType: 'PETROL', manufacturingYear: 2025, installationDate: new Date('2025-08-11') },
  ];

  const generators = [];
  for (const g of generatorDefs) {
    let doc = await Generator.findOne({ serialNumber: g.serialNumber });
    if (!doc) {
      doc = await Generator.create({
        ...g,
        status: 'ACTIVE',
        createdBy: adminUser._id,
      });
    }
    generators.push(doc);
  }
  console.log(`✓ Equipment / Generators verified: ${generators.length} physical machines connected`);

  // 11. Warranty Records (15 Records)
  for (let i = 0; i < generators.length; i++) {
    const gen = generators[i];
    const wNum = `WR-2026-${String(i + 1).padStart(5, '0')}`;
    let wDoc = await WarrantyRecord.findOne({ warrantyNumber: wNum });
    if (!wDoc) {
      const start = gen.installationDate || new Date('2026-01-01');
      const end = new Date(start.getTime() + 365 * 2 * 24 * 60 * 60 * 1000); // 2 years
      wDoc = await WarrantyRecord.create({
        warrantyNumber: wNum,
        generator: gen._id,
        customer: gen.customer,
        businessEdition: gen.businessEdition,
        startDate: start,
        endDate: end,
        coverageScope: 'Comprehensive OEM warranty covering engine, alternator, and control panel.',
        exclusions: 'Normal consumable wear (filters, lubricants) and physical damage.',
        status: end < new Date() ? 'EXPIRED' : 'ACTIVE',
        createdBy: adminUser._id,
      });
      await Generator.findByIdAndUpdate(gen._id, { warrantyRecord: wDoc._id });
    }
  }
  console.log('✓ Warranty records verified (2-year OEM coverage attached to machines)');

  // 12. AMC Contracts (15 Contracts - Active, Upcoming Renewal, Overdue)
  const amcContracts = [];
  const amcDefs = [
    { num: 'AMC-CUM-2026-00001', gen: generators[0], cust: customers[0], ed: 'CUMMINS', type: 'Comprehensive OEM Gold', start: new Date('2026-06-18'), end: new Date('2027-06-17'), value: 185000, status: 'ACTIVE' },
    { num: 'AMC-CUM-2026-00002', gen: generators[1], cust: customers[0], ed: 'CUMMINS', type: 'Comprehensive OEM Gold', start: new Date('2026-06-18'), end: new Date('2027-06-17'), value: 185000, status: 'ACTIVE' },
    { num: 'AMC-CUM-2026-00003', gen: generators[2], cust: customers[1], ed: 'CUMMINS', type: 'Platinum 24/7 Hospitality AMC', start: new Date('2025-05-10'), end: new Date('2026-05-09'), value: 450000, status: 'EXPIRED' }, // Test expired contract alert!
    { num: 'AMC-CUM-2026-00004', gen: generators[3], cust: customers[4], ed: 'CUMMINS', type: 'Heavy Industrial Standby Care', start: new Date('2026-07-15'), end: new Date('2027-07-14'), value: 380000, status: 'ACTIVE' },
    { num: 'AMC-SOL-2026-00005', gen: generators[4], cust: customers[6], ed: 'SOLAR', type: 'Solar O&M Telemetry SLA', start: new Date('2026-08-01'), end: new Date('2027-07-31'), value: 120000, status: 'ACTIVE' },
    { num: 'AMC-CUM-2026-00006', gen: generators[5], cust: customers[8], ed: 'CUMMINS', type: 'Campus Critical Power AMC', start: new Date('2026-08-10'), end: new Date('2027-08-09'), value: 145000, status: 'ACTIVE' },
    { num: 'AMC-HON-2026-00007', gen: generators[6], cust: customers[10], ed: 'HONDA', type: 'Honda Care Annual Support', start: new Date('2026-08-20'), end: new Date('2027-08-19'), value: 35000, status: 'ACTIVE' },
    { num: 'AMC-HON-2026-00008', gen: generators[7], cust: customers[11], ed: 'HONDA', type: 'Honda Care Annual Support', start: new Date('2026-08-28'), end: new Date('2027-08-27'), value: 35000, status: 'ACTIVE' },
    { num: 'AMC-HON-2026-00009', gen: generators[8], cust: customers[13], ed: 'HONDA', type: 'Retail Portable Generator AMC', start: new Date('2026-09-05'), end: new Date('2027-09-04'), value: 25000, status: 'ACTIVE' },
    { num: 'AMC-HON-2026-0010', gen: generators[9], cust: customers[14], ed: 'HONDA', type: 'Quick Service Retail Standby', start: new Date('2026-09-22'), end: new Date('2027-09-21'), value: 38000, status: 'ACTIVE' },
    { num: 'AMC-CUM-2026-00011', gen: generators[10], cust: customers[16], ed: 'CUMMINS', type: 'Hospital Trauma Emergency SLA', start: new Date('2026-10-05'), end: new Date('2027-10-04'), value: 195000, status: 'ACTIVE' },
    { num: 'AMC-SOL-2026-00012', gen: generators[11], cust: customers[17], ed: 'SOLAR', type: 'Cold Storage Agro Solar AMC', start: new Date('2026-10-15'), end: new Date('2027-10-14'), value: 95000, status: 'ACTIVE' },
    // Upcoming renewal due within 30 days (tests dashboard urgent warning banner!)
    { num: 'AMC-CUM-2026-00013', gen: generators[12], cust: customers[2], ed: 'CUMMINS', type: 'Heritage Hospitality AMC', start: new Date('2025-12-01'), end: new Date('2026-11-30'), value: 220000, status: 'ACTIVE' },
    { num: 'AMC-CUM-2026-00014', gen: generators[13], cust: customers[12], ed: 'CUMMINS', type: 'Industrial Manufacturing AMC', start: new Date('2025-12-10'), end: new Date('2026-12-09'), value: 165000, status: 'ACTIVE' },
    { num: 'AMC-HON-2026-00015', gen: generators[14], cust: customers[15], ed: 'HONDA', type: 'Banquet & Event Inverter Care', start: new Date('2025-11-20'), end: new Date('2026-11-19'), value: 42000, status: 'ACTIVE' },
  ];

  for (const amc of amcDefs) {
    let doc = await AmcContract.findOne({ contractNumber: amc.num });
    if (!doc) {
      doc = await AmcContract.create({
        contractNumber: amc.num,
        generator: amc.gen._id,
        customer: amc.cust._id,
        businessEdition: amc.ed,
        contractType: amc.type,
        startDate: amc.start,
        endDate: amc.end,
        visitsPerYear: 4,
        partsIncluded: amc.type.includes('Gold') || amc.type.includes('Platinum'),
        labourIncluded: true,
        contractValue: amc.value,
        status: amc.status,
        coverageDetails: 'Includes 4 quarterly preventive checks, 24/7 emergency breakdown attendance within 2 hours, and oil analysis reports.',
        createdBy: adminUser._id,
      });
      await Generator.findByIdAndUpdate(amc.gen._id, { amcContract: doc._id });
    }
    amcContracts.push(doc);
  }
  console.log(`✓ AMC Contracts verified: ${amcContracts.length} agreements (including urgent renewal alarms)`);

  // 13. Service Requests / Tickets (15 Service Incidents)
  const serviceDefs = [
    { serviceNumber: 'SVC-2026-00001', customer: customers[0]._id, generator: generators[0]._id, businessEdition: 'CUMMINS', serviceType: 'PREVENTIVE', priority: 'MEDIUM', status: 'COMPLETED', reportedIssue: 'Periodic 250-hour B-check lube oil replacement, Fleetguard LF9009 oil filter & FS1000 fuel filter cartridge change.', scheduledDate: new Date('2026-11-10'), completedAt: new Date('2026-11-10'), totalCharges: 14500 },
    { serviceNumber: 'SVC-2026-00002', customer: customers[1]._id, generator: generators[2]._id, businessEdition: 'CUMMINS', serviceType: 'BREAKDOWN', priority: 'CRITICAL', status: 'IN_PROGRESS', reportedIssue: 'Engine high coolant temperature alarm tripped during peak banquet hall load. Radiator fin clogging and coolant expansion tank level low.', scheduledDate: new Date('2026-11-19'), totalCharges: 18500 },
    { serviceNumber: 'SVC-2026-00003', customer: customers[2]._id, generator: generators[12]._id, businessEdition: 'CUMMINS', serviceType: 'BREAKDOWN', priority: 'HIGH', status: 'ASSIGNED', reportedIssue: 'Alternator output voltage fluctuating by ±22V at 415V bus. MX341 AVR sensing stability pot drift suspected.', scheduledDate: new Date('2026-11-20'), totalCharges: 16000 },
    { serviceNumber: 'SVC-2026-00004', customer: customers[6]._id, generator: generators[4]._id, businessEdition: 'SOLAR', serviceType: 'PREVENTIVE', priority: 'LOW', status: 'COMPLETED', reportedIssue: 'Quarterly string inverter thermography and PV module DC string open-circuit voltage Voc inspection.', scheduledDate: new Date('2026-11-05'), completedAt: new Date('2026-11-05'), totalCharges: 8500 },
    { serviceNumber: 'SVC-2026-00005', customer: customers[4]._id, generator: generators[3]._id, businessEdition: 'CUMMINS', serviceType: 'AMC_VISIT', priority: 'MEDIUM', status: 'SCHEDULED', scheduledDate: new Date('2026-11-25'), reportedIssue: 'Quarterly scheduled AMC visit: valve lash clearance inspection, belt tension check, and battery specific gravity logging.' },
    { serviceNumber: 'SVC-2026-00006', customer: customers[10]._id, generator: generators[6]._id, businessEdition: 'HONDA', serviceType: 'PREVENTIVE', priority: 'LOW', status: 'COMPLETED', reportedIssue: 'Honda EU70is 100-hour oil renewal and air filter element cleaning.', scheduledDate: new Date('2026-10-28'), completedAt: new Date('2026-10-28'), totalCharges: 2200 },
    { serviceNumber: 'SVC-2026-00007', customer: customers[11]._id, generator: generators[7]._id, businessEdition: 'HONDA', serviceType: 'BREAKDOWN', priority: 'HIGH', status: 'WAITING_FOR_PARTS', reportedIssue: 'Fuel injector nozzle sputtering under 5kW step load. Honda genuine injector cleaning required.', scheduledDate: new Date('2026-11-18'), totalCharges: 4800 },
    { serviceNumber: 'SVC-2026-00008', customer: customers[13]._id, generator: generators[8]._id, businessEdition: 'HONDA', serviceType: 'PREVENTIVE', priority: 'LOW', status: 'COMPLETED', reportedIssue: 'Routine spark plug gap adjustment and carburetor bowl drain.', scheduledDate: new Date('2026-10-15'), completedAt: new Date('2026-10-15'), totalCharges: 1200 },
    { serviceNumber: 'SVC-2026-00009', customer: customers[14]._id, generator: generators[9]._id, businessEdition: 'HONDA', serviceType: 'BREAKDOWN', priority: 'MEDIUM', status: 'ASSIGNED', reportedIssue: 'Electric key start not engaging; starter relay clicking. 12V starter battery terminal sulfation suspected.', scheduledDate: new Date('2026-11-20'), totalCharges: 3200 },
    { serviceNumber: 'SVC-2026-00010', customer: customers[16]._id, generator: generators[10]._id, businessEdition: 'CUMMINS', serviceType: 'WARRANTY_CLAIM', priority: 'CRITICAL', status: 'IN_PROGRESS', reportedIssue: 'Fuel transfer lift pump slight diesel weeping around banjo bolt fitting.', scheduledDate: new Date('2026-11-19'), totalCharges: 0 },
    { serviceNumber: 'SVC-2026-00011', customer: customers[17]._id, generator: generators[11]._id, businessEdition: 'SOLAR', serviceType: 'BREAKDOWN', priority: 'HIGH', status: 'NEW', reportedIssue: 'String 2 MPPT inverter reporting low insulation resistance fault code 312 during morning dew.', scheduledDate: new Date('2026-11-21'), totalCharges: 6500 },
    { serviceNumber: 'SVC-2026-00012', customer: customers[8]._id, generator: generators[5]._id, businessEdition: 'CUMMINS', serviceType: 'AMC_VISIT', priority: 'MEDIUM', status: 'SCHEDULED', scheduledDate: new Date('2026-11-26'), reportedIssue: 'Semester AMC visit for university campus power house.' },
    { serviceNumber: 'SVC-2026-00013', customer: customers[12]._id, generator: generators[13]._id, businessEdition: 'CUMMINS', serviceType: 'PREVENTIVE', priority: 'MEDIUM', status: 'COMPLETED', reportedIssue: 'B-check service: Valvoline 15W-40 oil change, coolant top up, drive belt deflection check.', scheduledDate: new Date('2026-10-20'), completedAt: new Date('2026-10-20'), totalCharges: 12800 },
    { serviceNumber: 'SVC-2026-00014', customer: customers[15]._id, generator: generators[14]._id, businessEdition: 'HONDA', serviceType: 'PREVENTIVE', priority: 'LOW', status: 'NEW', reportedIssue: 'Pre-wedding season preventive service for 2x EU70is generators.', scheduledDate: new Date('2026-11-24'), totalCharges: 3500 },
    { serviceNumber: 'SVC-2026-00015', customer: customers[0]._id, generator: generators[1]._id, businessEdition: 'CUMMINS', serviceType: 'AMC_VISIT', priority: 'LOW', status: 'COMPLETED', reportedIssue: 'Quarterly health check and load bank test at 100% capacity for 1 hour. No alarms.', scheduledDate: new Date('2026-10-12'), completedAt: new Date('2026-10-12'), totalCharges: 11000 },
  ];

  for (const s of serviceDefs) {
    let doc = await ServiceRequest.findOne({ serviceNumber: s.serviceNumber });
    if (!doc) {
      await ServiceRequest.create({
        ...s,
        assignedEngineer: staffUsers['Karthik']._id,
        createdBy: staffUsers['Priya']._id,
      });
    }
  }
  console.log(`✓ Service Requests verified: ${serviceDefs.length} realistic incident reports`);

  // 14. Installed Components (22 Physical Lifecycle Trackers with Varied Health)
  const compMasters = await ComponentMaster.find({});
  const cmMap = {};
  compMasters.forEach(c => { cmMap[c.code] = c; });

  const compDefs = [
    // Apollo Hospital C250D5 Components
    { master: cmMap['ENG_OIL'], gen: generators[0], cust: customers[0], ed: 'CUMMINS', brand: 'Valvoline Premium Blue 15W40', serial: 'LOT-2026-VB88', installDate: new Date('2026-05-15'), svcDays: 180, lifeDays: 180, nextDue: new Date('2026-11-11'), status: 'OVERDUE' }, // OVERDUE by 8 days!
    { master: cmMap['OIL_FILTER'], gen: generators[0], cust: customers[0], ed: 'CUMMINS', brand: 'Fleetguard LF9009', serial: 'FG-9009-4412', installDate: new Date('2026-05-15'), svcDays: 180, lifeDays: 365, nextDue: new Date('2026-11-11'), status: 'OVERDUE' },
    { master: cmMap['FUEL_FILTER'], gen: generators[0], cust: customers[0], ed: 'CUMMINS', brand: 'Fleetguard FS1000', serial: 'FG-1000-8812', installDate: new Date('2026-05-15'), svcDays: 180, lifeDays: 365, nextDue: new Date('2026-11-20'), status: 'DUE_FOR_SERVICE' }, // DUE in 1 day!
    { master: cmMap['AIR_FILTER'], gen: generators[0], cust: customers[0], ed: 'CUMMINS', brand: 'Fleetguard AF25557', serial: 'FG-25557-192', installDate: new Date('2026-06-18'), svcDays: 365, lifeDays: 365, nextDue: new Date('2027-06-18'), status: 'ACTIVE' },
    { master: cmMap['COOLANT'], gen: generators[0], cust: customers[0], ed: 'CUMMINS', brand: 'Fleetcool OAT Premix', serial: 'COOL-OAT-26', installDate: new Date('2026-06-18'), svcDays: 730, lifeDays: 1460, nextDue: new Date('2028-06-17'), status: 'ACTIVE' },
    { master: cmMap['BATTERY'], gen: generators[0], cust: customers[0], ed: 'CUMMINS', brand: 'Exide Express 180Ah', serial: 'EXD-180-9941', installDate: new Date('2026-06-18'), svcDays: 180, lifeDays: 1095, nextDue: new Date('2026-11-25'), status: 'DUE_FOR_SERVICE' },
    { master: cmMap['DRIVE_BELT'], gen: generators[0], cust: customers[0], ed: 'CUMMINS', brand: 'Gates Quad-Power V-Belt', serial: 'GAT-8.3-901', installDate: new Date('2026-06-18'), svcDays: 365, lifeDays: 730, nextDue: new Date('2027-06-18'), status: 'ACTIVE' },

    // ITC Grand Chola C500D5 Components
    { master: cmMap['ENG_OIL'], gen: generators[2], cust: customers[1], ed: 'CUMMINS', brand: 'Shell Rimula R4 X', serial: 'LOT-2026-SH41', installDate: new Date('2026-04-10'), svcDays: 180, lifeDays: 180, nextDue: new Date('2026-10-07'), status: 'OVERDUE' },
    { master: cmMap['COOLANT'], gen: generators[2], cust: customers[1], ed: 'CUMMINS', brand: 'Fleetcool OAT Premix', serial: 'COOL-OAT-19', installDate: new Date('2025-05-10'), svcDays: 365, lifeDays: 1095, nextDue: new Date('2026-11-22'), status: 'DUE_FOR_SERVICE' },
    { master: cmMap['BATTERY'], gen: generators[2], cust: customers[1], ed: 'CUMMINS', brand: 'Exide Express 180Ah', serial: 'EXD-180-2219', installDate: new Date('2025-05-10'), svcDays: 180, lifeDays: 1095, nextDue: new Date('2026-11-15'), status: 'DUE_FOR_SERVICE' },

    // Honda EU70is Components
    { master: cmMap['ENG_OIL'], gen: generators[6], cust: customers[10], ed: 'HONDA', brand: 'Honda 10W-30 SJ Engine Oil', serial: 'HON-OIL-2026-01', installDate: new Date('2026-08-20'), svcDays: 90, lifeDays: 90, nextDue: new Date('2026-11-18'), status: 'OVERDUE' },
    { master: cmMap['AIR_FILTER'], gen: generators[6], cust: customers[10], ed: 'HONDA', brand: 'Honda Foam Sponge Element', serial: 'HON-AIR-701', installDate: new Date('2026-08-20'), svcDays: 180, lifeDays: 365, nextDue: new Date('2027-02-16'), status: 'ACTIVE' },
    { master: cmMap['BATTERY'], gen: generators[6], cust: customers[10], ed: 'HONDA', brand: 'Amaron 12V 18Ah Starter', serial: 'AMR-18-912', installDate: new Date('2026-08-20'), svcDays: 180, lifeDays: 730, nextDue: new Date('2027-02-16'), status: 'ACTIVE' },

    // Solar Components
    { master: cmMap['SOLAR_INV'], gen: generators[4], cust: customers[6], ed: 'SOLAR', brand: 'Sungrow SG50CX String Inverter', serial: 'SUNG-50K-8812', installDate: new Date('2026-08-01'), svcDays: 180, lifeDays: 3650, nextDue: new Date('2027-01-28'), status: 'ACTIVE' },
    { master: cmMap['SOLAR_PANEL'], gen: generators[4], cust: customers[6], ed: 'SOLAR', brand: 'Waaree 540W Bifacial Strings', serial: 'WAA-540-STR1', installDate: new Date('2026-08-01'), svcDays: 365, lifeDays: 9125, nextDue: new Date('2027-08-01'), status: 'ACTIVE' },

    // Additional Components with Due dates
    { master: cmMap['INJECTOR'], gen: generators[0], cust: customers[0], ed: 'CUMMINS', brand: 'Cummins Genuine PT Injector', serial: 'INJ-PT-4410', installDate: new Date('2026-06-18'), svcDays: 730, lifeDays: 1825, nextDue: new Date('2028-06-17'), status: 'ACTIVE' },
    { master: cmMap['ENG_OIL'], gen: generators[12], cust: customers[2], ed: 'CUMMINS', brand: 'Valvoline Premium Blue', serial: 'LOT-2025-V31', installDate: new Date('2026-05-12'), svcDays: 180, lifeDays: 180, nextDue: new Date('2026-11-08'), status: 'OVERDUE' },
    { master: cmMap['OIL_FILTER'], gen: generators[12], cust: customers[2], ed: 'CUMMINS', brand: 'Fleetguard LF9009', serial: 'FG-9009-1102', installDate: new Date('2026-05-12'), svcDays: 180, lifeDays: 365, nextDue: new Date('2026-11-08'), status: 'OVERDUE' },
    { master: cmMap['DRIVE_BELT'], gen: generators[12], cust: customers[2], ed: 'CUMMINS', brand: 'Gates Quad-Power V-Belt', serial: 'GAT-8.3-441', installDate: new Date('2026-05-12'), svcDays: 180, lifeDays: 365, nextDue: new Date('2026-11-14'), status: 'OVERDUE' },
    { master: cmMap['ENG_OIL'], gen: generators[13], cust: customers[12], ed: 'CUMMINS', brand: 'Valvoline 15W40', serial: 'LOT-2026-V55', installDate: new Date('2026-05-20'), svcDays: 180, lifeDays: 180, nextDue: new Date('2026-11-16'), status: 'OVERDUE' },
    { master: cmMap['BATTERY'], gen: generators[13], cust: customers[12], ed: 'CUMMINS', brand: 'Exide Express 180Ah', serial: 'EXD-180-4821', installDate: new Date('2024-04-18'), svcDays: 180, lifeDays: 912, nextDue: new Date('2026-11-24'), status: 'DUE_FOR_SERVICE' },
    { master: cmMap['ENG_OIL'], gen: generators[14], cust: customers[15], ed: 'HONDA', brand: 'Honda 10W-30', serial: 'HON-OIL-26-9', installDate: new Date('2026-08-10'), svcDays: 90, lifeDays: 90, nextDue: new Date('2026-11-08'), status: 'OVERDUE' },
  ];

  for (const cmp of compDefs) {
    if (!cmp.master) continue;
    let doc = await InstalledComponent.findOne({ serialNumber: cmp.serial });
    if (!doc) {
      await InstalledComponent.create({
        componentMaster: cmp.master._id,
        generator: cmp.gen._id,
        customer: cmp.cust._id,
        businessEdition: cmp.ed,
        serialNumber: cmp.serial,
        brand: cmp.brand,
        installationDate: cmp.installDate,
        installedBy: staffUsers['Karthik']._id,
        serviceIntervalDays: cmp.svcDays,
        lifecycleDays: cmp.lifeDays,
        nextServiceDueDate: cmp.nextDue,
        expiryDate: new Date(cmp.installDate.getTime() + cmp.lifeDays * 24 * 60 * 60 * 1000),
        status: cmp.status,
        createdBy: adminUser._id,
      });
    }
  }
  console.log(`✓ Installed Components verified: ${compDefs.length} hardware trackers (with active, due, & overdue states)`);

  // 15. External Invoices & Payments (15 Financial Records)
  const invoiceDefs = [
    { num: 'INV-2026-00001', cust: customers[0], so: salesOrders[0], ed: 'CUMMINS', subtotal: 3360000, tax: 604800, total: 3964800, paid: 3964800, status: 'PAID', date: new Date('2026-06-25'), due: new Date('2026-07-25') },
    { num: 'INV-2026-00002', cust: customers[1], so: salesOrders[1], ed: 'CUMMINS', subtotal: 97200, tax: 17496, total: 114696, paid: 114696, status: 'PAID', date: new Date('2026-06-28'), due: new Date('2026-07-28') },
    { num: 'INV-2026-00003', cust: customers[4], so: salesOrders[2], ed: 'CUMMINS', subtotal: 6900000, tax: 1242000, total: 8142000, paid: 8142000, status: 'PAID', date: new Date('2026-07-18'), due: new Date('2026-08-18') },
    { num: 'INV-2026-00004', cust: customers[6], so: salesOrders[3], ed: 'SOLAR', subtotal: 5670000, tax: 680400, total: 6350400, paid: 6350400, status: 'PAID', date: new Date('2026-08-05'), due: new Date('2026-09-05') },
    { num: 'INV-2026-00005', cust: customers[8], so: salesOrders[4], ed: 'CUMMINS', subtotal: 1990000, tax: 358200, total: 2348200, paid: 2348200, status: 'PAID', date: new Date('2026-08-15'), due: new Date('2026-09-15') },
    { num: 'INV-2026-00006', cust: customers[10], so: salesOrders[5], ed: 'HONDA', subtotal: 490000, tax: 88200, total: 578200, paid: 578200, status: 'PAID', date: new Date('2026-08-25'), due: new Date('2026-09-25') },
    { num: 'INV-2026-00007', cust: customers[11], so: salesOrders[6], ed: 'HONDA', subtotal: 735000, tax: 132300, total: 867300, paid: 867300, status: 'PAID', date: new Date('2026-09-02'), due: new Date('2026-10-02') },
    { num: 'INV-2026-00008', cust: customers[13], so: salesOrders[7], ed: 'HONDA', subtotal: 354000, tax: 63720, total: 417720, paid: 417720, status: 'PAID', date: new Date('2026-09-10'), due: new Date('2026-10-10') },
    { num: 'INV-2026-00009', cust: customers[14], so: salesOrders[8], ed: 'HONDA', subtotal: 490000, tax: 88200, total: 578200, paid: 289100, status: 'PARTIAL', date: new Date('2026-09-25'), due: new Date('2026-10-25') },
    { num: 'INV-2026-00010', cust: customers[16], so: salesOrders[9], ed: 'CUMMINS', subtotal: 3360000, tax: 604800, total: 3964800, paid: 2000000, status: 'PARTIAL', date: new Date('2026-10-08'), due: new Date('2026-11-08') }, // OVERDUE PARTIAL
    { num: 'INV-2026-00011', cust: customers[17], so: salesOrders[3], ed: 'SOLAR', subtotal: 1890000, tax: 226800, total: 2116800, paid: 0, status: 'OVERDUE', date: new Date('2026-10-12'), due: new Date('2026-11-12') }, // FULL OVERDUE
    { num: 'INV-2026-00012', cust: customers[2], so: salesOrders[0], ed: 'CUMMINS', subtotal: 18900, tax: 3402, total: 22302, paid: 0, status: 'UNPAID', date: new Date('2026-11-02'), due: new Date('2026-12-02') },
    { num: 'INV-2026-00013', cust: customers[3], so: salesOrders[10], ed: 'SOLAR', subtotal: 3750000, tax: 450000, total: 4200000, paid: 2100000, status: 'PARTIAL', date: new Date('2026-11-05'), due: new Date('2026-12-05') },
    { num: 'INV-2026-00014', cust: customers[9], so: salesOrders[13], ed: 'CUMMINS', subtotal: 94600, tax: 17028, total: 111628, paid: 0, status: 'UNPAID', date: new Date('2026-11-10'), due: new Date('2026-12-10') },
    { num: 'INV-2026-00015', cust: customers[5], so: salesOrders[11], ed: 'SOLAR', subtotal: 3750000, tax: 450000, total: 4200000, paid: 0, status: 'UNPAID', date: new Date('2026-11-15'), due: new Date('2026-12-15') },
  ];

  for (const inv of invoiceDefs) {
    let doc = await ExternalInvoice.findOne({ invoiceNumber: inv.num });
    if (!doc) {
      doc = await ExternalInvoice.create({
        externalId: `EXT-${inv.num}`,
        invoiceNumber: inv.num,
        customer: inv.cust._id,
        salesOrder: inv.so._id,
        businessEdition: inv.ed,
        invoiceDate: inv.date,
        dueDate: inv.due,
        subtotal: inv.subtotal,
        taxAmount: inv.tax,
        totalAmount: inv.total,
        paidAmount: inv.paid,
        outstandingAmount: inv.total - inv.paid,
        status: inv.status,
        isMockData: true,
        syncedAt: new Date(),
      });

      // Record payments if any
      if (inv.paid > 0) {
        await PaymentRecord.create({
          externalPaymentId: `PAY-${inv.num}-01`,
          invoice: doc._id,
          customer: inv.cust._id,
          businessEdition: inv.ed,
          amount: inv.paid,
          paymentDate: inv.date,
          paymentMode: inv.paid > 1000000 ? 'RTGS' : 'NEFT',
          referenceNumber: `UTR-${Math.floor(1000000000 + Math.random() * 9000000000)}`,
          notes: 'Invoice payment credited to primary HDFC Current Account.',
          isMockData: true,
          syncedAt: new Date(),
        });
      }
    }
  }
  console.log(`✓ External Invoices & Payments verified: ${invoiceDefs.length} tax invoices generated with payments`);

  console.log('\n======================================================');
  console.log('   DUMMY DATA SEED COMPLETE - 100% SUCCESS');
  console.log('   All 11 ERP Modules now populated with authentic data!');
  console.log('======================================================\n');
  process.exit(0);
};

seed100DummyData().catch(err => {
  console.error('\nSeed Error:', err);
  process.exit(1);
});
