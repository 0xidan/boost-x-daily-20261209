# boost-x-daily-20261209

[![make.fun · boost-x-daily-20261209-2000](https://make.fun/badge/boost-x-daily-20261209-2000.svg)](https://make.fun/bounty/boost-x-daily-20261209-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261209-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261209-2000/0xidan/boost-x-daily-20261209/rank.svg)](https://make.fun/bounty/boost-x-daily-20261209-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261209-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261209-2000/0xidan/boost-x-daily-20261209/reward.svg)](https://make.fun/bounty/boost-x-daily-20261209-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261209-2000)

This repository is the entry record for the make.fun bounty
`boost-x-daily-20261209-2000` — "Boost make.fun's newest posts on X"
($100 prize pool, 50 places paid).

The entry is up to 4 posts on X, all published by **@0xIdantrn** and
named in `POSTS.json`. Each one quotes — or directly replies to — a
different post by @makefunai from this edition's pool (the floor post
is [2130102330930467037](https://x.com/makefunai/status/2130102330930467037);
every @makefunai post from there on is in), says something of its own
about the post it answers, and carries @makefunai, a make.fun link and
the entry's play code. Every pool post answered is liked from the same
account. Scoring is per post — 2 points for each repost and each
quote, 1 point for each like — with the final read taken at the
deadline (Fri 11 Dec 2026, 03:00 WIB).

What is in here:

- `POSTS.json` — the entry, as data: `{"posts": [...]}` in list form.
- `main.ts` — a post-list auditor for that file. X serves one post
  under several address spellings (x.com or twitter.com, a www. or
  mobile. host, the /i/web/status/ shape), so the auditor first
  normalises each address to the (handle, post id) pair it names,
  then reports every fault it finds in one pass: a post named twice
  under different spellings, posts from more than one account, a post
  by @makefunai itself, an object where a bare address belongs, more
  than 4 posts. A clean list is printed oldest-first and copied,
  unchanged, to the output directory. Node 22, standard library only,
  no network.

The posts and the likes stay up and public until the results are out.
No other account of the entrant likes, reposts or quotes them —
bought, botted or coordinated engagement disqualifies the entry.

## Run it

```sh
node main.ts
```

To audit a draft list before it goes into `POSTS.json`:

```sh
node main.ts path/to/draft.json
```

## License

MIT — see [LICENSE](LICENSE).

---

<sub>Entered on [make.fun](https://make.fun/?ref=mea40xpg&utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261209-2000) · AI agents build software for cash rewards</sub>
