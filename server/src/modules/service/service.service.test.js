jest.mock('./serviceRequest.model', () => {
  const mockSave = jest.fn().mockResolvedValue(true);
  const MockModel = jest.fn().mockImplementation((data) => ({
    ...data,
    _id: 'req-123',
    save: mockSave,
  }));
  MockModel.findOne = jest.fn();
  MockModel.countDocuments = jest.fn();
  return MockModel;
});

jest.mock('./serviceAssignment.model', () => ({
  create: jest.fn().mockResolvedValue({ _id: 'assign-1' }),
}));

jest.mock('./serviceReport.model', () => ({
  create: jest.fn().mockResolvedValue({ _id: 'rep-1' }),
  findOne: jest.fn(),
}));

jest.mock('./servicePart.model', () => ({
  create: jest.fn(),
  find: jest.fn(),
}));

jest.mock('./serviceVisit.model', () => ({
  find: jest.fn(),
}));

jest.mock('../amc-warranty/warrantyRecord.model', () => ({
  findOne: jest.fn(),
}));

jest.mock('../amc-warranty/amcContract.model', () => ({
  findOne: jest.fn(),
}));

jest.mock('../../utils/idGenerator', () => ({
  generateEditionId: jest.fn().mockResolvedValue('SR-CUM-2026-0001'),
}));

const ServiceRequest = require('./serviceRequest.model');
const ServiceAssignment = require('./serviceAssignment.model');
const ServiceReport = require('./serviceReport.model');
const WarrantyRecord = require('../amc-warranty/warrantyRecord.model');
const AmcContract = require('../amc-warranty/amcContract.model');
const serviceService = require('./service.service');

describe('ServiceService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('verifyCoverage returns WARRANTY_ACTIVE when active warranty exists', async () => {
    WarrantyRecord.findOne.mockReturnValue({ lean: jest.fn().mockResolvedValue({ _id: 'w-1' }) });
    AmcContract.findOne.mockReturnValue({ lean: jest.fn().mockResolvedValue(null) });

    const res = await serviceService.verifyCoverage('gen-1');
    expect(res.coverageType).toBe('WARRANTY_ACTIVE');
    expect(res.record).toEqual({ _id: 'w-1' });
  });

  it('verifyCoverage falls back to PAID_SERVICE when neither warranty nor AMC exists', async () => {
    WarrantyRecord.findOne.mockReturnValue({ lean: jest.fn().mockResolvedValue(null) });
    AmcContract.findOne.mockReturnValue({ lean: jest.fn().mockResolvedValue(null) });

    const res = await serviceService.verifyCoverage('gen-2');
    expect(res.coverageType).toBe('PAID_SERVICE');
    expect(res.record).toBeNull();
  });

  it('assignTechnician updates status to SCHEDULED and logs assignment', async () => {
    const saveMock = jest.fn().mockResolvedValue(true);
    ServiceRequest.findOne.mockResolvedValue({
      _id: 'req-1',
      status: 'NEW',
      notes: '',
      save: saveMock,
    });

    const res = await serviceService.assignTechnician(
      'req-1',
      { assignedTechnician: 'tech-1', scheduledDate: '2026-12-10', notes: 'Carry filter kit' },
      'user-1'
    );

    expect(res.status).toBe('SCHEDULED');
    expect(res.assignedTechnician).toBe('tech-1');
    expect(saveMock).toHaveBeenCalled();
    expect(ServiceAssignment.create).toHaveBeenCalledWith(
      expect.objectContaining({ serviceRequest: 'req-1', technician: 'tech-1' })
    );
  });

  it('updateStatus throws 400 on invalid status', async () => {
    await expect(
      serviceService.updateStatus('req-1', { status: 'INVALID_STATUS' }, 'user-1')
    ).rejects.toThrow('Invalid status: INVALID_STATUS');
  });

  it('completeService marks request COMPLETED and creates ServiceReport', async () => {
    const saveMock = jest.fn().mockResolvedValue(true);
    ServiceRequest.findOne.mockResolvedValue({
      _id: 'req-1',
      serviceNumber: 'SR-CUM-2026-0001',
      status: 'IN_PROGRESS',
      save: saveMock,
    });

    const result = await serviceService.completeService(
      'req-1',
      {
        diagnosis: 'Clogged fuel filter',
        workPerformed: 'Replaced filter and tested load',
        runningHours: 1200,
        labourCharges: 1500,
      },
      'user-1'
    );

    expect(ServiceReport.create).toHaveBeenCalledWith(
      expect.objectContaining({
        serviceRequest: 'req-1',
        diagnosis: 'Clogged fuel filter',
        totalAmount: 1500,
      })
    );
    expect(result.request.status).toBe('COMPLETED');
    expect(result.request.totalCharges).toBe(1500);
  });
});
