---
title: Why web servers use event loops
description: A slow client, socket readiness, and the C10K problem.
date: "2026-12-07"
category: Systems Programming
draft: false
---

One client sends half a header and pauses.
Another has already sent a complete request.
A worker that makes a blocking read on the first socket can spend its time waiting.
If you assign a worker to every connection, thousands of idle clients can mean thousands of workers with nothing to do.

**C10K** is the challenge of handling 10,000 concurrent connections on one server. The request rate measures how much work gets done over time. You can have many open connections and very few requests coming in. [Dan Kegel's C10K write-up](https://kegel.com/c10k.html)

**Nonblocking I/O** lets a read return immediately if it would need to wait for bytes. Webserve uses `epoll_wait` to wait for readiness across all its sockets and pipes at once. It can read the second client's request and come back to the first when more bytes arrive. Readiness can mean only part of a request is available, so we keep a buffer and a record of where we left off for each client. [Linux epoll manual](https://man7.org/linux/man-pages/man7/epoll.7.html)

## The SPED model

**SPED** stands for *single process event driven*. Here, Client B is ready, so the server works on B and keeps Client A's place for the next round. [SPED in the Flash paper](https://www.usenix.org/legacy/publications/library/proceedings/usenix99/full_papers/pai/pai_html/node7.html)

![Client A's request is incomplete. Linux reports Client B as ready. One server process handles the event, retains each client's buffers and parser state, and goes back to waiting.](../../assets/webserve/sped-model.svg)

Each connection still uses a file descriptor and some memory. Slow work done inside the loop can also delay every other client. That's the trade I wanted to understand when we built [Webserve](/experiments/webserve/).
