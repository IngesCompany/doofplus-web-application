import { BaseAssembler } from '../../shared/infrastructure/base-assembler';
import { EquipmentCalibration } from '../domain/model/equipment-calibration.entity';
import {
  EquipmentCalibrationResource,
  EquipmentCalibrationsResponse,
} from './equipment-calibrations-response';

/**
 * Maps equipment calibration entities to and from API resources.
 */
export class EquipmentCalibrationsAssembler implements BaseAssembler<
  EquipmentCalibration,
  EquipmentCalibrationResource,
  EquipmentCalibrationsResponse
> {
  toEntitiesFromResponse = (response: EquipmentCalibrationsResponse): EquipmentCalibration[] =>
    response.calibrations.map((resource) => this.toEntityFromResource(resource));

  toEntityFromResource = (resource: EquipmentCalibrationResource): EquipmentCalibration =>
    new EquipmentCalibration(
      resource.id,
      resource.calibrationDate,
      resource.certificate,
      resource.performedBy,
      resource.calibrationDue,
    );

  toResourceFromEntity = (entity: EquipmentCalibration): EquipmentCalibrationResource => ({
    id: entity.id,
    calibrationDate: entity.calibrationDate,
    certificate: entity.certificate,
    performedBy: entity.performedBy,
    calibrationDue: entity.calibrationDue,
  });
}
