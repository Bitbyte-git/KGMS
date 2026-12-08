export const BUSINESS_EDITIONS = ['HONDA', 'CUMMINS', 'SOLAR'];

export const EDITION_LABELS = { HONDA: 'Honda', CUMMINS: 'Cummins', SOLAR: 'Solar' };

export const EDITION_COLORS = {
  HONDA:   { bg: 'bg-red-50',  text: 'text-red-700',  dot: 'bg-red-500' },
  CUMMINS: { bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500' },
  SOLAR:   { bg: 'bg-amber-50',text: 'text-amber-700',dot: 'bg-amber-500' },
};

export const MODULES = [
  'crm','quotations','generatorSales','inventory','service',
  'amcWarranty','componentLifecycle','finance','reports','administration',
];

export const ACTIONS = ['view','create','edit','delete','approve','export','assign','configure'];

export const STATUS_COLORS = {
  // Enquiry
  NEW:              'status-new',
  ASSIGNED:         'status-teal',
  IN_DISCUSSION:    'status-teal',
  QUALIFIED:        'status-active',
  QUOTATION_SENT:   'status-pending',
  WON:              'status-active',
  LOST:             'status-danger',
  ON_HOLD:          'status-muted',
  // Quotation
  DRAFT:            'status-muted',
  SUBMITTED:        'status-pending',
  UNDER_APPROVAL:   'status-warning',
  APPROVED:         'status-active',
  SENT:             'status-teal',
  ACCEPTED:         'status-active',
  REJECTED:         'status-danger',
  REVISED:          'status-pending',
  CONVERTED:        'status-active',
  EXPIRED:          'status-muted',
  CANCELLED:        'status-danger',
  // Service
  UNDER_REVIEW:     'status-pending',
  SCHEDULED:        'status-teal',
  IN_PROGRESS:      'status-teal',
  WAITING_FOR_PARTS:'status-warning',
  COMPLETED:        'status-active',
  // AMC
  ACTIVE:           'status-active',
  SUSPENDED:        'status-warning',
  RENEWED:          'status-active',
  TERMINATED:       'status-danger',
  // Component
  DUE_FOR_SERVICE:  'status-warning',
  OVERDUE:          'status-danger',
  REPLACED:         'status-muted',
  OBSOLETE:         'status-danger',
};
