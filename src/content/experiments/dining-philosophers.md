---
title: Dining Philosophers
description: I wrote Dining Philosophers in C, then tried it again in Java. Two lines in the C output made me draw the table again.
date: "2026-12-17"
category: Concurrency
kind: project
sourceUrl: https://github.com/aymanelfadl/DiningPhilosophers
draft: false
---

## What I built

I first wrote Dining Philosophers in C as a project at 1337. Later, I learned Java and Spring Boot while building [7irafi](/experiments/7irafi/). When I finished 7irafi, I wanted to see how threads worked in Java. I already knew the problem from C, so I thought, why not try Dining Philosophers again?

The philosophers sit around a circular table with one fork between each pair of neighbours. A philosopher needs both forks to eat. When he finishes, he puts them down, sleeps, thinks and tries to eat again.

I gave each philosopher a thread and a time limit. If he goes too long without starting another meal, he dies and the simulation stops. I can also give the program a number of meals to aim for per philosopher.

## What I built it with

<div class="stack-icons type-small">

- ![](../../assets/dining-philosophers/stack/c.svg) C
- ![](../../assets/7irafi/stack/java.svg) Java

</div>

In C I used POSIX threads and a `pthread_mutex_t` for each fork. If I lock a fork, my neighbour has to wait until I unlock it. That's **mutual exclusion**.

Now suppose everyone picks up the fork on his left. Every mutex is doing its job. Each fork has exactly one owner. Who gets to eat first?

Nobody. Everyone is waiting for a fork held by the next person. That's a **deadlock**.

## Who was I sharing a fork with?

In C I grouped the philosophers in pairs. Within a pair, both threads try to lock the same fork first. Whoever gets it can pick up the second one and eat. For an odd number of philosophers, I let the first three take turns and paired up the rest.

Here's part of one run with four philosophers.

```text
0 1 is eating
0 4 is eating
```

Two people eating at the same time sounds fine. But sit them around the table in order. Who's on the other side of philosopher 1?

It's philosopher 4. They should be sharing a fork. I went back to the fork numbers I assigned in C.

```text
                 My C version    Around the table
Philosopher 1       0 and 1         0 and 1
Philosopher 2       1 and 0         1 and 2
Philosopher 3       2 and 3         2 and 3
Philosopher 4       3 and 2         3 and 0
```

I'd given each pair its own two forks. I could run the program until everyone had eaten seven times and still miss that I'd built two separate tables.

## Trying it in Java

In Java I created one array of `Fork` objects. For each philosopher I passed two references from that array.

```java
forks[i]
forks[(i + 1) % forks.length]
```

With four forks, the last philosopher gets forks 3 and 0. That `forks[0]` is the same object I passed to the first philosopher. They now compete for the same `ReentrantLock`.

I also changed how a philosopher asks for his forks. In C he can pick up one and wait for the other. In Java I put his request for **both forks** in a queue.

The method that checks the queue is `synchronized`. If it's my turn but one of my forks is busy, I call `wait()`. That releases the lock on the shared context so someone else can come in and return his forks. When I wake up, I have to check again. Another thread may have got there before me.

## What I learned

In C I passed `pthread_create()` a function and a pointer to the philosopher. When I got to Java, I had a question. If I wrote the whole routine inside `run()`, why did I have to call `start()`?

In my version each philosopher extends [`Thread`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.html) and overrides `run()`. If I call `ph.run()` inside my loop, the main thread sits there eating, thinking and sleeping as the first philosopher. How does it ever get to the second one?

Calling [`ph.start()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.html#start()) lets a new thread run that routine while the main thread goes on to start the next philosopher.

I could also write the routine as a [`Runnable`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Runnable.html). Suppose I move the loop into a method called `live()`.

```java
Runnable routine = philosopher::live;
Thread thread = new Thread(routine);
thread.start();
```

That looks familiar to me coming from C. I can point to the work I want done, `philosopher::live`, and the thread that will do it.

The main thread still has a job. It checks when each philosopher last ate and how many meals he finished. Once the simulation stops, I call [`join()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.html#join()) on each thread. I can set the stop flag while a philosopher is asleep. With `join()` I wait for him to wake up, check the flag and finish his routine.

[Can five fair locks still deadlock?](/notes/fairness-and-deadlock-in-dining-philosophers/)
