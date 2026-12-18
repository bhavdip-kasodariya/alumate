-- Business logo for the quotation PDF. The app shrinks the picture on the phone and stores it
-- here as a small data URI (PNG or JPEG), so the logo follows the user to a new phone.
-- The PDF itself is still built on the device and never stored. The empty string means "no logo".
-- profiles already grants select/update to authenticated at table level and is protected by the
-- existing row policies, so no new grant or policy is needed for the new column.
alter table public.profiles
  add column logo_data text not null default ''
  constraint profiles_logo_data_valid check (
    logo_data = ''
    or (
      length(logo_data) <= 400000
      and logo_data ~ '^data:image/(png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$'
    )
  );
