---
title: Can five fair locks still deadlock?
description: I followed one fork around the table to see what a fair Java lock could guarantee.
date: "2026-12-16"
category: Java
tags: [concurrency, deadlock, fairness, dining-philosophers]
draft: false
---

In my [Dining Philosophers experiment](/experiments/dining-philosophers/), I put requests for two forks in a queue. Could I get rid of that queue if I gave each fork a fair lock?

Suppose I use [`new ReentrantLock(true)`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html) for each fork. When a fork becomes available, the lock favors the thread that’s waited longest.

Now I let all five philosophers pick up their left fork. Each needs one more to eat.

![Each philosopher holds the fork with his number. The arrows show who waits for whom, from P1 to P2 to P3 to P4 to P5 and back to P1.](../../assets/deadlock.svg)

I follow fork 1. Only philosopher 5 is waiting for it. Philosopher 1 holds it and needs fork 2. I follow the chain around the table and end up back at 5, still holding fork 5.

That’s a **deadlock**. Every queue has just one waiter, and nobody can release a fork.

In my Java version, I make each philosopher wait with both hands empty until he can take both forks. That’s what breaks the cycle. The queue decides who gets to ask first.
