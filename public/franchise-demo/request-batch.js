// Example responses for the standalone prototype. Production checks belong on the server.
export function demoRequestError({date}) {
  const reasons=['Дата закрыта для создания заявок.',
    'Нет доступа к созданию заявки на эту дату.',
    'Должность недоступна на этом объекте.'];
  return reasons[Number(date.slice(-2))%reasons.length];
}

export function planRequests(dates,jobs,fields,check) {
  const accepted=[], rejected=[];
  for (const date of [...new Set(dates)].sort()) {
    for (const job of new Set(jobs)) {
      const request={...fields,date,job};
      const reason=check(request);
      if (reason) rejected.push({object:request.object,date,job,reason});
      else accepted.push(request);
    }
  }
  return {accepted,rejected};
}

