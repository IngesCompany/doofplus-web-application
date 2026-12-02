import { BaseResource, BaseResponse } from '../../shared/infrastructure/base-response';

/**
 * Resource representation of an equipment calibration.
 */
export interface EquipmentCalibrationResource extends BaseResource {
  calibrationDate: string;
  certificate: string;
  performedBy: string;
  calibrationDue: string;
}

/**
 * Response envelope for equipment calibration collection queries.
 */
export interface EquipmentCalibrationsResponse extends BaseResponse {
  calibrations: EquipmentCalibrationResource[];
}
