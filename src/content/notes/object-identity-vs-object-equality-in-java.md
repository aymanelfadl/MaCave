---
title: Object Identity vs. Object Equality in Java
description: What two strings show about references, equals(), and hashCode().
date: "2026-12-09"
category: Java
tags: [equality, collections]
draft: false
---

Two objects can represent the same value without being the same object.

**Object identity (`==`)** checks whether two references point to the same object. **Logical equality (`equals()`)** follows the class’s own definition of equality. [Java reference equality](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21.3)

```java
String a = new String("Java");
String b = new String("Java");

System.out.println(a == b);      // false
System.out.println(a.equals(b)); // true
```

By default, `Object.equals()` checks identity. Classes can override it to define logical equality. For strings, equality means having the same sequence of characters. [Object.equals()](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#equals(java.lang.Object)) · [String.equals()](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#equals(java.lang.Object))

## What hashCode has to do with equality

When you override `equals()`, make sure `hashCode()` agrees with it.

- Equal objects must have the same hash code.
- Unequal objects can share a hash code. [Object.hashCode() contract](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#hashCode())

Breaking this contract can cause a `HashMap` lookup to miss a key or let a `HashSet` hold two objects that `equals()` considers equal.

The same distinction came up when I boxed `127` and `128`. [Why 127 Is Different from 128 in Java](/notes/why-127-is-different-from-128-in-java/)
