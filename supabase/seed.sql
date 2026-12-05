-- ============================================
-- Elite Tech Solution — seed data
-- শুধু ২টি category। প্রোডাক্ট এখানে নেই —
-- প্রোডাক্ট আসবে Google Sheet থেকে (README ধাপ ৬)।
-- কোনো প্রোডাক্টের নাম/দাম এখানে বানানো হয়নি।
-- ============================================

insert into public.categories (name, slug) values
  ('Camera & Security', 'camera-security'),
  ('Personal Care', 'personal-care')
on conflict (slug) do nothing;
