-- 042: Database-level guard for the home layout. Hero and Contact can never be hidden (the main call-to-action
-- links point at #contact) and the visible/hidden flags can't be set to NULL. Additive trigger only.
create or replace function public.home_layout_guard() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.key in ('hero', 'contact') and new.visible is distinct from true then
    raise exception 'The % section cannot be hidden.', new.key using errcode = 'check_violation';
  end if;
  return new;
end $$;
drop trigger if exists home_layout_guard on public.home_layout;
create trigger home_layout_guard before insert or update on public.home_layout
  for each row execute function public.home_layout_guard();
