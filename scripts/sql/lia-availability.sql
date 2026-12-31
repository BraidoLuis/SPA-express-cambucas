-- Permite a consulta de horários pela rota de servidor da Lia.
grant execute on function public.get_available_slots(uuid, uuid, date) to service_role;
