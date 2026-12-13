-- Seguridad de Mileer DevTrack. Ejecutar en el SQL Editor (se puede repetir).
begin;

create table if not exists public.app_users (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.app_users enable row level security;
revoke all on public.app_users from anon, authenticated;

-- Usuario autorizado y con menos de 6 horas desde que inició sesión
create or replace function public.has_access() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.app_users where user_id = auth.uid())
    and coalesce((auth.jwt() -> 'amr' -> 0 ->> 'timestamp')::bigint > extract(epoch from now()) - 21600, false)
$$;
revoke all on function public.has_access() from public, anon;
grant execute on function public.has_access() to authenticated;

do $$
declare t text; p record; rule text;
begin
  foreach t in array array['devtrack_settings','devtrack_activities','devtrack_sessions','devtrack_projects',
    'devtrack_evaluations','devtrack_resources','devtrack_timer','movements','debts','debt_payments',
    'fit_routines','fit_workouts','fit_water','note_tasks','note_notes']
  loop
    -- se eliminan las políticas anteriores (incluidas las "Allow all")
    for p in select policyname from pg_policies where schemaname = 'public' and tablename = t loop
      execute format('drop policy %I on public.%I', p.policyname, t);
    end loop;
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    rule := case when t like 'devtrack%' then '(select public.has_access())'
                 else '(select public.has_access()) and user_id = auth.uid()' end;
    if t = 'debt_payments' then
      execute format('create policy solo_dueno on public.%I for select to authenticated using (%s)', t, rule);
      execute format('grant select on public.%I to authenticated', t);
    else
      execute format('create policy solo_dueno on public.%I to authenticated using (%s) with check (%s)', t, rule, rule);
      execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    end if;
  end loop;
end $$;

-- Los pagos de deudas solo se registran con esta función
create or replace function public.pay_installment(p_debt uuid, p_n int, p_date date)
returns void language plpgsql security definer set search_path = '' as $$
declare d public.debts; credit numeric; amt numeric; mid uuid := gen_random_uuid();
begin
  if not public.has_access() then raise exception 'Acceso no autorizado'; end if;
  select * into d from public.debts where id = p_debt and user_id = auth.uid() for update;
  if not found then raise exception 'Deuda no encontrada'; end if;
  if p_n is null or p_n <= d.paid_before or p_n > d.installments then raise exception 'Cuota no válida'; end if;
  if exists (select 1 from public.debt_payments where debt_id = p_debt and n = p_n) then return; end if;
  select coalesce(sum(m.amount), 0) into credit from public.debt_payments p
    join public.movements m on m.id = p.id where p.debt_id = p_debt and p.n is null;
  amt := case when p_n < d.installments then d.installment else d.total - d.installment * (d.installments - 1) end;
  credit := credit - d.installment * (p_n - 1 - d.paid_before
    - (select count(*) from public.debt_payments where debt_id = p_debt and n < p_n));
  amt := amt - greatest(0, least(amt, credit));
  if amt <= 0 then raise exception 'Esta cuota ya está cubierta'; end if;
  insert into public.movements (id, user_id, type, amount, category, note, date)
    values (mid, auth.uid(), 'egreso', amt, 'Deudas', d.name || ' · cuota ' || p_n, p_date);
  insert into public.debt_payments (id, user_id, debt_id, n) values (mid, auth.uid(), p_debt, p_n);
end $$;
revoke all on function public.pay_installment(uuid, int, date) from public, anon;
grant execute on function public.pay_installment(uuid, int, date) to authenticated;

-- Al borrar un movimiento o una deuda se borra su registro de pago
alter table public.debt_payments drop constraint if exists debt_payments_id_fkey,
  add constraint debt_payments_id_fkey foreign key (id) references public.movements(id) on delete cascade;
alter table public.debt_payments drop constraint if exists debt_payments_debt_id_fkey,
  add constraint debt_payments_debt_id_fkey foreign key (debt_id) references public.debts(id) on delete cascade;

-- Bloquea enlaces que ejecutan código
alter table public.devtrack_resources drop constraint if exists url_segura,
  add constraint url_segura check (url !~* '^\s*(javascript|data|vbscript):') not valid;

commit;

-- DESPUÉS: autoriza tu usuario (cambia el correo) y ejecuta solo esta línea
-- insert into public.app_users select id from auth.users where email = 'tu@correo.com';
