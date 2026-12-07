---
title: From BSD sockets to NGINX
description: A short trail through socket readiness, the Reactor pattern, and early event driven web servers.
date: "2026-12-07"
category: Systems Programming
draft: false
---

A useful place to start is 4.2BSD. Its `select()` call let one program wait on several file descriptors and learn which ones were ready. In the 1990s, **Douglas C. Schmidt** described the **Reactor pattern**. One part of the program waits for events, then hands each one to the code that knows what to do with it. [select() history](https://man7.org/linux/man-pages/man2/select.2.html#HISTORY) · [Schmidt's Reactor paper](https://www.dre.vanderbilt.edu/~schmidt/PDF/Reactor.pdf)

In 1999, Vivek S. Pai, Peter Druschel, and Willy Zwaenepoel published their work on Flash, a web server that used an event loop with helper processes for disk work. Around the same time, Dan Kegel's C10K write-up collected approaches to serving thousands of clients on one machine. [Flash paper](https://www.usenix.org/legacy/publications/library/proceedings/usenix99/full_papers/pai/pai_html/index.html) · [C10K](https://kegel.com/c10k.html)

Igor Sysoev read Kegel's write-up and studied existing servers before starting NGINX in 2002. By the first public release in 2004, NGINX supported `epoll`, the Linux API we used in [Webserve](/experiments/webserve/). [Sysoev's account](https://mailman.nginx.org/pipermail/nginx/2008-May/004816.html)
