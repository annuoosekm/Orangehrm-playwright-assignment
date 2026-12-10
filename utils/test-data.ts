import { EmployeeData } from '../pages/EmployeeDetailsPage';

export function uniqueEmployeeData(): EmployeeData {
  const stamp = Date.now().toString().slice(-7);
  return {
    firstName: `Auto${stamp}`,
    middleName: 'QA',
    lastName: 'Assessment'
  };
}
