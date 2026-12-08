const { BUSINESS_EDITIONS } = require('../config/constants');
const { error } = require('../utils/response');

/**
 * Injects req.editionFilter based on the user's allowedEditions.
 * If ?edition= is provided and the user has access to it, narrows to that edition only.
 */
const injectEditionFilter = (req, res, next) => {
  const userEditions = req.user?.allowedEditions;
  if (!Array.isArray(userEditions) || userEditions.length === 0) {
    return error(res, 'No business edition access assigned to this account', 403, [], 'EDITION_NO_ACCESS');
  }

  const requested = req.query.edition;
  if (requested) {
    if (!BUSINESS_EDITIONS.includes(requested)) {
      return error(res, `Invalid edition: ${requested}`, 400, [], 'EDITION_INVALID');
    }
    if (!userEditions.includes(requested)) {
      return error(res, `You do not have access to the ${requested} edition`, 403, [], 'EDITION_FORBIDDEN');
    }
    req.editionFilter = { businessEdition: requested };
  } else {
    req.editionFilter =
      userEditions.length === BUSINESS_EDITIONS.length
        ? {}
        : { businessEdition: { $in: userEditions } };
  }
  next();
};

module.exports = { injectEditionFilter };
