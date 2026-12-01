import { HttpClient } from '@angular/common/http';
import { BaseApiEndpoint } from '../../shared/infrastructure/base-api-endpoint';
import { environment } from '../../../environments/environment';
import { EquipmentCalibration } from '../domain/model/equipment-calibration.entity';
import {
  EquipmentCalibrationResource,
  EquipmentCalibrationsResponse,
} from './equipment-calibrations-response';
import { EquipmentCalibrationsAssembler } from './equipment-calibrations-assembler';

/**
 * Endpoint client for the calibrations of one piece of equipment.
 */
export class EquipmentCalibrationsApiEndpoint extends BaseApiEndpoint<
  EquipmentCalibration,
  EquipmentCalibrationResource,
  EquipmentCalibrationsResponse,
  EquipmentCalibrationsAssembler
> {
  constructor(http: HttpClient, equipmentId: number) {
    super(
      http,
      `${environment.platformProviderApiBaseUrl}/equipment/${equipmentId}/calibrations`,
      new EquipmentCalibrationsAssembler(),
    );
  }
}
