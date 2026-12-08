const componentService = require('./component.service');
const { success } = require('../../utils/response');

class ComponentController {
  async getInstalledComponents(req, res, next) {
    try {
      const result = await componentService.listInstalledComponents(req.query, req.editionFilter);
      return success(res, result.items, 'Installed components retrieved', result.meta);
    } catch (err) {
      next(err);
    }
  }

  async getInstalledComponent(req, res, next) {
    try {
      const result = await componentService.getInstalledComponentById(req.params.id);
      return success(res, result, 'Component lifecycle record retrieved');
    } catch (err) {
      next(err);
    }
  }

  async installComponent(req, res, next) {
    try {
      const result = await componentService.installComponent(req.body, req.user.userId);
      return success(res, result, 'Component mapped and installed on generator', null, 201);
    } catch (err) {
      next(err);
    }
  }

  async serviceComponent(req, res, next) {
    try {
      const result = await componentService.serviceComponent(req.params.id, req.body, req.user.userId);
      return success(res, result, 'Component service recorded and schedule updated');
    } catch (err) {
      next(err);
    }
  }

  async replaceComponent(req, res, next) {
    try {
      const result = await componentService.replaceComponent(req.params.id, req.body, req.user.userId);
      return success(res, result, 'Component replaced and new lifecycle initiated', null, 201);
    } catch (err) {
      next(err);
    }
  }

  async markObsolete(req, res, next) {
    try {
      const result = await componentService.markObsolete(req.params.id, req.body, req.user.userId);
      return success(res, result, 'Component marked obsolete with outcome recorded');
    } catch (err) {
      next(err);
    }
  }

  async getDueAlerts(req, res, next) {
    try {
      const result = await componentService.getDueAlerts(req.editionFilter);
      return success(res, result, 'Component service alerts retrieved');
    } catch (err) {
      next(err);
    }
  }

  async getComponentMasters(req, res, next) {
    try {
      const result = await componentService.listComponentMasters();
      return success(res, result, 'Component master catalog retrieved');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new ComponentController();

