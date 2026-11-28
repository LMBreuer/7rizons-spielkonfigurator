create function project_access_internal.promote_superadmin(p_user uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not public.is_superadmin() then raise exception 'Nur Superadministration'; end if;
  perform 1 from auth.users where id = p_user and email_confirmed_at is not null for update;
  if not found then raise exception 'Kein bestätigtes Konto mit dieser E-Mail-Adresse'; end if;
  insert into public.admins(user_id) values(p_user) on conflict do nothing;
  insert into public.superadmins(user_id) values(p_user) on conflict do nothing;
end $$;

create function project_access_internal.set_submission_review(p_id uuid, p_reviewed boolean)
returns text language plpgsql security definer set search_path = '' as $$
declare saved_status text;
begin
  if p_reviewed is null then raise exception 'Ungültiger Status'; end if;
  update public.submissions set status = case when p_reviewed then 'gesichtet' else 'eingereicht' end
    where id = p_id and (public.is_admin() or public.is_workshop_moderator(workshop_id))
    returning status into saved_status;
  if not found then raise exception 'Nur Administration oder Moderation dieses Workshops'; end if;
  return saved_status;
end $$;

create function public.promote_superadmin(p_user uuid)
returns void language sql security invoker set search_path = '' as $$
  select project_access_internal.promote_superadmin(p_user);
$$;

create function public.set_submission_review(p_id uuid, p_reviewed boolean)
returns text language sql security invoker set search_path = '' as $$
  select project_access_internal.set_submission_review(p_id, p_reviewed);
$$;

revoke all on function project_access_internal.promote_superadmin(uuid),
  project_access_internal.set_submission_review(uuid,boolean), public.promote_superadmin(uuid),
  public.set_submission_review(uuid,boolean) from public, anon, authenticated;
grant execute on function project_access_internal.promote_superadmin(uuid),
  project_access_internal.set_submission_review(uuid,boolean), public.promote_superadmin(uuid),
  public.set_submission_review(uuid,boolean) to authenticated;
