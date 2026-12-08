import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import {
  Plus,
  Users,
  Building2,
  Filter,
  Eye,
  FileText,
  Search,
  Sparkles,
  Zap,
  TrendingUp,
  Clock,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  RefreshCw,
  MapPin,
  ExternalLink,
  DollarSign,
  ArrowRight,
  Phone,
  Mail,
  Sliders,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  Kanban,
  Table,
  Columns,
  Flame,
  Sun,
  AlertTriangle,
} from 'lucide-react';
import { selectActiveEdition } from '../../store/slices/editionSlice';
import DataTable from '../../components/tables/DataTable';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import InteractivePipeline3D from '../../components/visuals/InteractivePipeline3D';
import Customer360Modal from './components/Customer360Modal';
import LeadDetailModal from './components/LeadDetailModal';
import NewEnquiryModal from './components/NewEnquiryModal';
import CrmSplitWorkspace from './components/CrmSplitWorkspace';
import crmService from '../../services/crm.service';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { EDITION_LABELS, EDITION_COLORS } from '../../utils/constants';

// 20 Authentic Enterprise Customers (Mirroring our MongoDB Atlas seed)
const FALLBACK_CUSTOMERS = [
  { _id: 'cust-01', customerId: 'CUST-00001', firstName: 'Dr. K.', lastName: 'Hariprasad', companyName: 'Apollo Specialty Hospitals', mobile: '+91 98401 82736', email: 'procurement@apollohospitals.com', gstin: '33AAACA0892D1ZV', businessEditions: ['CUMMINS'], totalGenerators: 2, lifetimeValue: 3964800, address: { line1: '21 Greams Lane, Thousand Lights', city: 'Chennai', state: 'Tamil Nadu', pincode: '600006' } },
  { _id: 'cust-02', customerId: 'CUST-00002', firstName: 'Vikram', lastName: 'Cotah', companyName: 'ITC Grand Chola Luxury Collection', mobile: '+91 98410 29384', email: 'chief.engineer@itchotels.in', gstin: '33AAACI1289J1ZX', businessEditions: ['CUMMINS'], totalGenerators: 1, lifetimeValue: 450000, address: { line1: '63 Mount Road, Guindy', city: 'Chennai', state: 'Tamil Nadu', pincode: '600032' } },
  { _id: 'cust-03', customerId: 'CUST-00003', firstName: 'Percy', lastName: 'Avari', companyName: 'Taj Coromandel Luxury Hotel', mobile: '+91 98403 39911', email: 'engineering.coromandel@tajhotels.com', gstin: '33AAACT1984K1Z2', businessEditions: ['CUMMINS'], totalGenerators: 1, lifetimeValue: 220000, address: { line1: '37 Mahatma Gandhi Road, Nungambakkam', city: 'Chennai', state: 'Tamil Nadu', pincode: '600034' } },
  { _id: 'cust-04', customerId: 'CUST-00004', firstName: 'S. N.', lastName: 'Subrahmanyan', companyName: 'Larsen & Toubro Construction HQ', mobile: '+91 98409 18273', email: 'plantmachinery@lntecc.com', gstin: '33AAACL0140P1ZU', businessEditions: ['CUMMINS', 'SOLAR'], totalGenerators: 2, lifetimeValue: 4200000, address: { line1: 'Mount Poonamallee Road, Manapakkam', city: 'Chennai', state: 'Tamil Nadu', pincode: '600089' } },
  { _id: 'cust-05', customerId: 'CUST-00005', firstName: 'Unsoo', lastName: 'Kim', companyName: 'Hyundai Motor India Limited', mobile: '+91 98418 27364', email: 'facilities@hmil.net', gstin: '33AAACH5829E1ZW', businessEditions: ['CUMMINS'], totalGenerators: 2, lifetimeValue: 8142000, address: { line1: 'Plot H-1, SIPCOT Industrial Park', city: 'Sriperumbudur', state: 'Tamil Nadu', pincode: '602117' } },
  { _id: 'cust-06', customerId: 'CUST-00006', firstName: 'C. K.', lastName: 'Venkataraman', companyName: 'Titan Company Limited (Precision Div)', mobile: '+91 98450 29384', email: 'energy@titan.co.in', gstin: '33AAACT2839F1Z1', businessEditions: ['CUMMINS', 'SOLAR'], totalGenerators: 1, lifetimeValue: 3750000, address: { line1: 'Plot 3, SIPCOT Industrial Complex', city: 'Hosur', state: 'Tamil Nadu', pincode: '635126' } },
  { _id: 'cust-07', customerId: 'CUST-00007', firstName: 'Sridhar', lastName: 'Vembu', companyName: 'Zoho Corporation Global HQ', mobile: '+91 98401 92837', email: 'infra-energy@zohocorp.com', gstin: '33AAACZ9821L1ZB', businessEditions: ['SOLAR', 'CUMMINS'], totalGenerators: 3, lifetimeValue: 6350400, address: { line1: 'Estancia IT Park, GST Road', city: 'Guduvanchery', state: 'Tamil Nadu', pincode: '603202' } },
  { _id: 'cust-08', customerId: 'CUST-00008', firstName: 'Irfan', lastName: 'Razack', companyName: 'Prestige Tech Park Facilities Ltd', mobile: '+91 98451 82736', email: 'operations@prestigeconstructions.com', gstin: '29AAACP8472M1ZD', businessEditions: ['CUMMINS'], totalGenerators: 3, lifetimeValue: 650000, address: { line1: 'Marathahalli-Sarjapur Outer Ring Road', city: 'Bengaluru', state: 'Karnataka', pincode: '560103' } },
  { _id: 'cust-09', customerId: 'CUST-00009', firstName: 'Dr. P.', lastName: 'Sathyanarayanan', companyName: 'SRM Institute of Science & Technology', mobile: '+91 98402 83746', email: 'maintenance@srmist.edu.in', gstin: '33AAATS3928G1Z9', businessEditions: ['CUMMINS', 'SOLAR'], totalGenerators: 2, lifetimeValue: 2348200, address: { line1: 'SRM Nagar, Potheri', city: 'Kattankulathur', state: 'Tamil Nadu', pincode: '603203' } },
  { _id: 'cust-10', customerId: 'CUST-00010', firstName: 'B.', lastName: 'Santhanam', companyName: 'Saint-Gobain India World Glass Complex', mobile: '+91 98419 28374', email: 'utilities@saint-gobain.com', gstin: '33AAACS1829H1Z0', businessEditions: ['CUMMINS'], totalGenerators: 1, lifetimeValue: 111628, address: { line1: 'Plot A-1, SIPCOT Industrial Park', city: 'Sriperumbudur', state: 'Tamil Nadu', pincode: '602105' } },
  { _id: 'cust-11', customerId: 'CUST-00011', firstName: 'L.', lastName: 'Gopalakrishnan', companyName: 'PSG & Sons Charities & Hospitals', mobile: '+91 98422 19283', email: 'procurement@psgtech.edu', gstin: '33AAATP1284D1ZX', businessEditions: ['CUMMINS', 'HONDA'], totalGenerators: 2, lifetimeValue: 578200, address: { line1: 'Post Box 1609, Avinashi Road', city: 'Coimbatore', state: 'Tamil Nadu', pincode: '641004' } },
  { _id: 'cust-12', customerId: 'CUST-00012', firstName: 'G.', lastName: 'Rajendran', companyName: 'GRT Grand Hotel & Jewel Palace', mobile: '+91 98403 92817', email: 'stores@grtjewels.com', gstin: '33AAACG2938J1ZK', businessEditions: ['HONDA', 'CUMMINS'], totalGenerators: 3, lifetimeValue: 867300, address: { line1: '120 Sir Thyagaraya Road, Pondy Bazaar', city: 'Chennai', state: 'Tamil Nadu', pincode: '600017' } },
  { _id: 'cust-13', customerId: 'CUST-00013', firstName: 'T. K.', lastName: 'Balaji', companyName: 'Lucas TVS Auto Electricals Ltd', mobile: '+91 98404 82910', email: 'energy@lucas-tvs.com', gstin: '33AAACL1928C1ZP', businessEditions: ['CUMMINS'], totalGenerators: 1, lifetimeValue: 280000, address: { line1: 'MTH Road, Padi', city: 'Chennai', state: 'Tamil Nadu', pincode: '600050' } },
  { _id: 'cust-14', customerId: 'CUST-00014', firstName: 'S.', lastName: 'Yogarathinam', companyName: 'Saravana Stores Elite Mega Mart', mobile: '+91 98405 82918', email: 'saravana.elite@saravanastores.in', gstin: '33AAACS4829K1Z4', businessEditions: ['HONDA'], totalGenerators: 3, lifetimeValue: 417720, address: { line1: '3 Usman Road, Panagal Park', city: 'Chennai', state: 'Tamil Nadu', pincode: '600017' } },
  { _id: 'cust-15', customerId: 'CUST-00015', firstName: 'K. T.', lastName: 'Venkatesan', companyName: 'Adyar Ananda Bhavan Sweets & Snacks', mobile: '+91 98406 82919', email: 'engineering@aabsweets.in', gstin: '33AAACA3829L1Z7', businessEditions: ['HONDA'], totalGenerators: 2, lifetimeValue: 578200, address: { line1: '19 Lattice Bridge Road, Adyar', city: 'Chennai', state: 'Tamil Nadu', pincode: '600020' } },
  { _id: 'cust-16', customerId: 'CUST-00016', firstName: 'Gokulam', lastName: 'Gopalan', companyName: 'Gokulam Park Hotel & Convention', mobile: '+91 98417 82912', email: 'gm@gokulamparkchennai.com', gstin: '33AAACG9281M1Z2', businessEditions: ['HONDA', 'CUMMINS'], totalGenerators: 1, lifetimeValue: 175000, address: { line1: '1 Jawaharlal Nehru Road', city: 'Koyambedu', state: 'Tamil Nadu', pincode: '600107' } },
  { _id: 'cust-17', customerId: 'CUST-00017', firstName: 'Dr. S.', lastName: 'Gurushankar', companyName: 'Meenakshi Mission Hospital', mobile: '+91 98421 82930', email: 'chiefengineer@mmhrc.in', gstin: '33AAACM3928N1Z5', businessEditions: ['CUMMINS'], totalGenerators: 2, lifetimeValue: 3964800, address: { line1: 'Lake Area, Melur Road', city: 'Madurai', state: 'Tamil Nadu', pincode: '625107' } },
  { _id: 'cust-18', customerId: 'CUST-00018', firstName: 'R.', lastName: 'Palaniswami', companyName: 'GreenField Agri Farms Cold Storage', mobile: '+91 98428 19283', email: 'greenfield.coldstorage@gmail.com', gstin: '33AAACG1928B1ZS', businessEditions: ['SOLAR'], totalGenerators: 1, lifetimeValue: 2116800, address: { line1: 'SF 214, Valparai Main Road', city: 'Pollachi', state: 'Tamil Nadu', pincode: '642003' } },
  { _id: 'cust-19', customerId: 'CUST-00019', firstName: 'K.', lastName: 'Nachimuthu', companyName: 'Sunshine Agro Solar Tech Park', mobile: '+91 98429 18274', email: 'sunshineagro.solar@yahoo.com', gstin: '33AAACS9281R1ZT', businessEditions: ['SOLAR'], totalGenerators: 1, lifetimeValue: 890000, address: { line1: 'Palani Road, Bodipatti', city: 'Udumalaipettai', state: 'Tamil Nadu', pincode: '642154' } },
  { _id: 'cust-20', customerId: 'CUST-00020', firstName: 'Prof. R.', lastName: 'Kathiresan', companyName: 'Rajah Muthiah Medical College', mobile: '+91 98430 19283', email: 'hospitaladmin@annamalaiuniv.ac.in', gstin: '33AAATA1928U1ZV', businessEditions: ['CUMMINS'], totalGenerators: 2, lifetimeValue: 520000, address: { line1: 'Annamalai Nagar', city: 'Chidambaram', state: 'Tamil Nadu', pincode: '608002' } },
];

// 20 Authentic Enquiries across Divisions
const FALLBACK_ENQUIRIES = [
  { _id: 'enq-01', enquiryId: 'ENQ-00001', customer: FALLBACK_CUSTOMERS[0], businessEdition: 'CUMMINS', enquiryType: 'GENERATOR', priority: 'HIGH', status: 'WON', estimatedValue: 3360000, source: 'REFERENCE', requirementDescription: 'Turnkey supply of 2x Cummins C250D5 silent generators for the new ICU and surgical tower with automatic changeover ATS panels.', createdAt: '2026-11-10T09:30:00Z' },
  { _id: 'enq-02', enquiryId: 'ENQ-00002', customer: FALLBACK_CUSTOMERS[1], businessEdition: 'CUMMINS', enquiryType: 'SERVICE', priority: 'HIGH', status: 'WON', estimatedValue: 450000, source: 'ONLINE', requirementDescription: 'Comprehensive annual AMC contract renewal including Fleetguard filters, Coolant OAT, and round-the-clock standby technician support.', createdAt: '2026-11-11T14:15:00Z' },
  { _id: 'enq-03', enquiryId: 'ENQ-00003', customer: FALLBACK_CUSTOMERS[2], businessEdition: 'CUMMINS', enquiryType: 'SPARE_PARTS', priority: 'MEDIUM', status: 'QUOTATION_SENT', estimatedValue: 185000, source: 'REFERENCE', requirementDescription: 'Emergency replacement of Stamford MX341 AVR and drive belts for 500kVA backup diesel generator.', createdAt: '2026-11-12T10:45:00Z' },
  { _id: 'enq-04', enquiryId: 'ENQ-00004', customer: FALLBACK_CUSTOMERS[3], businessEdition: 'SOLAR', enquiryType: 'SOLAR', priority: 'HIGH', status: 'IN_DISCUSSION', estimatedValue: 7500000, source: 'CAMPAIGN', requirementDescription: 'Design and installation of 200kW bifacial commercial rooftop solar PV plant with Sungrow string inverters for admin block.', createdAt: '2026-11-13T16:20:00Z' },
  { _id: 'enq-05', enquiryId: 'ENQ-00005', customer: FALLBACK_CUSTOMERS[4], businessEdition: 'CUMMINS', enquiryType: 'GENERATOR', priority: 'HIGH', status: 'WON', estimatedValue: 6900000, source: 'REFERENCE', requirementDescription: 'Procurement of 2x Cummins C500D5 heavy duty prime generators for stamping press and paint shop backup power.', createdAt: '2026-11-14T11:00:00Z' },
  { _id: 'enq-06', enquiryId: 'ENQ-00006', customer: FALLBACK_CUSTOMERS[5], businessEdition: 'SOLAR', enquiryType: 'SOLAR', priority: 'MEDIUM', status: 'QUALIFIED', estimatedValue: 3750000, source: 'REFERENCE', requirementDescription: '100kW rooftop captive solar power plant for watch component precision machining shop floor.', createdAt: '2026-11-14T13:40:00Z' },
  { _id: 'enq-07', enquiryId: 'ENQ-00007', customer: FALLBACK_CUSTOMERS[6], businessEdition: 'SOLAR', enquiryType: 'SOLAR', priority: 'HIGH', status: 'WON', estimatedValue: 5670000, source: 'CAMPAIGN', requirementDescription: '3x SolarGrid-Pro 50kW hybrid arrays for zero-carbon campus initiative with battery energy storage integration.', createdAt: '2026-11-15T08:50:00Z' },
  { _id: 'enq-08', enquiryId: 'ENQ-00008', customer: FALLBACK_CUSTOMERS[7], businessEdition: 'CUMMINS', enquiryType: 'SERVICE', priority: 'MEDIUM', status: 'ASSIGNED', estimatedValue: 650000, source: 'COLD_CALL', requirementDescription: 'Major 1000-hour top-overhaul and decarbonization of 3x 500kVA DG sets across IT park basements.', createdAt: '2026-11-15T15:10:00Z' },
  { _id: 'enq-09', enquiryId: 'ENQ-00009', customer: FALLBACK_CUSTOMERS[8], businessEdition: 'CUMMINS', enquiryType: 'GENERATOR', priority: 'HIGH', status: 'WON', estimatedValue: 1990000, source: 'WALK_IN', requirementDescription: '2x Cummins C125D5 silent acoustic generators for central server data center and biotechnology laboratory.', createdAt: '2026-11-16T10:15:00Z' },
  { _id: 'enq-10', enquiryId: 'ENQ-00010', customer: FALLBACK_CUSTOMERS[9], businessEdition: 'CUMMINS', enquiryType: 'SPARE_PARTS', priority: 'HIGH', status: 'QUOTATION_SENT', estimatedValue: 320000, source: 'REFERENCE', requirementDescription: 'Bulk supply of Valvoline 15W-40 CI-4 oil drums, Fleetguard LF9009 oil filters, and FS1000 fuel separators.', createdAt: '2026-11-16T12:30:00Z' },
  { _id: 'enq-11', enquiryId: 'ENQ-00011', customer: FALLBACK_CUSTOMERS[10], businessEdition: 'HONDA', enquiryType: 'GENERATOR', priority: 'MEDIUM', status: 'WON', estimatedValue: 490000, source: 'REFERENCE', requirementDescription: '2x Honda EU70is silent fuel-injected generators for mobile medical diagnostics camp vans.', createdAt: '2026-11-17T09:00:00Z' },
  { _id: 'enq-12', enquiryId: 'ENQ-00012', customer: FALLBACK_CUSTOMERS[11], businessEdition: 'HONDA', enquiryType: 'GENERATOR', priority: 'MEDIUM', status: 'WON', estimatedValue: 735000, source: 'WALK_IN', requirementDescription: '3x Honda EU70is inverter generators for banquet hall and outdoor rooftop garden events.', createdAt: '2026-11-17T14:45:00Z' },
  { _id: 'enq-13', enquiryId: 'ENQ-00013', customer: FALLBACK_CUSTOMERS[12], businessEdition: 'CUMMINS', enquiryType: 'SERVICE', priority: 'HIGH', status: 'IN_DISCUSSION', estimatedValue: 280000, source: 'CAMPAIGN', requirementDescription: 'Periodic 250-hour B-check maintenance and vibration analysis for factory power plant.', createdAt: '2026-11-18T11:20:00Z' },
  { _id: 'enq-14', enquiryId: 'ENQ-00014', customer: FALLBACK_CUSTOMERS[13], businessEdition: 'HONDA', enquiryType: 'GENERATOR', priority: 'LOW', status: 'WON', estimatedValue: 354000, source: 'WALK_IN', requirementDescription: '3x Honda EU30is portable inverter generators for bill desk and jewellery display case lighting.', createdAt: '2026-11-18T16:00:00Z' },
  { _id: 'enq-15', enquiryId: 'ENQ-00015', customer: FALLBACK_CUSTOMERS[14], businessEdition: 'HONDA', enquiryType: 'GENERATOR', priority: 'HIGH', status: 'WON', estimatedValue: 490000, source: 'REFERENCE', requirementDescription: '2x Honda EU70is silent generators for sweet manufacturing kitchen cold room compressors.', createdAt: '2026-11-19T09:30:00Z' },
  { _id: 'enq-16', enquiryId: 'ENQ-00016', customer: FALLBACK_CUSTOMERS[15], businessEdition: 'HONDA', enquiryType: 'GENERATOR', priority: 'LOW', status: 'ASSIGNED', estimatedValue: 175000, source: 'ONLINE', requirementDescription: '2x Honda EU22i portable generators for outdoor catering and poolside buffet lighting.', createdAt: '2026-11-19T13:10:00Z' },
  { _id: 'enq-17', enquiryId: 'ENQ-00017', customer: FALLBACK_CUSTOMERS[16], businessEdition: 'CUMMINS', enquiryType: 'GENERATOR', priority: 'HIGH', status: 'WON', estimatedValue: 3360000, source: 'REFERENCE', requirementDescription: '2x Cummins C250D5 silent acoustic generators for cardiac catheterization lab and emergency trauma unit.', createdAt: '2026-11-19T15:45:00Z' },
  { _id: 'enq-18', enquiryId: 'ENQ-00018', customer: FALLBACK_CUSTOMERS[17], businessEdition: 'SOLAR', enquiryType: 'SOLAR', priority: 'HIGH', status: 'WON', estimatedValue: 1890000, source: 'CAMPAIGN', requirementDescription: 'SolarGrid-Pro 50kW smart hybrid array for agricultural cold storage banana ripening chambers.', createdAt: '2026-11-20T08:30:00Z' },
  { _id: 'enq-19', enquiryId: 'ENQ-00019', customer: FALLBACK_CUSTOMERS[18], businessEdition: 'SOLAR', enquiryType: 'SOLAR', priority: 'MEDIUM', status: 'NEW', estimatedValue: 890000, source: 'ONLINE', requirementDescription: 'SolarGrid-Pro 20kW rooftop array for organic fertilizer processing plant.', createdAt: '2026-11-20T10:00:00Z' },
  { _id: 'enq-20', enquiryId: 'ENQ-00020', customer: FALLBACK_CUSTOMERS[19], businessEdition: 'CUMMINS', enquiryType: 'SERVICE', priority: 'MEDIUM', status: 'NEW', estimatedValue: 520000, source: 'OTHER', requirementDescription: 'Annual maintenance contract inspection and battery replacement for 2x hospital campus diesel generators.', createdAt: '2026-11-20T11:15:00Z' },
];

export const CrmModule = () => {
  const navigate = useNavigate();
  const activeEdition = useSelector(selectActiveEdition);

  // View mode: 'simple' | 'pipeline' | 'customers'
  const [viewMode, setViewMode] = useState('simple');
  const [stageFilter, setStageFilter] = useState('ALL');
  const [showStats, setShowStats] = useState(true);

  // Data states
  const [customers, setCustomers] = useState(FALLBACK_CUSTOMERS);
  const [enquiries, setEnquiries] = useState(FALLBACK_ENQUIRIES);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedEditionFilter, setSelectedEditionFilter] = useState('ALL');

  // Modals
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);
  const [leadDetailModalOpen, setLeadDetailModalOpen] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [decisionTarget, setDecisionTarget] = useState(null);
  const [decisionMode, setDecisionMode] = useState('APPROVED');
  const [decisionComments, setDecisionComments] = useState('');
  const [decisionSubmitting, setDecisionSubmitting] = useState(false);

  // Fetch live from MongoDB Atlas
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    Promise.all([
      crmService.getCustomers({ limit: 50 }).catch(() => null),
      crmService.getEnquiries({ limit: 50 }).catch(() => null),
    ])
      .then(([custRes, enqRes]) => {
        if (!isMounted) return;
        if (custRes?.data?.length > 0) setCustomers(custRes.data);
        if (enqRes?.data?.length > 0) setEnquiries(enqRes.data);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Filter Logic
  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((item) => {
      const matchGlobalEdition = !activeEdition || item.businessEdition === activeEdition;
      const matchLocalEdition =
        selectedEditionFilter === 'ALL' || item.businessEdition === selectedEditionFilter;
      const term = search.toLowerCase();
      const custName =
        item.customer?.companyName ||
        `${item.customer?.firstName || ''} ${item.customer?.lastName || ''}`;
      const matchSearch =
        !search ||
        item.enquiryId?.toLowerCase().includes(term) ||
        custName.toLowerCase().includes(term) ||
        item.requirementDescription?.toLowerCase().includes(term);

      return matchGlobalEdition && matchLocalEdition && matchSearch;
    });
  }, [enquiries, activeEdition, selectedEditionFilter, search]);

  const filteredCustomers = useMemo(() => {
    return customers.filter((cust) => {
      const matchGlobalEdition =
        !activeEdition || cust.businessEditions?.includes(activeEdition);
      const matchLocalEdition =
        selectedEditionFilter === 'ALL' || cust.businessEditions?.includes(selectedEditionFilter);
      const term = search.toLowerCase();
      const matchSearch =
        !search ||
        cust.companyName?.toLowerCase().includes(term) ||
        cust.firstName?.toLowerCase().includes(term) ||
        cust.lastName?.toLowerCase().includes(term) ||
        cust.customerId?.toLowerCase().includes(term) ||
        cust.mobile?.includes(term);

      return matchGlobalEdition && matchLocalEdition && matchSearch;
    });
  }, [customers, activeEdition, selectedEditionFilter, search]);

  // High-Density Metrics Calculation
  const metrics = useMemo(() => {
    const totalPipeline = filteredEnquiries
      .filter((e) => e.status !== 'WON' && e.status !== 'LOST')
      .reduce((sum, e) => sum + (e.estimatedValue || 0), 0);

    const wonCount = filteredEnquiries.filter((e) => e.status === 'WON').length;
    const wonValue = filteredEnquiries
      .filter((e) => e.status === 'WON')
      .reduce((sum, e) => sum + (e.estimatedValue || 0), 0);

    const highPriorityCount = filteredEnquiries.filter(
      (e) => e.priority === 'HIGH' && e.status !== 'WON'
    ).length;

    return {
      totalPipeline,
      wonCount,
      wonValue,
      highPriorityCount,
      totalCount: filteredEnquiries.length,
      customerCount: filteredCustomers.length,
    };
  }, [filteredEnquiries, filteredCustomers]);

  // Stage Handlers
  const handleAdvanceDeal = (dealId, nextStage) => {
    setEnquiries((prev) =>
      prev.map((e) => (e._id === dealId ? { ...e, status: nextStage } : e))
    );
    if (selectedDeal && selectedDeal._id === dealId) {
      setSelectedDeal((prev) => ({ ...prev, status: nextStage }));
    }
    crmService.updateEnquiryStatus(dealId, nextStage).catch(() => { });
  };

  const handleRevertDeal = (dealId, prevStage) => {
    setEnquiries((prev) =>
      prev.map((e) => (e._id === dealId ? { ...e, status: prevStage } : e))
    );
    if (selectedDeal && selectedDeal._id === dealId) {
      setSelectedDeal((prev) => ({ ...prev, status: prevStage }));
    }
    crmService.updateEnquiryStatus(dealId, prevStage).catch(() => { });
  };

  const handleInspectDeal = (deal) => {
    setSelectedDeal(deal);
    setLeadDetailModalOpen(true);
  };

  const handleOpenCustomer360 = (customer) => {
    setSelectedCustomer(customer);
    setCustomerModalOpen(true);
  };

  const handleEnquiryCreated = (newEnquiry, newCustomer) => {
    if (newCustomer && !customers.some((c) => c._id === newCustomer._id)) {
      setCustomers([newCustomer, ...customers]);
    }
    setEnquiries([newEnquiry, ...enquiries]);
  };

  // Table Columns (Pure Black & Pure White Luxury Style)
  const enquiryColumns = [
    {
      key: 'enquiryId',
      label: 'Enquiry Ref',
      sortable: true,
      render: (val, row) => (
        <div>
          <span className="font-mono font-bold text-black block">{val}</span>
          <span className="text-2xs text-zinc-400 font-medium">{formatDate(row.createdAt)}</span>
        </div>
      ),
    },
    {
      key: 'customer',
      label: 'Enterprise Client & Contact',
      render: (val) => {
        const name = val?.companyName || `${val?.firstName || ''} ${val?.lastName || ''}` || 'Enterprise Client';
        return (
          <div
            onClick={() => handleOpenCustomer360(val)}
            className="group cursor-pointer max-w-xs"
          >
            <p className="font-bold text-black group-hover:underline leading-snug">
              {name}
            </p>
            <p className="text-2xs text-zinc-500 mt-0.5">
              {val?.firstName} {val?.lastName} · {val?.mobile}
            </p>
          </div>
        );
      },
    },
    {
      key: 'businessEdition',
      label: 'Division',
      render: (val) => (
        <span
          className={`px-2.5 py-0.5 rounded text-2xs font-extrabold uppercase tracking-wider border ${val === 'HONDA'
              ? 'bg-rose-50 text-rose-800 border-rose-200'
              : val === 'CUMMINS'
                ? 'bg-blue-50 text-blue-800 border-blue-200'
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}
        >
          {EDITION_LABELS[val] || val}
        </span>
      ),
    },
    {
      key: 'requirementDescription',
      label: 'Equipment Specification',
      render: (val) => (
        <span className="text-xs text-zinc-700 leading-relaxed font-medium block max-w-md">
          {val}
        </span>
      ),
    },
    {
      key: 'estimatedValue',
      label: 'Deal Value',
      sortable: true,
      render: (val) => (
        <span className="font-display font-black text-sm text-black tabular-nums">
          {formatCurrency(val || 0)}
        </span>
      ),
    },
    {
      key: 'priority',
      label: 'Urgency',
      render: (val) => (
        <span
          className={`px-2 py-0.5 rounded text-2xs font-bold uppercase tracking-wider ${val === 'HIGH'
              ? 'bg-rose-50 text-rose-800 border border-rose-200'
              : val === 'MEDIUM'
                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                : 'bg-zinc-100 text-zinc-600'
            }`}
        >
          {val}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Stage & Approval',
      render: (val, row) => {
        return (
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded text-2xs font-bold uppercase tracking-wider bg-zinc-100 text-black border border-zinc-200 inline-flex items-center gap-1">
              {val === 'WON' && <CheckCircle2 size={11} className="text-emerald-600" />}
              {val === 'LOST' && <XCircle size={11} className="text-rose-600" />}
              {val?.replace('_', ' ')}
            </span>
            {row.approvalStatus && row.approvalStatus !== 'PENDING' && (
              <span
                className={`block text-[10px] font-mono font-bold ${row.approvalStatus === 'APPROVED' ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                title={row.approvalComments || ''}
              >
                {row.approvalStatus}
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: 'actions',
      label: 'Action',
      render: (_, row) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => handleInspectDeal(row)}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-black hover:bg-zinc-100 transition-colors cursor-pointer"
            title="Inspect Lead"
          >
            <Eye size={14} />
          </button>
          {row.status !== 'WON' && row.status !== 'LOST' && row.approvalStatus !== 'APPROVED' && (
            <>
              <button
                onClick={() => {
                  setDecisionTarget(row);
                  setDecisionMode('APPROVED');
                  setDecisionComments('');
                }}
                className="px-2 py-1 rounded-lg text-[10px] font-bold bg-black text-white hover:bg-zinc-800 cursor-pointer"
                title="Approve Lead with Comments"
              >
                Approve
              </button>
              <button
                onClick={() => {
                  setDecisionTarget(row);
                  setDecisionMode('REJECTED');
                  setDecisionComments('');
                }}
                className="px-2 py-1 rounded-lg text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 cursor-pointer"
                title="Reject Lead with Reason"
              >
                Reject
              </button>
            </>
          )}
          <button
            onClick={() => navigate('/quotations')}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-black hover:bg-zinc-100 transition-colors"
            title="Create Quotation"
          >
            <FileText size={14} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 w-full max-w-full overflow-hidden">
      {/* 1. TOP EXECUTIVE COMMAND HEADER: Pure Pitch Black Monolith (Identical to Dashboard) */}
      <div className="bg-black text-white rounded-2xl p-6 sm:p-7 border border-zinc-800 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative overflow-hidden">
        {/* Subtle Technical Matrix Overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(#27272a_1px,transparent_1px)] [background-size:16px_16px] opacity-25 pointer-events-none" />

        <div className="min-w-0 relative z-10">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              COMMERCIAL PIPELINE ACTIVE
            </span>
            <span className="text-zinc-600">·</span>
            <span className="text-2xs text-zinc-400 font-medium">
              Pipeline: <strong className="text-emerald-400 font-bold">{formatCurrency(metrics.totalPipeline)}</strong> · Won: <strong className="text-white font-bold">{formatCurrency(metrics.wonValue)}</strong>
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight">
            Customer Leads & Sales Pipeline
          </h1>

          <p className="text-xs text-zinc-400 mt-1 max-w-2xl leading-relaxed">
            Track deals from initial phone inquiry, site load survey, and price quote to closed won orders.
          </p>
        </div>

        {/* Action Controls: Stark Pure White Button */}
        <div className="flex items-center gap-3 relative z-10">
          <button
            onClick={() => setShowStats(!showStats)}
            className="px-3 py-2 rounded-xl text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-800 transition-colors text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Sliders size={13} />
            <span>{showStats ? 'Hide Numbers' : 'Show Numbers'}</span>
          </button>

          <button
            onClick={() => setEnquiryModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-100 text-black font-extrabold text-xs transition-all shadow-md active:scale-95 cursor-pointer"
          >
            <Plus size={15} />
            <span> Register New Customer Lead</span>
          </button>
        </div>
      </div>

      {/* 2. 4 EXECUTIVE METRIC CARDS (Pure White Canvas + Stark Black Figures) */}
      {showStats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Active Deal Pipeline */}
          <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:border-black transition-all">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 block">
              Active Deal Pipeline
            </span>
            <span className="font-display text-3xl font-black text-black tracking-tight tabular-nums block mt-2 mb-1">
              {formatCurrency(metrics.totalPipeline)}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-300">
              <TrendingUp size={11} /> {metrics.totalCount} Active Deals
            </span>
          </div>

          {/* Card 2: Urgent Leads */}
          <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:border-black transition-all">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 block">
              Urgent Sizing Leads
            </span>
            <span className="font-display text-3xl font-black text-black tracking-tight tabular-nums block mt-2 mb-1">
              {metrics.highPriorityCount} Leads
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-rose-50 text-rose-800 border border-rose-300">
              <Clock size={11} /> 24h Turnaround SLA
            </span>
          </div>

          {/* Card 3: Closed Orders */}
          <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:border-black transition-all">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 block">
              Closed Orders (Won)
            </span>
            <span className="font-display text-3xl font-black text-black tracking-tight tabular-nums block mt-2 mb-1">
              {formatCurrency(metrics.wonValue)}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-300">
              <CheckCircle2 size={11} /> {metrics.wonCount} Converted Deals
            </span>
          </div>

          {/* Card 4: Enterprise Accounts */}
          <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:border-black transition-all">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 block">
              Verified Accounts
            </span>
            <span className="font-display text-3xl font-black text-black tracking-tight tabular-nums block mt-2 mb-1">
              {metrics.customerCount} Clients
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-zinc-100 text-zinc-800 border border-zinc-200">
              <Building2 size={11} /> South India Territory
            </span>
          </div>
        </div>
      )}

      {/* 3. SIMPLE HOW-IT-WORKS GUIDE + ZERO-CLIPPING TOOLBAR */}
      <div className="bg-zinc-50 rounded-2xl border border-zinc-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600">
        <div className="flex flex-wrap items-center gap-2 font-medium">
          <span className="px-2 py-0.5 rounded-md bg-black text-white font-bold text-[11px]">HOW IT WORKS</span>
          <span>1. Add Customer Inquiry</span>
          <span className="text-zinc-400">→</span>
          <span>2. Approve or Reject with Comments</span>
          <span className="text-zinc-400">→</span>
          <span>3. Send Price Quote</span>
        </div>
        <span className="text-[11px] text-zinc-500">Click any phone number to call directly</span>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 p-3.5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Left: 3 Clear, Non-Clipping View Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-zinc-100 rounded-xl border border-zinc-200">
          <button
            onClick={() => setViewMode('simple')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${viewMode === 'simple'
                ? 'bg-black text-white shadow-xs font-black'
                : 'text-zinc-700 hover:text-black'
              }`}
          >
            <Table size={14} />
            <span>Customer Leads ({filteredEnquiries.length})</span>
          </button>

          <button
            onClick={() => setViewMode('pipeline')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${viewMode === 'pipeline'
                ? 'bg-black text-white shadow-xs font-black'
                : 'text-zinc-700 hover:text-black'
              }`}
          >
            <Kanban size={14} />
            <span>Stage Board</span>
          </button>

          <button
            onClick={() => setViewMode('customers')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${viewMode === 'customers'
                ? 'bg-black text-white shadow-xs font-black'
                : 'text-zinc-700 hover:text-black'
              }`}
          >
            <Building2 size={14} />
            <span>Customer Directory ({filteredCustomers.length})</span>
          </button>
        </div>

        {/* Right: Division Filter & Search */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-xl border border-zinc-200 text-xs">
            {['ALL', 'CUMMINS', 'HONDA', 'SOLAR'].map((ed) => (
              <button
                key={ed}
                onClick={() => setSelectedEditionFilter(ed)}
                className={`px-2.5 py-1.5 rounded-lg text-2xs font-bold transition-all cursor-pointer ${selectedEditionFilter === ed
                    ? 'bg-black text-white shadow-2xs font-extrabold'
                    : 'text-zinc-600 hover:text-black'
                  }`}
              >
                {ed === 'ALL' ? 'All Products' : ed}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer, city, phone..."
              className="pl-9 pr-3 py-2 rounded-xl border border-zinc-200 bg-zinc-50 text-xs text-black placeholder-zinc-400 focus:outline-none focus:border-black w-52 sm:w-64"
            />
          </div>
        </div>
      </div>

      {/* VIEWPORT 0 (DEFAULT): Simple Plain-English Customer Leads List */}
      {viewMode === 'simple' && (() => {
        const STAGE_TEXT = {
          NEW: '1. New Inquiry',
          ASSIGNED: '2. Contacted',
          QUALIFIED: '3. Site Check Done',
          QUOTED: '4. Quote Sent',
          NEGOTIATION: '4. Negotiating Price',
          WON: '5. Won Order',
          LOST: 'Closed / Rejected',
        };
        const NEXT_STAGE_MAP = {
          NEW: 'ASSIGNED',
          ASSIGNED: 'QUALIFIED',
          QUALIFIED: 'QUOTED',
          QUOTED: 'WON',
          NEGOTIATION: 'WON',
        };
        const visibleLeads = filteredEnquiries.filter((e) => {
          if (stageFilter === 'PENDING') return e.status !== 'WON' && e.status !== 'LOST' && e.approvalStatus !== 'APPROVED';
          if (stageFilter === 'APPROVED') return e.approvalStatus === 'APPROVED';
          if (stageFilter === 'WON') return e.status === 'WON';
          if (stageFilter === 'REJECTED') return e.status === 'LOST' || e.approvalStatus === 'REJECTED';
          return true;
        });

        return (
          <div className="space-y-4">
            {/* Quick 1-Click Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: 'ALL', label: 'All Inquiries' },
                { key: 'PENDING', label: 'Needs Approval' },
                { key: 'APPROVED', label: 'Approved' },
                { key: 'WON', label: 'Won Orders' },
                { key: 'REJECTED', label: 'Rejected / Closed' },
              ].map((pill) => (
                <button
                  key={pill.key}
                  onClick={() => setStageFilter(pill.key)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${stageFilter === pill.key
                      ? 'bg-black text-white border-black'
                      : 'bg-white text-zinc-700 border-zinc-200 hover:border-black'
                    }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            {visibleLeads.length === 0 ? (
              <div className="bg-white rounded-2xl border border-zinc-200 p-10 text-center">
                <p className="font-display font-bold text-base text-black">No customer leads match this filter</p>
                <p className="text-xs text-zinc-500 mt-1">Try clicking "All Inquiries" or register a new customer lead.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3.5">
                {visibleLeads.map((lead) => {
                  const custName = lead.customer?.companyName || lead.customerName || 'Customer';
                  const contactPerson = lead.customer
                    ? `${lead.customer.firstName || ''} ${lead.customer.lastName || ''}`.trim()
                    : '';
                  const phone = lead.customer?.mobile || '';
                  const nextStage = NEXT_STAGE_MAP[lead.status];
                  const canDecide = lead.status !== 'WON' && lead.status !== 'LOST' && lead.approvalStatus !== 'APPROVED';

                  return (
                    <div
                      key={lead._id}
                      className="bg-white rounded-2xl border border-zinc-200 hover:border-black p-5 shadow-xs transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="space-y-2 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-zinc-500">{lead.enquiryId}</span>
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-zinc-100 text-black border border-zinc-200">
                            {EDITION_LABELS[lead.businessEdition] || lead.businessEdition}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
                            {STAGE_TEXT[lead.status] || lead.status}
                          </span>
                          {lead.approvalStatus === 'APPROVED' && (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 inline-flex items-center gap-1">
                              <CheckCircle2 size={12} /> Approved
                            </span>
                          )}
                          {(lead.approvalStatus === 'REJECTED' || lead.status === 'LOST') && (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-800 border border-rose-200 inline-flex items-center gap-1">
                              <XCircle size={12} /> Rejected
                            </span>
                          )}
                        </div>

                        <div>
                          <h3 className="font-display text-base font-black text-black">{custName}</h3>
                          <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-600 mt-0.5">
                            {contactPerson && <span>Contact: <strong className="text-black">{contactPerson}</strong></span>}
                            {phone && (
                              <a href={`tel:${phone}`} className="inline-flex items-center gap-1 font-bold text-black hover:underline">
                                <Phone size={12} /> {phone}
                              </a>
                            )}
                          </div>
                        </div>

                        <p className="text-sm text-zinc-700 leading-relaxed">
                          {lead.requirementDescription || 'Equipment inquiry registered'}
                        </p>

                        {(lead.approvalComments || lead.lostReason) && (
                          <div className="text-xs bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-zinc-700">
                            <strong className="text-black">Decision Note:</strong> {lead.approvalComments || lead.lostReason}
                          </div>
                        )}
                      </div>

                      {/* Right: Deal Value + Plain-English Action Buttons */}
                      <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-zinc-100">
                        <div className="text-left lg:text-right">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                            Estimated Value
                          </span>
                          <span className="font-display text-xl font-black text-black tabular-nums">
                            {formatCurrency(lead.estimatedValue || 0)}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {canDecide && (
                            <>
                              <button
                                onClick={() => {
                                  setDecisionTarget(lead);
                                  setDecisionMode('APPROVED');
                                  setDecisionComments('');
                                }}
                                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-black text-white hover:bg-zinc-800 transition-all cursor-pointer inline-flex items-center gap-1.5"
                              >
                                <CheckCircle2 size={13} /> Approve
                              </button>
                              <button
                                onClick={() => {
                                  setDecisionTarget(lead);
                                  setDecisionMode('REJECTED');
                                  setDecisionComments('');
                                }}
                                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition-all cursor-pointer inline-flex items-center gap-1.5"
                              >
                                <XCircle size={13} /> Reject
                              </button>
                            </>
                          )}
                          {nextStage && (
                            <button
                              onClick={() => handleAdvanceDeal(lead._id, nextStage)}
                              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-zinc-100 hover:bg-zinc-200 text-black transition-all cursor-pointer inline-flex items-center gap-1"
                            >
                              <span>Next Step</span>
                              <ArrowRight size={13} />
                            </button>
                          )}
                          <button
                            onClick={() => navigate('/quotations')}
                            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white border border-zinc-200 hover:border-black text-black transition-all cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <FileText size={13} /> Quote
                          </button>
                          <button
                            onClick={() => handleInspectDeal(lead)}
                            className="px-3 py-2 rounded-xl text-xs font-bold bg-white border border-zinc-200 hover:border-black text-zinc-700 hover:text-black transition-all cursor-pointer inline-flex items-center gap-1"
                          >
                            <Eye size={13} /> Details
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}

      {/* VIEWPORT 1: Pipeline Board */}
      {viewMode === 'pipeline' && (
        <InteractivePipeline3D
          deals={filteredEnquiries}
          onAdvanceDeal={handleAdvanceDeal}
          onRevertDeal={handleRevertDeal}
          onInspectDeal={handleInspectDeal}
          onViewCustomer={handleOpenCustomer360}
          activeEdition={activeEdition}
        />
      )}

      {/* VIEWPORT 2: Master-Detail Split Workspace */}
      {viewMode === 'split' && (
        <CrmSplitWorkspace
          deals={filteredEnquiries}
          onUpdateStatus={handleAdvanceDeal}
          onOpenCustomer360={handleOpenCustomer360}
          onNewEnquiry={() => setEnquiryModalOpen(true)}
        />
      )}

      {/* VIEWPORT 3: Full Lead Registry Table */}
      {viewMode === 'table' && (
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs p-4">
          <DataTable
            columns={enquiryColumns}
            data={filteredEnquiries}
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Filter leads by reference, client firm, or equipment specification..."
            emptyTitle="No matching enquiries found"
            emptyDescription="Try clearing your search query or adjusting your division filters."
          />
        </div>
      )}

      {/* VIEWPORT 4: Accounts 360 Customer Directory */}
      {viewMode === 'customers' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCustomers.map((cust) => (
            <div
              key={cust._id}
              onClick={() => handleOpenCustomer360(cust)}
              className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:border-black transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="w-10 h-10 rounded-xl bg-black text-white flex items-center justify-center font-bold text-sm shrink-0">
                    {cust.companyName ? cust.companyName.charAt(0) : cust.firstName?.charAt(0) || 'C'}
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-2xs font-bold text-zinc-400 block">
                      {cust.customerId}
                    </span>
                    <span className="text-2xs font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                      Verified Client
                    </span>
                  </div>
                </div>

                <h4 className="font-display font-extrabold text-sm text-black group-hover:underline leading-snug">
                  {cust.companyName || `${cust.firstName} ${cust.lastName || ''}`}
                </h4>
                <p className="text-2xs text-zinc-500 mt-1">
                  Contact: <strong className="text-zinc-800">{cust.firstName} {cust.lastName}</strong>
                </p>
                <p className="text-2xs text-zinc-500 mt-0.5">
                  Location: {cust.address?.city || 'Chennai, Tamil Nadu'}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between text-2xs">
                <a
                  href={`tel:${cust.mobile}`}
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 font-bold text-black hover:underline"
                >
                  <Phone size={11} /> {cust.mobile}
                </a>
                <span className="font-bold text-zinc-800">
                  {cust.totalGenerators || 1} Generator Units
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODALS */}
      <NewEnquiryModal
        isOpen={enquiryModalOpen}
        onClose={() => setEnquiryModalOpen(false)}
        customers={customers}
        onEnquiryCreated={handleEnquiryCreated}
      />

      <LeadDetailModal
        isOpen={leadDetailModalOpen}
        onClose={() => setLeadDetailModalOpen(false)}
        deal={selectedDeal}
        onUpdateStatus={handleAdvanceDeal}
        onOpenCustomer360={handleOpenCustomer360}
      />

      <Customer360Modal
        isOpen={customerModalOpen}
        onClose={() => setCustomerModalOpen(false)}
        customer={selectedCustomer}
        onNewEnquiry={(cust) => {
          setSelectedCustomer(cust);
          setEnquiryModalOpen(true);
        }}
      />

      {/* Approve / Reject CRM Lead Modal */}
      <Modal
        isOpen={Boolean(decisionTarget)}
        onClose={() => setDecisionTarget(null)}
        title={decisionMode === 'APPROVED' ? 'Approve CRM Lead' : 'Reject CRM Lead'}
        subtitle={decisionTarget?.enquiryId || decisionTarget?.customer?.companyName}
        size="sm"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!decisionTarget?._id) return;
            setDecisionSubmitting(true);
            try {
              await crmService.decideEnquiry(decisionTarget._id, {
                decision: decisionMode,
                comments: decisionComments,
              });
              setEnquiries((prev) =>
                prev.map((item) =>
                  item._id === decisionTarget._id
                    ? {
                      ...item,
                      approvalStatus: decisionMode,
                      approvalComments: decisionComments,
                      status:
                        decisionMode === 'REJECTED'
                          ? 'LOST'
                          : item.status === 'NEW'
                            ? 'QUALIFIED'
                            : item.status,
                    }
                    : item
                )
              );
              toast.success(
                `Lead ${decisionTarget.enquiryId} ${decisionMode === 'APPROVED' ? 'approved' : 'rejected'}`
              );
              setDecisionTarget(null);
            } catch (err) {
              toast.error(err.response?.data?.message || 'Failed to save lead decision');
            } finally {
              setDecisionSubmitting(false);
            }
          }}
          className="space-y-4"
        >
          <div>
            <label className="label-base">
              {decisionMode === 'APPROVED' ? 'Approval Comments (Required)' : 'Rejection Reason (Required)'}
            </label>
            <textarea
              rows={3}
              value={decisionComments}
              onChange={(e) => setDecisionComments(e.target.value)}
              placeholder={
                decisionMode === 'APPROVED'
                  ? 'e.g. Site load verified; approved for commercial quotation...'
                  : 'e.g. Budget mismatch / out of service territory...'
              }
              className="input-base"
              required
              minLength={2}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setDecisionTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={decisionSubmitting}>
              {decisionMode === 'APPROVED' ? 'Confirm Approval' : 'Confirm Rejection'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CrmModule;
