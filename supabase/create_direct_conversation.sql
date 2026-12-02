-- Secure mutual-follow search and direct-conversation creation.
-- Run this in Supabase SQL Editor after the chat tables and follows table exist.

create or replace function public.search_mutual_follow_profiles(
  p_query text
)
returns table (
  id uuid,
  full_name text,
  avatar_url text
)
language sql
security definer
set search_path = public
set row_security = off
as $$
  select p.id, p.full_name, p.avatar_url
  from public.profiles p
  join public.follows follows_out
    on follows_out.follower_id = auth.uid()
   and follows_out.following_id = p.id
  join public.follows follows_back
    on follows_back.follower_id = p.id
   and follows_back.following_id = auth.uid()
  where p.id <> auth.uid()
    and nullif(trim(p_query), '') is not null
    and p.full_name ilike '%' || trim(p_query) || '%'
  order by p.full_name asc nulls last
  limit 20;
$$;

revoke all on function public.search_mutual_follow_profiles(text) from public;
grant execute on function public.search_mutual_follow_profiles(text) to authenticated;


create or replace function public.create_direct_conversation(
  p_recipient_id uuid,
  p_initial_message text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
set row_security = off
as $$
declare
  v_sender_id uuid := auth.uid();
  v_conversation_id uuid;
begin
  if v_sender_id is null then
    raise exception 'You must be signed in to start a conversation.';
  end if;

  if p_recipient_id is null or p_recipient_id = v_sender_id then
    raise exception 'You cannot message yourself.';
  end if;

  perform pg_advisory_xact_lock(
    hashtextextended(
      least(v_sender_id::text, p_recipient_id::text)
      || ':' || greatest(v_sender_id::text, p_recipient_id::text),
      0
    )
  );

  if not exists (select 1 from public.profiles where id = p_recipient_id) then
    raise exception 'That user could not be found.';
  end if;

  if not exists (
    select 1
    from public.follows
    where follower_id = v_sender_id
      and following_id = p_recipient_id
  ) or not exists (
    select 1
    from public.follows
    where follower_id = p_recipient_id
      and following_id = v_sender_id
  ) then
    raise exception 'You can only message mutual follows.';
  end if;

  select c.conversation_id
  into v_conversation_id
  from public.conversations c
  join public.conversation_participants sender_participant
    on sender_participant.conversation_id = c.conversation_id
   and sender_participant.user_id = v_sender_id
  join public.conversation_participants recipient_participant
    on recipient_participant.conversation_id = c.conversation_id
   and recipient_participant.user_id = p_recipient_id
  where not exists (
    select 1
    from public.conversation_participants extra_participant
    where extra_participant.conversation_id = c.conversation_id
      and extra_participant.user_id not in (v_sender_id, p_recipient_id)
  )
    and not exists (
      select 1
      from public.conversation_listings listing_context
      where listing_context.conversation_id = c.conversation_id
    )
  limit 1;

  if v_conversation_id is null then
    insert into public.conversations (created_by)
    values (v_sender_id)
    returning conversation_id into v_conversation_id;

    insert into public.conversation_participants (conversation_id, user_id)
    values
      (v_conversation_id, v_sender_id),
      (v_conversation_id, p_recipient_id);
  end if;

  if nullif(trim(p_initial_message), '') is not null
     and not exists (
       select 1
       from public.messages
       where conversation_id = v_conversation_id
     ) then
    insert into public.messages (conversation_id, sender_id, body)
    values (v_conversation_id, v_sender_id, trim(p_initial_message));
  end if;

  return v_conversation_id;
end;
$$;

revoke all on function public.create_direct_conversation(uuid, text) from public;
grant execute on function public.create_direct_conversation(uuid, text) to authenticated;
