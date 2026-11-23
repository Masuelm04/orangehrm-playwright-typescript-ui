export const leaveLocators = {
  menuLink: 'Licencias y Permisos',
  applyLink: 'Solicitar',
  myLeaveLink: 'Mis Permisos',
  leaveListLink: 'Listado de licencias y permisos',
  leaveTypeSelect: '.oxd-select-text',
  dateInputs: '.oxd-date-input input',
  applyButton: /^(solicitar|aplicar|apply)$/i,
  approveButton: /^(aprobar|approve)$/i,
  requestRows: '.oxd-table-card [role="row"]',
  pendingStatus: /pendiente|pending approval/i,
  scheduledStatus: /programad[oa]|scheduled/i,
  insufficientBalanceMessage:
  /saldo insuficiente|saldo excedido|no (?:tiene|hay) disponibilidad suficiente|leave balance exceeded|insufficient (?:leave )?balance/i,
};