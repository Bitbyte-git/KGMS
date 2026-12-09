const componentService = require('./component.service');

describe('Component Lifecycle Management Rules', () => {
  it('flags a component due when the hour meter is inside the warning window', () => {
    expect(componentService.isHourDue(240, 250, 50)).toBe(true);
    expect(componentService.isHourDue(180, 250, 50)).toBe(false);
    expect(componentService.isHourDue(undefined, 250, 50)).toBe(false);
  });

  it('should accurately calculate next service due date based on interval in days', () => {
    const installDate = new Date('2026-01-01T00:00:00.000Z');
    const intervalDays = 180; // 6 months
    const dueDate = componentService.calculateNextDueDate(installDate, intervalDays);

    expect(dueDate).toBeInstanceOf(Date);
    // 180 days = 180 * 24 * 60 * 60 * 1000 ms
    const diffDays = Math.round((dueDate.getTime() - installDate.getTime()) / (1000 * 60 * 60 * 24));
    expect(diffDays).toBe(180);
  });

  it('should enforce independence rule: different components have independent intervals and due dates', () => {
    const installDate = new Date('2026-01-01T00:00:00.000Z');
    const engineOilDueDate = componentService.calculateNextDueDate(installDate, 180); // 6 months
    const lubeFilterDueDate = componentService.calculateNextDueDate(installDate, 365); // 12 months
    const batteryDueDate = componentService.calculateNextDueDate(installDate, 1095); // 3 years

    expect(engineOilDueDate.getTime()).not.toBe(lubeFilterDueDate.getTime());
    expect(lubeFilterDueDate.getTime()).not.toBe(batteryDueDate.getTime());

    // When engine oil is serviced after 180 days:
    const serviceDate = new Date('2026-06-30T00:00:00.000Z');
    const newOilDueDate = componentService.calculateNextDueDate(serviceDate, 180);

    // Engine oil schedule is updated
    expect(newOilDueDate.getTime()).toBeGreaterThan(engineOilDueDate.getTime());
    // While lube filter and battery remain on their original independent dates
    const batteryDiffDays = Math.round((batteryDueDate.getTime() - installDate.getTime()) / 86400000);
    expect(batteryDiffDays).toBe(1095);
    const filterDiffDays = Math.round((lubeFilterDueDate.getTime() - installDate.getTime()) / 86400000);
    expect(filterDiffDays).toBe(365);
  });
});
