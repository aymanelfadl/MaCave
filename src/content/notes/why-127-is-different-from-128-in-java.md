---
title: Why 127 Is Different from 128 in Java
description: A small experiment with boxed integers and why two equal values can live in separate objects.
date: "2026-12-09"
category: Java
tags: [autoboxing, jvm]
draft: false
---

While studying the Java Collections Framework, I found that boxing an `int` can give me an object that already exists.

Save this as `Main.java` and run `java Main.java`. The comments show what it prints on OpenJDK with default HotSpot settings.

```java
public class Main {
    public static void main(String[] args) {
        Integer a = 127;
        Integer b = 127;
        Integer c = 128;
        Integer d = 128;

        System.out.println(a == b);      // true
        System.out.println(c == d);      // false
        System.out.println(c.equals(d)); // true
    }
}
```

When both operands are `Integer` references, `==` checks whether they point to the same object. `Integer.equals()` checks the values they hold. The two wrappers for `128` can be separate objects and still hold the same number. [Java reference equality](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21.3) · [Integer.equals()](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#equals(java.lang.Object))

## Where the object comes from

`Integer a = 127` is *autoboxing*. It turns the primitive `int` into an `Integer`. For this assignment, `javac` emits a call to `Integer.valueOf(127)`. [Boxing in javac](https://github.com/openjdk/jdk21u/blob/master/src/jdk.compiler/share/classes/com/sun/tools/javac/comp/Lower.java#L3019-L3027)

In OpenJDK 21, the default cache holds 256 objects, one for each value from `-128` through `127`. Adding `128` shifts that range so the first cached value lines up with the first array slot. [IntegerCache initialization](https://github.com/openjdk/jdk21u/blob/master/src/java.base/share/classes/java/lang/Integer.java#L988)

| Cached value | Add 128 | Array index |
| ---: | ---: | ---: |
| `-128` | `-128 + 128` | `0` |
| `0` | `0 + 128` | `128` |
| `127` | `127 + 128` | `255` |

With the default cache, `128` falls through to `new Integer(i)`. [OpenJDK 21 implementation](https://github.com/openjdk/jdk21u/blob/master/src/java.base/share/classes/java/lang/Integer.java#L1023-L1035) · [Integer.valueOf()](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#valueOf(int))

The `@IntrinsicCandidate` annotation marks `valueOf()` as eligible for a JVM optimization. [Annotation source](https://github.com/openjdk/jdk21u/blob/master/src/java.base/share/classes/jdk/internal/vm/annotation/IntrinsicCandidate.java#L29-L35)

Java guarantees a shared reference when boxing the same integer constant in that range. Outside it, the implementation can decide whether to share the object. [Java Language Specification, boxing conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.7)

## Try it with a larger cache

Run the same file again with HotSpot’s upper cache limit set to 1000. [HotSpot option handling](https://github.com/openjdk/jdk21u/blob/master/src/hotspot/share/runtime/arguments.cpp#L1690-L1699)

```bash
java -XX:AutoBoxCacheMax=1000 Main.java
```

Now the second line also prints `true`. `Integer` objects are immutable, so the JVM can share them safely. A larger cache keeps more objects in memory and can save allocations when those values come up often. I use `equals()` when I want to compare the numbers.
