import { HttpClient, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { EquipmentCalibration } from '../domain/model/equipment-calibration.entity';
import { EquipmentMaintenance } from '../domain/model/equipment-maintenance.entity';
import { EquipmentCalibrationsApiEndpoint } from './equipment-calibrations-api-endpoint';
import { EquipmentMaintenancesApiEndpoint } from './equipment-maintenances-api-endpoint';

describe('equipment history API', () => {
  let http: HttpClient;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('maps direct calibration lists and posts API field names', () => {
    const endpoint = new EquipmentCalibrationsApiEndpoint(http, 42);
    let calibrations: EquipmentCalibration[] = [];

    endpoint.getAll().subscribe((items) => (calibrations = items));
    httpTesting.expectOne((request) => request.url.endsWith('/equipment/42/calibrations')).flush([
      {
        id: 7,
        calibrationDate: '2026-04-02',
        certificate: 'CERT-7',
        performedBy: 'Technician',
        calibrationDue: '2027-04-02',
      },
    ]);

    expect(calibrations).toEqual([
      new EquipmentCalibration(7, '2026-04-02', 'CERT-7', 'Technician', '2027-04-02'),
    ]);

    endpoint.create(
      new EquipmentCalibration(0, '2026-04-02', 'CERT-7', 'Technician', '2027-04-02'),
    ).subscribe();
    const request = httpTesting.expectOne((req) => req.url.endsWith('/equipment/42/calibrations'));
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      id: 0,
      calibrationDate: '2026-04-02',
      certificate: 'CERT-7',
      performedBy: 'Technician',
      calibrationDue: '2027-04-02',
    });
    request.flush({
      id: 8,
      calibrationDate: '2026-04-02',
      certificate: 'CERT-7',
      performedBy: 'Technician',
      calibrationDue: '2027-04-02',
    });
  });

  it('maps direct maintenance lists and posts API field names', () => {
    const endpoint = new EquipmentMaintenancesApiEndpoint(http, 42);
    let maintenances: EquipmentMaintenance[] = [];

    endpoint.getAll().subscribe((items) => (maintenances = items));
    httpTesting.expectOne((request) => request.url.endsWith('/equipment/42/maintenances')).flush([
      {
        id: 9,
        maintenanceDate: '2026-05-03',
        performedBy: 'Technician',
        workOrder: 'WO-9',
        nextMaintenance: '2026-11-03',
      },
    ]);

    expect(maintenances).toEqual([
      new EquipmentMaintenance(9, '2026-05-03', 'Technician', 'WO-9', '2026-11-03'),
    ]);

    endpoint.create(
      new EquipmentMaintenance(0, '2026-05-03', 'Technician', 'WO-9', '2026-11-03'),
    ).subscribe();
    const request = httpTesting.expectOne((req) => req.url.endsWith('/equipment/42/maintenances'));
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      id: 0,
      maintenanceDate: '2026-05-03',
      performedBy: 'Technician',
      workOrder: 'WO-9',
      nextMaintenance: '2026-11-03',
    });
    request.flush({
      id: 10,
      maintenanceDate: '2026-05-03',
      performedBy: 'Technician',
      workOrder: 'WO-9',
      nextMaintenance: '2026-11-03',
    });
  });
});
