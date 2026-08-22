const anomalyService = require('../services/anomaly.service');

/**
 * Controller to trigger anomaly detection across all employees (HR-only)
 */
const detectAnomaliesController = async (req, res, next) => {
  try {
    const result = await anomalyService.detectAllEmployeeAnomalies();
    return res.status(200).json({
      success: true,
      message: 'Anomaly detection run completed',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller to fetch paginated & filtered list of anomaly alerts (HR-only)
 */
const getAnomaliesController = async (req, res, next) => {
  try {
    const result = await anomalyService.getAnomalies(req.query);
    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller to fetch HR anomaly summary dashboard metrics (HR-only)
 */
const getAnomalySummaryController = async (req, res, next) => {
  try {
    const result = await anomalyService.getAnomalySummary();
    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller to resolve an anomaly alert by ID (HR-only)
 */
const resolveAnomalyController = async (req, res, next) => {
  try {
    const result = await anomalyService.resolveAnomaly(req.user.id, req.params.id, req.ip);
    return res.status(200).json({
      success: true,
      message: 'Anomaly alert resolved successfully',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  detectAnomaliesController,
  getAnomaliesController,
  getAnomalySummaryController,
  resolveAnomalyController
};
