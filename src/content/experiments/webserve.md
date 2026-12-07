---
title: Webserve
description: A small HTTP/1.1 server we wrote in C++98 to see what happens between a browser asking for a page and getting one back.
date: "2026-12-07"
category: Systems Programming
kind: project
sourceUrl: https://github.com/Joe-0009/webserve
draft: false
---

## What we built

We wrote Webserve for the 42 curriculum. It serves files, accepts uploads, and runs scripts to generate responses.
Its configuration borrows the `server` and `location` blocks from NGINX. The `Host` header tells Webserve which site a client is asking for, even when several sites share a port.

## What we built it with

<div class="stack-icons type-small">

- ![](../../assets/webserve/stack/cplusplus.svg) C++98
- ![](../../assets/webserve/stack/linux.svg) Linux
- ![](../../assets/webserve/stack/python.svg) Python
- ![](../../assets/webserve/stack/php.svg) PHP
- ![](../../assets/webserve/stack/curl.svg) curl

</div>

We used `make` to build the server and Linux `epoll` to watch connections.
An **HTTP client** is the program that sends the request, like a browser or `curl`.
Webserve reads the bytes through a TCP **socket**, its handle for that connection.
It parses the request and sends back a status, headers, and a body when there is one.

Webserve sets `O_NONBLOCK` on client sockets and the CGI pipe it reads from. With **nonblocking I/O**, a read that would have to wait returns right away. `epoll` tells the loop which sockets and pipes are ready to try.

The bundled example `GET /cgi-bin/py/test.py?x=1` takes the CGI route. **CGI**, the Common Gateway Interface, defines how a server passes request details to a separate program. Webserve runs Python with `QUERY_STRING=x=1`, reads its output through a pipe, and turns that output into an HTTP response. PHP scripts use the same handoff.

```text
curl ── HTTP request ──> Webserve
                        ├─ runs the script
                        └─ reads its output
curl <── HTTP response ─ Webserve
```

## What we learned

One read can stop halfway through a header, and one write can send only part of the response.
We had to keep each client's place and pick up at the next readiness event. The same loop watches the CGI pipe, so a script can be running while Webserve serves another client.

[Why web servers use event loops](/notes/c10k-and-event-loops/) · [From BSD sockets to NGINX](/notes/history-of-event-driven-servers/)
