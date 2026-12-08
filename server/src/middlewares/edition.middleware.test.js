const { injectEditionFilter } = require('./edition.middleware');

describe('Edition Isolation Middleware', () => {
  it('should restrict query to user allowed editions when no query param is sent', () => {
    const req = {
      user: { allowedEditions: ['HONDA', 'CUMMINS'] },
      query: {},
    };
    const res = {};
    const next = jest.fn();

    injectEditionFilter(req, res, next);
    expect(next).toHaveBeenCalled();
    expect(req.editionFilter).toEqual({ businessEdition: { $in: ['HONDA', 'CUMMINS'] } });
  });

  it('should allow filtering for a single permitted edition', () => {
    const req = {
      user: { allowedEditions: ['HONDA', 'CUMMINS', 'SOLAR'] },
      query: { edition: 'HONDA' },
    };
    const res = {};
    const next = jest.fn();

    injectEditionFilter(req, res, next);
    expect(next).toHaveBeenCalled();
    expect(req.editionFilter).toEqual({ businessEdition: 'HONDA' });
  });

  it('should block user if requesting an unauthorized edition', () => {
    const req = {
      user: { allowedEditions: ['HONDA'] },
      query: { edition: 'CUMMINS' },
    };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    const next = jest.fn();

    injectEditionFilter(req, res, next);
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(403);
  });
});

