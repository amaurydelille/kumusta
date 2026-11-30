-- First-party analytics never stored a row: the app upserts with
-- `on conflict (user_id, client_event_id) do nothing`, and Postgres needs
-- SELECT on the conflict columns for that. The app role only had INSERT, so
-- every event failed with 42501 and stayed in the device outbox.
--
-- Grant read access to the two conflict columns only. The existing
-- `kumusta_analytics_conflict_check_own` policy still limits it to the
-- caller's own rows, and no event content becomes readable.
grant select (user_id, client_event_id) on public.kumusta_analytics_events to authenticated;

-- Keep only onboarding events (see the comment inside the function).
CREATE OR REPLACE FUNCTION public.kumusta_validate_analytics_event() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO 'pg_catalog', 'public'
    AS $_$
declare
  v_allowed_keys constant text[] := array[
    'active_seconds', 'answer_id', 'app_build', 'app_version',
    'assistant_fragments', 'attempt', 'audio_duration_ms', 'autoplay',
    'availability', 'card_id', 'card_index', 'cards_answered',
    'cards_presented', 'catalog_count', 'category', 'choice_id',
    'client_session_id', 'content_kind', 'correct_count',
    'daily_limit_seconds', 'daily_minutes', 'difficulty_feedback',
    'end_reason', 'entitlement_found', 'entry_point', 'error_category',
    'feedback_requested', 'goal', 'got_it_count', 'has_topic_preference',
    'hint_revealed', 'hint_visible', 'is_correct', 'is_first_attempt',
    'is_replay', 'lesson_id', 'level', 'live_engine', 'matched_target', 'mode', 'muted',
    'offering', 'onboarding_flow_version', 'package_id', 'pace_feedback', 'personality',
    'platform',
    'playback_result', 'playback_source', 'playback_speed', 'position',
    'question_id', 'question_index',
    'recording_duration_ms', 'remaining_seconds', 'replay_count',
    'response_ms', 'reveal_type', 'round_count', 'score', 'screen_name',
    'skipped_reason', 'source', 'source_lesson_id', 'start_error', 'started', 'step',
    'step_count', 'step_id', 'step_index', 'step_kind', 'text_kind',
    'total_cards', 'user_fragments', 'value', 'vocabulary_id'
  ];
  v_key text;
  v_value text;
begin
  if new.event_name not in (
    'app_opened', 'screen_viewed', 'tab_selected',
    'account_action_started', 'account_action_completed', 'account_action_failed',
    'profile_updated', 'setting_changed', 'feature_action',
    'paywall_dismissed', 'purchase_started', 'purchase_cancelled',
    'restore_started', 'restore_failed',
    'onboarding_started', 'onboarding_step_viewed', 'onboarding_option_selected',
    'onboarding_step_completed', 'onboarding_abandoned', 'onboarding_completed',
    'onboarding_save_failed',
    'value_demo_completed',
    'paywall_viewed', 'trial_started', 'purchase_completed', 'purchase_failed',
    'restore_completed',
    'lesson_started', 'lesson_opened', 'lesson_step_viewed', 'lesson_step_completed',
    'lesson_audio_played', 'lesson_phrase_revealed', 'lesson_answer_submitted',
    'lesson_recording_started', 'lesson_recording_completed',
    'lesson_pronunciation_evaluated', 'lesson_speaking_skipped',
    'lesson_vocabulary_opened', 'lesson_vocabulary_saved',
    'lesson_exercises_completed', 'lesson_abandoned', 'lesson_completed',
    'session_feedback_submitted',
    'practice_opened', 'practice_mode_selected',
    'flashcard_session_started', 'flashcard_presented', 'flashcard_answered',
    'flashcard_audio_played', 'flashcard_session_abandoned',
    'flashcard_session_completed',
    'vocabulary_opened', 'vocabulary_saved', 'vocabulary_removed',
    'vocabulary_audio_played',
    'review_session_started', 'review_session_abandoned', 'review_session_completed',
    'app_review_prompt_shown', 'app_review_requested', 'app_review_prompt_dismissed',
    'review_rated',
    'live_practice_opened', 'live_practice_start_requested', 'live_practice_started',
    'live_practice_start_failed', 'live_practice_mute_changed', 'live_practice_ended',
    'lesson_history_opened', 'lesson_history_audio_played'
  ) then
    raise exception 'unsupported analytics event';
  end if;

  -- First-party analytics keeps the onboarding funnel only. Every other known
  -- event is accepted and discarded, so shipped builds clear their outbox
  -- instead of retrying it forever. The rule matches the client, which tags
  -- an event as onboarding by its name or by its screen.
  if new.event_name not like 'onboarding\_%'
     and coalesce(new.properties ->> 'screen_name', '') not like 'onboarding\_%'
  then
    return null;
  end if;

  if new.occurred_at < now() - interval '7 days'
     or new.occurred_at > now() + interval '5 minutes'
  then
    raise exception 'analytics timestamp outside accepted window';
  end if;

  for v_key, v_value in
    select key, value #>> '{}'
    from jsonb_each(new.properties)
  loop
    if not (v_key = any(v_allowed_keys))
       or jsonb_typeof(new.properties -> v_key) <> 'string'
       or char_length(v_value) > 100
    then
      raise exception 'unsupported analytics property';
    end if;
  end loop;

  if new.event_name = 'onboarding_completed' and (
    new.properties ->> 'goal' not in (
      'family', 'lifeInThePhilippines', 'travel', 'partner', 'work', 'culture'
    )
    or new.properties ->> 'level' not in ('beginner', 'intermediate', 'advanced')
    -- The onboarding offers 5/7/10/15 minutes; 3 is kept for older builds.
    or new.properties ->> 'daily_minutes' not in ('3', '5', '7', '10', '15')
  ) then
    raise exception 'invalid onboarding analytics values';
  end if;

  if new.event_name = 'value_demo_completed'
     and new.properties ->> 'attempt' <> 'completed'
  then
    raise exception 'invalid demo analytics values';
  end if;

  if new.event_name = 'restore_completed'
     and new.properties ->> 'entitlement_found' not in ('true', 'false')
  then
    raise exception 'invalid restore analytics values';
  end if;

  if new.event_name in ('purchase_completed', 'purchase_failed')
     and exists (
       select 1
       from jsonb_each_text(new.properties) property
       where property.key not in ('app_version', 'app_build', 'onboarding_flow_version')
         and property.value !~ '^[A-Za-z0-9._$:-]{1,100}$'
     )
  then
    raise exception 'invalid purchase analytics value';
  end if;

  return new;
end;
$_$;

revoke all on function public.kumusta_validate_analytics_event() from public, anon, authenticated;
grant execute on function public.kumusta_validate_analytics_event() to service_role;
