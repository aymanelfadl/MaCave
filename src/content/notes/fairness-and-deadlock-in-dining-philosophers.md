---
title: Can five fair locks still deadlock?
description: How changing the order in which one philosopher picks up two forks prevents a deadlock in Java.
date: "2026-12-16"
category: Java
tags: [concurrency, deadlock, fairness, dining-philosophers]
draft: false
---

In Dining Philosophers, I can make all five locks fair and still have a deadlock. Each lock can even have a single thread waiting for it.

Suppose I number the forks from 1 to 5 and use `new ReentrantLock(true)` for each one. Each philosopher needs two forks to eat and keeps both until the end of the meal.

If everyone picks up the left fork first, one possible execution looks like this.

```text
Philosopher 1 holds fork 1 and waits for fork 2
Philosopher 2 holds fork 2 and waits for fork 3
Philosopher 3 holds fork 3 and waits for fork 4
Philosopher 4 holds fork 4 and waits for fork 5
Philosopher 5 holds fork 5 and waits for fork 1
```

Take fork 1. The only thread waiting for it is philosopher 5. For philosopher 1 to release it, he has to eat first. He needs fork 2, and philosopher 2 needs fork 3. Follow the same reasoning and you end up back at philosopher 5.

A fair `ReentrantLock` favors the thread that has been waiting the longest when the lock becomes available. Here, none of the five threads gets to call `unlock()`. [Java ReentrantLock API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html)

## Changing the order of the forks

I can use the fork numbers to decide which lock to acquire first.

```java
int first = Math.min(left, right);
int second = Math.max(left, right);
```

For the first four philosophers this gives me the same order. For the last one it gives me `1, 5` instead of `5, 1`.

Suppose philosopher 1 gets fork 1. Philosopher 5 now waits for it with both hands empty. That leaves fork 5 available for philosopher 4, who can eat and release forks 4 and 5.

With this order, a thread holding one fork can only wait for a fork with a higher number. Following the numbers can never bring me back to the fork I started with. [Lock ordering](https://www.cs.cornell.edu/courses/JavaAndDS/files/deadlock.pdf)

## Time between meals

If the other four philosophers keep eating while one waits indefinitely, that's **starvation**. In my simulation a philosopher can die even if both forks eventually become available. [Starvation](https://docs.oracle.com/javase/tutorial/essential/concurrency/starvelive.html)

Suppose a philosopher starts eating at `100 ms` and `time_to_die` is `800 ms`. He eats for `200 ms` and sleeps for another `200 ms`. By the time he wakes up at `500 ms`, he has to think, pick up both forks and start eating again before `900 ms`. A fair lock on each fork can’t guarantee that.

When I read the logs, I compare the timestamps of two consecutive `is eating` lines for the same philosopher. The first meal already counts toward the time between the two. For a philosopher who hasn't eaten yet, I count from the start of the simulation.
