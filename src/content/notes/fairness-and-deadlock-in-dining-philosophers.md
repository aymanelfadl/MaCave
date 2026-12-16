---
title: Can five fair locks still deadlock?
description: What Dining Philosophers taught me about lock ordering, starvation, and the time between meals.
date: "2026-12-16"
category: Java
tags: [concurrency, deadlock, fairness, dining-philosophers]
draft: false
---

Suppose I use `new ReentrantLock(true)` for every fork in Dining Philosophers. Can all five philosophers still get stuck?

Yes. **Everyone can be first in line for a fork nobody will put down.**

## Which fork do I take first?

If all five philosophers pick up their left fork before anyone takes a second one, each is waiting for the person on their right. Nobody puts a fork down until they finish eating. Nobody can start.

That's a **deadlock** caused by circular wait.

I can break the cycle by numbering the forks from 1 to 5 and always taking the lower number first. That means the philosopher between forks 5 and 1 reaches for 1 first.

Now anyone holding one fork can only wait for a higher number. The numbers can't keep increasing and come back to where they started. That's why [lock ordering](https://www.cs.cornell.edu/courses/JavaAndDS/files/deadlock.pdf) works.

## Who gets the fork next?

Imagine philosopher 2 keeps getting passed over for the same fork while the others keep eating. If that continues indefinitely, it's [starvation](https://docs.oracle.com/javase/tutorial/essential/concurrency/starvelive.html).

This is where **fairness** matters. Java's default `ReentrantLock` makes no promises about who goes next. With [`new ReentrantLock(true)`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html), `lock()` favors whoever has waited longest for that fork. Plain `tryLock()` can still skip the queue.

## How much time do I actually have?

My simulation measures `time_to_die` from the moment a philosopher **starts** eating. With an 800 ms limit, 200 ms of eating and 200 ms of sleeping use up half of it. I have to think, get both forks and start eating again before the remaining 400 ms run out.

Fairness applies to one fork at a time. It can't guarantee I'll get both before the deadline.

When I check the logs, I want to know how long it's been since each philosopher started a meal. For anyone who hasn't eaten yet, I count from the start of the simulation.
