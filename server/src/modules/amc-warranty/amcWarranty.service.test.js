jest.mock('./warrantyRecord.model', () => {
  const mockSave = jest.fn().mockResolvedValue(true);
  const MockModel = jest.fn().mockImplementation((data) => ({
    ...data,
    _id: 'wty-1',
    save: mockSave,
  }));
  MockModel.find = jest.fn();
  MockModel.countDocuments = jest.fn();
  return MockModel;
});

jest.mock('./amcContract.model', () => {
  const mockSave = jest.fn().mockResolvedValue(true);
  const MockModel = jest.fn().mockImplementation((data) => ({
    ...data,
    _id: 'amc-new',
    save: mockSave,
  }));
  MockModel.findById = jest.fn();
  MockModel.find = jest.fn();
  MockModel.countDocuments = jest.fn();
  return MockModel;
});

jest.mock('./amcSchedule.model', () => ({
  insertMany: jest.fn().mockResolvedValue([]),
  aggregate: jest.fn().mockResolvedValue([]),
}));

jest.mock('./renewalRecord.model', () => ({
  create: jest.fn().mockResolvedValue({ _id: 'ren-1' }),
}));

jest.mock('../generator-sales/generator.model', () => ({
  findByIdAndUpdate: jest.fn().mockResolvedValue(true),
}));

jest.mock('../../utils/idGenerator', () => ({
  generateHumanId: jest.fn().mockResolvedValue('WR-2026-0001'),
  generateEditionId: jest.fn().mockResolvedValue('AMC-CUM-2026-0002'),
}));

const WarrantyRecord = require('./warrantyRecord.model');
const AmcContract = require('./amcContract.model');
const RenewalRecord = require('./renewalRecord.model');
const Generator = require('../generator-sales/generator.model');
const amcWarrantyService = require('./amcWarranty.service');

describe('AmcWarrantyService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('registerWarranty creates ACTIVE warranty and links it to generator', async () => {
    const res = await amcWarrantyService.registerWarranty(
      {
        generator: 'gen-1',
        customer: 'cust-1',
        businessEdition: 'CUMMINS',
        startDate: '2026-01-01',
        endDate: '2027-01-01',
      },
      'user-1'
    );

    expect(res.warrantyNumber).toBe('WR-2026-0001');
    expect(res.status).toBe('ACTIVE');
    expect(WarrantyRecord).toHaveBeenCalled();
    expect(Generator.findByIdAndUpdate).toHaveBeenCalledWith('gen-1', {
      warrantyRecord: 'wty-1',
    });
  });

  it('renewContract marks old contract RENEWED, creates new ACTIVE contract, and logs renewal', async () => {
    const oldSave = jest.fn().mockResolvedValue(true);
    AmcContract.findById.mockResolvedValue({
      _id: 'amc-old',
      generator: 'gen-1',
      customer: 'cust-1',
      businessEdition: 'CUMMINS',
      contractType: 'COMPREHENSIVE',
      visitsPerYear: 4,
      partsIncluded: true,
      labourIncluded: true,
      status: 'ACTIVE',
      save: oldSave,
    });

    const newContract = await amcWarrantyService.renewContract(
      'amc-old',
      {
        newStartDate: '2027-01-01',
        newEndDate: '2028-01-01',
        newContractValue: 55000,
        notes: 'Annual renewal',
      },
      'user-1'
    );

    expect(newContract.contractNumber).toBe('AMC-CUM-2026-0002');
    expect(newContract.status).toBe('ACTIVE');
    expect(oldSave).toHaveBeenCalled();
    expect(RenewalRecord.create).toHaveBeenCalledWith(
      expect.objectContaining({
        oldContract: 'amc-old',
        newContract: 'amc-new',
        renewalAmount: 55000,
      })
    );
  });

  it('getUpcomingRenewals queries ACTIVE contracts within 30 days', async () => {
    const leanMock = jest.fn().mockResolvedValue([{ _id: 'amc-due' }]);
    const sortMock = jest.fn().mockReturnValue({ lean: leanMock });
    const popGenMock = jest.fn().mockReturnValue({ sort: sortMock });
    const popCustMock = jest.fn().mockReturnValue({ populate: popGenMock });
    AmcContract.find.mockReturnValue({ populate: popCustMock });

    const res = await amcWarrantyService.getUpcomingRenewals({ businessEdition: 'CUMMINS' });
    expect(AmcContract.find).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 'ACTIVE',
        businessEdition: 'CUMMINS',
      })
    );
    expect(res).toEqual([{ _id: 'amc-due' }]);
  });
});
