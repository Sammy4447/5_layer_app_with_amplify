-- seed mcu titles
--
-- Marvel Studios live-action films, Disney+ live-action series (one row per
-- season) and Special Presentations released up to 2026-12-23.
-- Animated shows (What If...?, Eyes of Wakanda, Marvel Zombies, ...) and the
-- Netflix/ABC/Hulu shows are left out.
--
-- release_date / mcu_phase: Wikipedia MCU film and TV lists (checked 2026-12-23).
-- timeline_order: approximate in-universe order (Disney+ timeline order where
--   known, otherwise Wikipedia's in-universe timeline). Steps of 10 leave room
--   to slot new titles in between without renumbering.
-- runtime_minutes: null where not verified yet.

insert into public.titles
  (slug, name, kind, mcu_phase, release_date, timeline_order, runtime_minutes)
values
  -- Phase 1
  ('iron-man',                         'Iron Man',                                    'movie',   1, '2008-05-02',  30, 126),
  ('the-incredible-hulk',              'The Incredible Hulk',                         'movie',   1, '2008-06-13',  50, 112),
  ('iron-man-2',                       'Iron Man 2',                                  'movie',   1, '2010-05-07',  40, 124),
  ('thor',                             'Thor',                                        'movie',   1, '2011-05-06',  60, 115),
  ('captain-america-the-first-avenger','Captain America: The First Avenger',          'movie',   1, '2011-07-22',  10, 124),
  ('the-avengers',                     'The Avengers',                                'movie',   1, '2012-05-04',  70, 143),
  -- Phase 2
  ('iron-man-3',                       'Iron Man 3',                                  'movie',   2, '2013-05-03',  80, 130),
  ('thor-the-dark-world',              'Thor: The Dark World',                        'movie',   2, '2013-11-08',  90, 112),
  ('captain-america-the-winter-soldier','Captain America: The Winter Soldier',        'movie',   2, '2014-04-04', 100, 136),
  ('guardians-of-the-galaxy',          'Guardians of the Galaxy',                     'movie',   2, '2014-08-01', 110, 121),
  ('avengers-age-of-ultron',           'Avengers: Age of Ultron',                     'movie',   2, '2015-05-01', 130, 141),
  ('ant-man',                          'Ant-Man',                                     'movie',   2, '2015-07-17', 140, 117),
  -- Phase 3
  ('captain-america-civil-war',        'Captain America: Civil War',                  'movie',   3, '2016-05-06', 150, 147),
  ('doctor-strange',                   'Doctor Strange',                              'movie',   3, '2016-11-04', 190, 115),
  ('guardians-of-the-galaxy-vol-2',    'Guardians of the Galaxy Vol. 2',              'movie',   3, '2017-05-05', 120, 136),
  ('spider-man-homecoming',            'Spider-Man: Homecoming',                      'movie',   3, '2017-07-07', 180, 133),
  ('thor-ragnarok',                    'Thor: Ragnarok',                              'movie',   3, '2017-11-03', 200, 130),
  ('black-panther',                    'Black Panther',                               'movie',   3, '2018-02-16', 170, 134),
  ('avengers-infinity-war',            'Avengers: Infinity War',                      'movie',   3, '2018-04-27', 220, 149),
  ('ant-man-and-the-wasp',             'Ant-Man and the Wasp',                        'movie',   3, '2018-07-06', 210, 118),
  ('captain-marvel',                   'Captain Marvel',                              'movie',   3, '2019-03-08',  20, 124),
  ('avengers-endgame',                 'Avengers: Endgame',                           'movie',   3, '2019-04-26', 230, 181),
  ('spider-man-far-from-home',         'Spider-Man: Far From Home',                   'movie',   3, '2019-07-02', 300, 129),
  -- Phase 4
  ('wandavision',                      'WandaVision',                                 'series',  4, '2021-01-15', 250, null),
  ('the-falcon-and-the-winter-soldier','The Falcon and the Winter Soldier',           'series',  4, '2021-03-19', 280, null),
  ('loki-s1',                          'Loki (Season 1)',                             'series',  4, '2021-06-09', 240, null),
  ('black-widow',                      'Black Widow',                                 'movie',   4, '2021-07-09', 160, 134),
  ('shang-chi',                        'Shang-Chi and the Legend of the Ten Rings',   'movie',   4, '2021-09-03', 270, 132),
  ('eternals',                         'Eternals',                                    'movie',   4, '2021-11-05', 290, 156),
  ('hawkeye',                          'Hawkeye',                                     'series',  4, '2021-11-24', 330, null),
  ('spider-man-no-way-home',           'Spider-Man: No Way Home',                     'movie',   4, '2021-12-17', 310, 148),
  ('moon-knight',                      'Moon Knight',                                 'series',  4, '2022-03-30', 340, null),
  ('doctor-strange-multiverse-of-madness','Doctor Strange in the Multiverse of Madness','movie',  4, '2022-05-06', 320, 126),
  ('ms-marvel',                        'Ms. Marvel',                                  'series',  4, '2022-06-08', 380, null),
  ('thor-love-and-thunder',            'Thor: Love and Thunder',                      'movie',   4, '2022-07-08', 390, 119),
  ('she-hulk-attorney-at-law',         'She-Hulk: Attorney at Law',                   'series',  4, '2022-08-18', 370, null),
  ('werewolf-by-night',                'Werewolf by Night',                           'special', 4, '2022-10-07', 400,  53),
  ('black-panther-wakanda-forever',    'Black Panther: Wakanda Forever',              'movie',   4, '2022-11-11', 350, 161),
  ('guardians-holiday-special',        'The Guardians of the Galaxy Holiday Special', 'special', 4, '2022-11-25', 420,  44),
  -- Phase 5
  ('ant-man-and-the-wasp-quantumania', 'Ant-Man and the Wasp: Quantumania',           'movie',   5, '2023-02-17', 440, 125),
  ('guardians-of-the-galaxy-vol-3',    'Guardians of the Galaxy Vol. 3',              'movie',   5, '2023-05-05', 450, 150),
  ('secret-invasion',                  'Secret Invasion',                             'series',  5, '2023-06-21', 460, null),
  ('loki-s2',                          'Loki (Season 2)',                             'series',  5, '2023-10-05', 480, null),
  ('the-marvels',                      'The Marvels',                                 'movie',   5, '2023-11-10', 470, 105),
  ('echo',                             'Echo',                                        'series',  5, '2024-01-09', 360, null),
  ('deadpool-and-wolverine',           'Deadpool & Wolverine',                        'movie',   5, '2024-07-26', 260, 128),
  ('agatha-all-along',                 'Agatha All Along',                            'series',  5, '2024-09-18', 490, null),
  ('captain-america-brave-new-world',  'Captain America: Brave New World',            'movie',   5, '2025-02-14', 510, null),
  ('daredevil-born-again-s1',          'Daredevil: Born Again (Season 1)',            'series',  5, '2025-03-04', 500, null),
  ('thunderbolts',                     'Thunderbolts*',                               'movie',   5, '2025-05-02', 520, null),
  ('ironheart',                        'Ironheart',                                   'series',  5, '2025-06-24', 410, null),
  -- Phase 6
  ('the-fantastic-four-first-steps',   'The Fantastic Four: First Steps',             'movie',   6, '2025-07-25', 580, null),
  ('wonder-man',                       'Wonder Man',                                  'series',  6, '2026-01-27', 430, null),
  ('daredevil-born-again-s2',          'Daredevil: Born Again (Season 2)',            'series',  6, '2026-03-24', 530, null),
  ('the-punisher-one-last-kill',       'The Punisher: One Last Kill',                 'special', 6, '2026-05-12', 540, null),
  ('spider-man-brand-new-day',         'Spider-Man: Brand New Day',                   'movie',   6, '2026-07-31', 550, null),
  ('visionquest',                      'VisionQuest',                                 'series',  6, '2026-10-13', 560, null),
  ('avengers-doomsday',                'Avengers: Doomsday',                          'movie',   6, '2026-12-18', 590, null);
