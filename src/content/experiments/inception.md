---
title: Inception
description: A WordPress stack I built from Dockerfiles to learn how a web server, an application, and a database fit together.
date: "2026-12-07"
category: Infrastructure
kind: project
sourceUrl: https://github.com/aymanelfadl/MyInception
draft: false
---

## What I built

I set up a WordPress site inside a virtual machine for the 42 Inception project. NGINX receives HTTPS requests. WordPress runs in its own container, MariaDB keeps the site data, and Redis caches objects WordPress can reuse.

I also added Adminer to inspect the database, a small static site, FTP access to the WordPress files, and cAdvisor to see what resources the containers use.

## What I built it with

<div class="stack-icons type-small">

- ![](../../assets/inception/stack/docker.svg) Docker Compose
- ![](../../assets/inception/stack/debian.svg) Debian
- ![](../../assets/inception/stack/nginx.svg) NGINX
- ![](../../assets/inception/stack/wordpress.svg) WordPress
- ![](../../assets/inception/stack/php.svg) PHP-FPM
- ![](../../assets/inception/stack/mariadb.svg) MariaDB
- ![](../../assets/inception/stack/redis.svg) Redis

</div>

I built the main service images from Debian. `make` uses Docker Compose to build and start the stack. The containers share a Docker network inside the VM, so NGINX can find `wordpress:9000` by name.

NGINX serves static files from the shared WordPress volume. It passes PHP requests to PHP-FPM over FastCGI. PHP-FPM manages the workers that run the WordPress code and send the result back to NGINX.

![A browser connects to NGINX over HTTPS on port 443. Inside a Docker network, NGINX passes PHP requests to WordPress and PHP-FPM. WordPress uses MariaDB for data and Redis for cached objects.](../../assets/inception/request-flow.svg)

## What I learned

Posts and uploads need somewhere to live when a container is replaced. I used separate named volumes for the database and WordPress files, backed by directories on the VM. Compose mounts passwords as files the containers can read at startup.

Starting a container and having it ready to answer are two steps. Compose starts MariaDB before WordPress, and the WordPress startup script waits for MariaDB to respond before it tries to install. [Docker's startup order guide](https://docs.docker.com/compose/how-tos/startup-order/)
