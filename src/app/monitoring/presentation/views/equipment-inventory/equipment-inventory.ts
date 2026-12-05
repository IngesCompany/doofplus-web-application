import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { PageHeader } from '../../../../shared/presentation/components/page-header/page-header';
import { MonitoringStore } from '../../../application/monitoring.store';
import { Sensor } from '../../../domain/model/sensor.entity';
import { MatCard } from '@angular/material/card';
import { MatButton } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatOption, MatSelect } from '@angular/material/select';
import {LocalizedDatePipe} from '../../../../shared/presentation/pipes/localized-date-pipe';

/**
 * Units and default limits of each sensor type.
 */
const SENSOR_TYPES: Record<string, { unit: string; lower: number; upper: number; prefix: string }> =
  {
    temperature: { unit: '°C', lower: 18, upper: 25, prefix: 'T' },
    humidity: { unit: '%RH', lower: 0, upper: 55, prefix: 'H' },
    pressure: { unit: 'Pa', lower: 10, upper: 15, prefix: 'P' },
  };

/**
 * Equipment inventory, the IoT sensors of the selected equipment, sensor registration,
 * and the calibration and preventive maintenance of equipment that needs attention.
 */
@Component({
  selector: 'app-equipment-inventory',
  imports: [
    MatCard,
    MatButton,
    MatTableModule,
    MatFormField,
    MatLabel,
    MatInput,
    MatSelect,
    MatOption,
    LocalizedDatePipe,
    ReactiveFormsModule,
    RouterLink,
    TranslatePipe,
    PageHeader,
  ],
  templateUrl: './equipment-inventory.html',
  styleUrl: './equipment-inventory.css',
})
export class EquipmentInventory {
  protected readonly store = inject(MonitoringStore);
  protected readonly sensorTypes = Object.keys(SENSOR_TYPES);

  /**
   * Equipment whose sensors are shown.
   */
  protected readonly selectedCode = signal('EQ-COAT-02');

  /**
   * Equipment currently selected in the inventory.
   */
  protected readonly selectedEquipment = computed(() =>
    this.store.equipment().find((item) => item.code === this.selectedCode()),
  );

  constructor() {
    effect(() => {
      const equipment = this.selectedEquipment();
      if (equipment) this.store.loadEquipmentHistory(equipment.id);
    });
  }

  /**
   * Sensors of the selected equipment.
   */
  protected readonly sensors = computed(() => this.store.sensorsOf(this.selectedCode())());

  /**
   * Whether the device ID entered is already registered.
   */
  protected readonly duplicateDevice = signal(false);

  /**
   * Sensor registration form.
   */
  protected readonly form = new FormGroup({
    deviceId: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^tb-[\w-]+$/)],
    }),
    type: new FormControl('temperature', { nonNullable: true }),
    equipmentCode: new FormControl('EQ-COAT-02', { nonNullable: true }),
  });

  protected readonly calibrationForm = new FormGroup({
    calibrationDate: new FormControl(this.today(), {
      nonNullable: true,
      validators: [Validators.required],
    }),
    certificate: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    performedBy: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    calibrationDue: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  protected readonly maintenanceForm = new FormGroup({
    maintenanceDate: new FormControl(this.today(), {
      nonNullable: true,
      validators: [Validators.required],
    }),
    performedBy: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    workOrder: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    nextMaintenance: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  protected readonly showCalibrationForm = signal(false);
  protected readonly showMaintenanceForm = signal(false);

  /**
   * Color of a calibration status chip.
   * @param status - Calibration status.
   */
  protected calibrationTone(status: string): string {
    return status === 'fit' ? 'chip-success' : status === 'due' ? 'chip-warning' : 'chip-danger';
  }

  protected registerCalibration(): void {
    const equipment = this.selectedEquipment();
    if (this.calibrationForm.invalid || !equipment) {
      this.calibrationForm.markAllAsTouched();
      return;
    }
    this.store.recordCalibration(equipment.id, this.calibrationForm.getRawValue());
    this.calibrationForm.reset({
      calibrationDate: this.today(),
      certificate: '',
      performedBy: '',
      calibrationDue: '',
    });
    this.showCalibrationForm.set(false);
  }

  protected registerMaintenance(): void {
    const equipment = this.selectedEquipment();
    if (this.maintenanceForm.invalid || !equipment) {
      this.maintenanceForm.markAllAsTouched();
      return;
    }
    this.store.recordMaintenance(equipment.id, this.maintenanceForm.getRawValue());
    this.maintenanceForm.reset({
      maintenanceDate: this.today(),
      performedBy: '',
      workOrder: '',
      nextMaintenance: '',
    });
    this.showMaintenanceForm.set(false);
  }

  private today(): string {
    const date = new Date();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
  }

  /**
   * Registers the sensor when the ThingsBoard device ID is new.
   */
  protected registerSensor(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const type = SENSOR_TYPES[value.type];
    const number = 100 + this.store.sensors().length + 1;
    const added = this.store.addSensor(
      new Sensor({
        id: 0,
        code: `${type.prefix}-${number}`,
        deviceId: value.deviceId.trim(),
        type: value.type,
        unit: type.unit,
        equipmentCode: value.equipmentCode,
        lowerLimit: type.lower,
        upperLimit: type.upper,
        status: 'active',
        assignedBatch: '',
      }),
    );
    this.duplicateDevice.set(!added);
    if (added) {
      this.selectedCode.set(value.equipmentCode);
      this.form.controls.deviceId.reset();
    }
  }
}
