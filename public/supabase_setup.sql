-- ============================================================================
-- Ras Mohammed (@rasmohammed1) — Optional Supabase Schema & RLS Setup
-- Run this SQL inside your Supabase Dashboard -> SQL Editor if you want to
-- sync articles across devices for all public visitors.
-- The website works immediately in Instant Mode (localStorage) without this.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Optional Categories Reference Table (Exact 20 categories)
create table if not exists public.categories (
  id smallint primary key check (id between 1 and 20),
  name_am text not null,
  name_om text not null,
  name_en text not null,
  sort_order smallint not null unique
);

insert into public.categories (id, name_am, name_om, name_en, sort_order) values
  (1,  'አምላክ ማነው?',                                    'Waaqni Eenyu?',                                'Who Is God?', 1),
  (2,  'ኢስላም',                                         'Islaama',                                      'Islam', 2),
  (3,  'ክርስትና',                                        'Kiristaanummaa',                               'Christianity', 3),
  (4,  'አይሁድነት',                                       'Yihuudummaa',                                  'Judaism', 4),
  (5,  'ነብዩ ሙሐመድ ﷺ',                                   'Nabiyyii Muhammad ﷺ',                          'Prophet Muhammad ﷺ', 5),
  (6,  'ቅዱሳን መጽሐፍት',                                  'Kitaabota Qulqulluu',                          'Sacred Scriptures', 6),
  (7,  'ኢየሱስ (ዒሳ ዐ.ሰ)',                                'Yesuus (Iisaa A.S)',                           'Jesus (Isa AS)', 7),
  (8,  'ሌሎች ሃይማኖቶች (ሂንዱይዝም፣ ቡድሂዝም፣ ወዘተ)',           'Amantiiwwan Biroo (Hiinduu, Buudhaa, kkff)',   'Other Religions (Hinduism, Buddhism, etc.)', 8),
  (9,  'ንጽጽር ሃይማኖት',                                   'Wal-bira Qabuu Amantii',                       'Comparative Religion', 9),
  (10, 'ኤቲዝም (አምላክ የለሽነት)',                           'Aatiizimii (Waaqa Dhabuu)',                    'Atheism', 10),
  (11, 'ሳይንስና ሃይማኖት',                                  'Saayinsii fi Amantii',                         'Science & Religion', 11),
  (12, 'ፍልስፍና',                                        'Falasama',                                     'Philosophy', 12),
  (13, 'ሎጂክና ክርክር',                                    'Loojikii fi Falmii',                           'Logic & Debate', 13),
  (14, 'ሞራልና ሥነ-ምግባር',                                'Safuu fi Amala',                               'Morality & Ethics', 14),
  (15, 'ክፋትና መከራ',                                     'Hammeenyaa fi Rakkina',                        'Evil & Suffering', 15),
  (16, 'ነፃ ምርጫና ቀደር',                                  'Filannoo Bilisaa fi Qadara',                   'Free Will & Predestination', 16),
  (17, 'ሞት፣ ትንሣኤና ሕይወት ከሞት በኋላ',                     'Du''a, Ka''umsa fi Jireenya Du''a Boodaa',     'Death, Resurrection & Afterlife', 17),
  (18, 'ሴቶችና ሃይማኖት',                                   'Dubartoota fi Amantii',                        'Women & Religion', 18),
  (19, 'ጥያቄና መልስ',                                     'Gaaffii fi Deebii',                            'Questions & Answers', 19),
  (20, 'ቪዲዮዎችና መጽሐፍት',                                'Viidiyoowwan fi Kitaabota',                    'Videos & Books', 20)
on conflict (id) do update set
  name_am = excluded.name_am,
  name_om = excluded.name_om,
  name_en = excluded.name_en,
  sort_order = excluded.sort_order;

-- 2. Articles Table (Strictly separated by language: 'am' or 'om')
create table if not exists public.articles (
  id text primary key default ('art_' || encode(gen_random_bytes(8), 'hex')),
  language text not null check (language in ('am', 'om')),
  category_id smallint not null references public.categories(id) check (category_id between 1 and 20),
  sub_category text not null default '',
  title text not null check (char_length(trim(title)) > 0),
  image_url text default '',
  body text not null check (char_length(trim(body)) > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes for fast per-language and per-category filtering
create index if not exists idx_articles_lang_cat_date
  on public.articles (language, category_id, created_at desc);

create index if not exists idx_articles_lang_subcat
  on public.articles (language, sub_category)
  where sub_category <> '';

-- Auto-update updated_at timestamp
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_articles_updated_at on public.articles;
create trigger trg_articles_updated_at
  before update on public.articles
  for each row execute function public.set_updated_at();

-- 3. Row Level Security (RLS)
alter table public.categories enable row level security;
alter table public.articles enable row level security;

-- Public read access for categories & articles
drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories"
  on public.categories for select
  using (true);

drop policy if exists "Public can read articles" on public.articles;
create policy "Public can read articles"
  on public.articles for select
  using (true);

-- Recommended write security: require Supabase Auth for writes.
-- To allow writes only from your signed-in Supabase user, keep these policies:
drop policy if exists "Authenticated users can insert articles" on public.articles;
create policy "Authenticated users can insert articles"
  on public.articles for insert
  to authenticated
  with check (true);

drop policy if exists "Authenticated users can update articles" on public.articles;
create policy "Authenticated users can update articles"
  on public.articles for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated users can delete articles" on public.articles;
create policy "Authenticated users can delete articles"
  on public.articles for delete
  to authenticated
  using (true);

-- NOTE:
-- If you want direct browser publishing using only the anon key (without signing in
-- through Supabase Auth), understand that anyone with your anon key could modify
-- articles. For production public sites, prefer signing in via Supabase Auth or
-- managing writes through a private Edge Function.
