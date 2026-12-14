# Supabase setup

1. Create a Supabase project in your own account.
2. In Project Settings → API, copy the Project URL and anon/publishable key into your local `.env.local`.
3. Run `migrations/001_initial_schema.sql` in the SQL Editor.
4. Create private storage buckets named `profile-photos` and `gallery-images`. Apply bucket policies only after reviewing your access model.
5. Promote the first trusted administrator manually using the SQL Editor after their account exists:

```sql
update public.profiles set role = 'admin' where id = 'AUTH_USER_UUID';
```

Never put a service-role key in a Vite environment variable. Vite variables are exposed to browser users.

The current website foundation does not yet submit membership applications to Supabase; its form currently reports setup status. The next implementation stage must add the Auth sign-up + profile/application transaction and upload flow, then member/admin workflows. Test RLS using separate anonymous, member and admin accounts before launch.
