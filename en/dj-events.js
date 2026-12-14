
(() => {
  const source = [
    {
      date: '2026.12.13',
      title: 'Holokura',
      image: 'images/dj-history/2026-04-12-holokura.jpg',
      links: [{ url: 'https://twipla.jp/events/751000', label: 'Event page' }],
      detail: '2026.12.13 (Sun) 13:00–　@ Bar Guild, Nipponbashi',
      setlistImage: 'images/dj-history/2026-12-13-holokura-dj-setlist.png',
      thumbnailAction: 'setlist',
    },
    {
      date: '2026.11.07',
      title: 'VirtuaDive vol.73 ',
      image: 'images/dj-history/2026-11-07-virtuadive-vol-73.webp',
      links: [{ url: 'https://livepocket.jp/e/1v2mc', label: 'Event page' }],
      detail: '2026.11.07 (Sat) 13:00–19:00　@ Entertainment Bar Guild',
      setlistImage: 'images/dj-history/2026-11-07-virtuadive-vol-73-dj-setlist.png',
      thumbnailAction: 'setlist',
    },
    {
      date: '2026.10.03',
      title: 'Mimimyu MEET MEAL MUSIC',
      image: 'images/dj-history/2026-10-03-mimimyu-meet-meal-music.jpg',
      links: [{ url: 'https://x.com/meetmealmusic', label: 'X' }],
      detail: '2026.10.03 (Sat) 13:30–18:30 (tentative)　@ Tugboat Taisho, Osaka　Free admission (food or drink purchase required)',
      thumbnailAction: 'disabled',
    },
    {
      date: '2026.08.30',
      title: 'BSJ (Bishoujo Appreciation Club) 5th',
      image: 'images/event2.jpg',
      links: [{ url: 'https://twipla.jp/events/691547', label: 'Event page' }],
      detail: '2026.08.30 (Sun) 13:00–　@ Bar Guild, Nipponbashi',
      setlistImage: 'images/dj-history/2026-08-30-bsj-bishojo-aikokai-5th-dj-setlist.png',
      thumbnailAction: 'setlist',
    },
    {
      date: '2026.08.09',
      title: 'Holokura',
      image: 'images/event1.jpg',
      links: [{ url: 'https://twipla.jp/events/730679/', label: 'Event page' }],
      detail: '2026.08.09 (Sun) 13:00–　@ Bar Guild, Nipponbashi',
      setlistImage: 'images/horokura-dj-setlist.png',
      thumbnailAction: 'setlist',
    },
    {
      date: '2026.04.12',
      title: 'Holokura',
      image: 'images/dj-history/2026-04-12-holokura.jpg',
      links: [{ url: 'https://twipla.jp/events/720839', label: 'Event page' }],
      setlistImage: 'images/dj-history/2026-04-12-holokura-dj-setlist.png',
      thumbnailAction: 'setlist',
    },
    {
      date: '2026.04.04',
      title: 'Mimimyu: MEET MEAL MUSIC',
      image: 'images/event3.jpg',
      links: [{ url: 'https://x.com/meetmealmusic', label: 'X' }],
      detail: '2026.04.04 (Sat) 12:30–　@ Tugboat Taisho',
      setlistImage: 'images/dj-history/2026-04-04-mimimyu-meet-meal-music-act-13-dj-setlist.png',
      thumbnailAction: 'setlist',
    },
    { date: '2026.01.10', title: 'Holokura', image: 'images/dj-history/2026-01-10-holokura.jpg', links: [{ url: 'https://twipla.jp/events/707267', label: 'Event page' }] },
    { date: '2025.10.18', title: 'Mimimyu act.12', image: 'images/dj-history/2025-10-18-mimimyu-act-12.jpeg', links: [{ url: 'https://x.com/meetmealmusic', label: 'X' }] },
    { date: '2025.09.07', title: 'Anikura-ppoi KotoVol.17', image: 'images/dj-history/2025-09-07-anikura-ppoi-koto-vol-17.png', links: [{ url: 'https://twvt.me/animo_17', label: 'Event page' }] },
    {
      date: '2025.08.24',
      title: '8/24 Kansai VCP: Kansai VTuber Club Party',
      image: 'images/dj-history/2025-08-24-kansai-vcp.png',
      links: [{ url: 'https://twipla.jp/events/688869', label: 'Event page' }],
      setlistImage: 'images/dj-history/2025-08-24-kansai-vcp-dj-setlist.png',
      thumbnailAction: 'setlist',
    },
    { date: '2025.07.29', title: 'Oretachi, Itsudatte Sauna ni Ittara Tsutaerun Dakedo: Tarinai Yoru no Totonoikata', image: 'images/dj-history/2025-07-29-ore-tachi-sauna.jpg', links: [] },
    {
      date: '2025.06.28',
      title: '0010 (#ZeroTen) 17: Generational anime club battle, June 28, 2025, 13:00 at MILULARI Legacy, Namba (¥500 off with RSVP)',
      image: 'images/dj-history/2025-06-28-0010-zeroten-vol-17.jpg',
      links: [{ url: 'https://twipla.jp/events/681808', label: 'Event page' }],
      setlistImage: 'images/dj-history/2025-06-28-0010-zeroten-vol-17-dj-setlist.png',
      thumbnailAction: 'setlist',
    },
    { date: '2025.06.01', title: 'Anikura-ppoi KotoVol.16', image: 'images/dj-history/2025-06-01-anikura-ppoi-koto-vol-16.jpg', links: [{ url: 'https://twvt.me/anipoi16_2025', label: 'Event page' }] },
    { date: '2025.05.30', title: 'Minmeshi F, Friday May 30: Spring vegetable fair and sweet-and-spicy pork, fried tofu, and egg stir-fry', image: 'images/dj-history/2025-05-30-minmeshi-f.jpg', links: [{ url: 'https://twipla.jp/events/646177', label: 'Event page' }] },
    { date: '2025.05.24', title: 'Mimimyu act.11', image: 'images/dj-history/2025-05-24-mimimyu-act-11.jpeg', links: [{ url: 'https://x.com/meetmealmusic', label: 'X' }] },
    { date: '2025.04.26', title: 'Holokura', image: 'images/dj-history/2025-04-26-holokura.jpg', links: [{ url: 'https://twipla.jp/events/669310', label: 'Event page' }] },
    { date: '2025.04.06', title: 'Anikura-ppoi Koto Vol.15', image: 'images/dj-history/2025-04-06-anikura-ppoi-koto-vol-15.jpg', links: [{ url: 'https://twvt.me/anipoi15_2025', label: 'Event page' }] },
    { date: '2025.02.22', title: 'Mimimyu act.10', image: 'images/dj-history/2025-02-22-mimimyu-act-10.jpeg', links: [{ url: 'https://x.com/meetmealmusic', label: 'X' }] },
    { date: '2025.02.01', title: 'AxE_Reboot 01', image: 'images/dj-history/2025-02-01-axe-reboot-01.jpg', links: [{ url: 'https://twvt.me/AxE_reboot01', label: 'Event page' }] },
    { date: '2024.06.30', title: 'Anikura-ppoi Koto Vol.13', image: 'images/dj-history/2024-06-30-anikura-ppoi-koto-vol-13.png', links: [{ url: 'https://twipla.jp/events/618640', label: 'Event page' }] },
    { date: '2024.06.22', title: 'Character Rhapsody Vol.1', image: 'images/dj-history/2024-06-22-character-kyosokyoku-vol-1.jpg', links: [{ url: 'https://twipla.jp/events/613994', label: 'Event page' }] },
    { date: '2024.06.15', title: 'Dennou Renbo.EX', image: 'images/dj-history/2024-06-15-denno-renbo-ex.jpg', links: [{ url: 'https://twipla.jp/events/607660', label: 'Event page' }] },
    { date: '2024.06.14', title: 'Friday Boiler Room Ver. A', image: 'images/dj-history/2024-06-14-kinyobi-boiler-room-ver-a.jpg', links: [] },
    { date: '2024.05.04', title: 'Mimimyu act.7', image: 'images/dj-history/2024-05-04-mimimyu-act-7.jpg', links: [] },
    { date: '2024.04.13', title: 'VTuber Sakaba', image: 'images/dj-history/2024-04-13-vtuber-sakaba.jpg', links: [{ url: 'https://x.com/hashtag/Vtuber%E9%85%92%E5%A0%B4?src=hashtag_click&f=live', label: 'Event page' }] },
    { date: '2024.03.22', title: 'Minmeshi F', image: 'images/dj-history/2024-03-22-minmeshi-f.jpg', links: [{ url: 'https://twipla.jp/events/601890', label: 'Event page' }] },
    { date: '2024.02.18', title: 'Anikura-ppoi Koto Vol.12', image: 'images/dj-history/2024-02-18-anikura-ppoi-koto-vol-12.png', links: [{ url: 'https://twipla.jp/events/595813', label: 'Event page' }] },
    { date: '2023.12.17', title: 'Anikura-ppoi Koto Vol.11', image: 'images/dj-history/2023-12-17-anikura-ppoi-koto-vol-11.png', links: [{ url: 'https://twipla.jp/events/590767', label: 'Event page' }] },
    { date: '2023.11.11', title: 'Mimimyu act.4', image: 'images/dj-history/2023-11-11-mimimyu-act-4.jpg', links: [{ url: 'https://twipla.jp/events/590767', label: 'Event page' }] },
    { date: '2023.10.09', title: 'Nara Otason Land: 4th Anniversary', image: 'images/dj-history/2023-10-09-nara-otason-4th.jpg', links: [{ url: 'https://twipla.jp/events/572823', label: 'Event page' }] },
    { date: '2023.09.26', title: '768Fest Vol.88', image: 'images/dj-history/2023-09-26-768fest-vol-88.jpg', links: [{ url: 'https://twipla.jp/events/579809', label: 'Event page' }] },
    { date: '2023.09.22', title: 'Minmeshi F', image: 'images/dj-history/2023-09-22-minmeshi-f.jpg', links: [{ url: 'https://twipla.jp/events/576820', label: 'Event page' }] },
    { date: '2023.09.03', title: 'A-POP Sakaba', image: 'images/dj-history/2023-09-03-apop-sakaba.jpg', links: [{ url: 'https://x.com/Freja38795672', label: 'Event page' }] },
    { date: '2023.08.20', title: 'Anishu 7', image: 'images/dj-history/2023-08-20-anishu-7.jpg', links: [{ url: 'https://twipla.jp/events/566503', label: 'Event page' }] },
    { date: '2023.07.16', title: 'Osaka Shinsekai Wonder Rank 2', image: 'images/dj-history/2023-07-16-osaka-shinsekai-wonder-rank-2.jpg', links: [{ url: 'https://twipla.jp/events/565903', label: 'Event page' }] },
    { date: '2023.03.03', title: 'Minmeshi F', image: 'images/dj-history/2023-03-03-minmeshi-f.jpg', links: [{ url: 'https://twipla.jp/events/543726', label: 'Event page' }] },
    { date: '2023.01.13', title: 'Minmeshi F', image: 'images/dj-history/2023-01-13-minmeshi-f.jpg', links: [{ url: 'https://twipla.jp/events/542435', label: 'Event page' }] },
    { date: '2022.12.29', title: 'Anikura-ppoi Koto Vol.10', image: 'images/dj-history/2022-12-29-anikura-ppoi-koto-vol-10.jpg', links: [{ url: 'https://twipla.jp/events/538822', label: 'Event page' }] },
    { date: '2022.11.13', title: 'Enjoy Off Time Vol.4', image: 'images/dj-history/2022-11-13-enjoy-offtime-vol-4.png', links: [{ url: 'https://twipla.jp/events/531495', label: 'Event page' }] },
    { date: '2022.10.22', title: 'Anibu!!!!!! -animative- Episode 54', image: 'images/dj-history/2022-10-22-anibu-animative-54.jpg', links: [{ url: 'https://twipla.jp/events/531772', label: 'Event page' }] },
    { date: '2022.10.09', title: 'Nara Otason Land: 3rd Anniversary', image: 'images/dj-history/2022-10-09-nara-otason-3rd.jpg', links: [{ url: 'https://twipla.jp/events/524268', label: 'Event page' }] },
    { date: '2022.09.24', title: 'Atsumare ERG no Mori', image: 'images/dj-history/2022-09-24-erg-no-mori.jpg', links: [{ url: 'https://twipla.jp/events/521668', label: 'Event page' }] },
    { date: '2022.07.24', title: 'Nara Otason Land', image: 'images/dj-history/2022-07-24-nara-otason.jpg', links: [{ url: 'https://twipla.jp/events/514542', label: 'Event page' }] },
    { date: '2022.04.16', title: 'Yoi no Beat 2 V', image: 'images/dj-history/2022-04-16-yoi-no-beat-2-v.jpg', links: [{ url: 'https://twipla.jp/events/508113', label: 'Event page' }] },
    { date: '2021.12.29', title: 'Anikura-ppoi Koto Vol.09', image: 'images/dj-history/2021-12-29-anikura-ppoi-koto-vol-09.gif', links: [{ url: 'https://twipla.jp/events/499870', label: 'Event page' }] },
    { date: '2021.10.03', title: 'Nara Otason Land', image: 'images/dj-history/2021-10-03-nara-otason.jpg', links: [{ url: 'https://twipla.jp/events/531495', label: 'Event page' }] },
  ];

  const keys = new Set();
  const events = source.filter((event) => {
    const key = `${event.date}\u0000${event.title}`;
    if (keys.has(key)) {
      console.warn(`[DJ_EVENTS] Kept the first entry for duplicate: ${event.date} ${event.title}`);
      return false;
    }
    keys.add(key);
    return true;
  }).map((event) => Object.freeze({ ...event, links: Object.freeze([...event.links]) }));

  window.DJ_EVENTS = Object.freeze(events);
})();
