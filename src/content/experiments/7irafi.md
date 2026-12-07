---
title: 7irafi
description: A platform for finding local professionals in Morocco for repairs, cleaning, moving, and other everyday jobs.
date: "2026-12-07"
category: Software Engineering
kind: project
slug: 7irafi
sourceUrl: https://github.com/hamzaboutaleb/7irafi
draft: false
---

## What we built

A client posts a job with a city, trade, and budget. Local professionals apply, the client chooses one, and they agree on the details in chat. Both can leave a review once the job is done.

I worked on job posting and applications, from the Angular screens to the services that save listings, handle applicants, and store photos.

[View the interactive presentation](https://aymanelfadl.github.io/7irafiPresentation/).

<details>
<summary>Product screenshots</summary>

![The 7irafi job form filled in for an apartment power cut in Casablanca, with a budget of 350 MAD.](../../assets/7irafi/product/post-job.webp)

![The applicants screen shows two electricians with their profiles and a button to accept an applicant.](../../assets/7irafi/product/applicants.webp)

</details>

## What we built it with

<div class="stack-icons type-small">

- ![](../../assets/7irafi/stack/angular.svg) Angular
- ![](../../assets/7irafi/stack/typescript.svg) TypeScript
- ![](../../assets/7irafi/stack/java.svg) Java
- ![](../../assets/7irafi/stack/springboot.svg) Spring Boot
- ![](../../assets/7irafi/stack/springsecurity.svg) Spring Security
- ![](../../assets/7irafi/stack/postgresql.svg) PostgreSQL
- ![](../../assets/7irafi/stack/flyway.svg) Flyway
- ![](../../assets/7irafi/stack/minio.svg) MinIO
- ![](../../assets/7irafi/stack/apachekafka.svg) Kafka
- ![](../../assets/7irafi/stack/docker.svg) Docker Compose

</div>

We built the frontend with Angular and TypeScript and the backend with Java and Spring Boot. Spring Cloud Gateway routes API requests to services registered in Eureka. Spring Security validates access tokens at the gateway.

Spring Data JPA reads and writes PostgreSQL records. Each service owns its database, and Flyway applies versioned SQL migrations. MinIO stores job photos. Kafka carries events between services, and STOMP over WebSockets delivers chat messages and notifications to the browser. Docker Compose runs the stack locally.

![Angular and the API gateway above eight Spring Boot services, with Kafka topics shown between the services that publish and consume them.](../../assets/7irafi/diagrams/architecture.webp)

<details>
<summary>More architecture diagrams</summary>

### Routing and service ownership

![Nginx forwards a jobs request to the gateway, which looks up the Jobs service using Eureka and selects an instance.](../../assets/7irafi/diagrams/gateway.webp)

### Accounts and the professional directory

![Auth saves the account and a pending registration event, then the User service creates a profile from the Kafka event.](../../assets/7irafi/diagrams/account.webp)

![Angular refreshes an expired access token through Auth and retries the protected request through the gateway.](../../assets/7irafi/diagrams/auth.webp)

![A professional profile uses a bio, service categories, and cities to become active and appear in filtered directory results.](../../assets/7irafi/diagrams/directory.webp)

### Job posting, photos, and migrations

![The Angular form sends a request through the gateway. Jobs stores an open listing and two pending events before returning its ID.](../../assets/7irafi/diagrams/creation.webp)

![The Jobs service uploads the photo to MinIO, stores its key in PostgreSQL, and gives the browser a signed URL to read it.](../../assets/7irafi/diagrams/photo.webp)

![Flyway applies a new migration before Hibernate checks that the User service schema matches its mappings.](../../assets/7irafi/diagrams/migration.webp)

### Applications, assignment, and Kafka

![Applications checks the worker profile and job state before inserting an application with a unique job and applicant pair.](../../assets/7irafi/diagrams/application-rules.webp)

![Applications checks that the client owns the listing, then asks Jobs to record the chosen worker and mark the job Assigned.](../../assets/7irafi/diagrams/assignment.webp)

![An open job can become assigned or cancelled, and an assigned job can become completed. Deleted listings are closed to applications.](../../assets/7irafi/diagrams/job-rules.webp)

![Once one person is chosen, the application list shows them as Accepted and the other applicant as Not selected.](../../assets/7irafi/diagrams/outcomes.webp)

![A PostgreSQL transaction saves the job change and its outbox record. A publisher retries pending events and marks them sent after Kafka acknowledges them.](../../assets/7irafi/diagrams/lifecycle.webp)

### Chat, notifications, and reviews

![Chat checks that the sender belongs to the conversation, saves the message in PostgreSQL, and sends the stored message to both browsers.](../../assets/7irafi/diagrams/chat.webp)

![A STOMP SEND frame carries its destination and message body to the Spring chat handler.](../../assets/7irafi/diagrams/stomp.webp)

![A Kafka notification request becomes a stored alert, which is pushed to a connected browser or read from the inbox after reconnecting.](../../assets/7irafi/diagrams/notification.webp)

![The Ratings service checks the completed job and its two participants before saving a review and a pending notification.](../../assets/7irafi/diagrams/rating.webp)

### Analytics and CSV exports

![Jobs and Applications publish to Kafka. Analytics updates its PostgreSQL read model and signals the open dashboard to reload its data.](../../assets/7irafi/diagrams/analytics.webp)

![The dashboard applies the selected dates and grouping to activity rows, then uses those rows to create a CSV in the browser.](../../assets/7irafi/diagrams/export.webp)

### Deployment, backups, logs, and alerts

![The production setup prepares TLS and the databases, then starts the frontend and backend containers with Docker Compose.](../../assets/7irafi/diagrams/deployment.webp)

![The backup script writes the database dump to a temporary file before compressing it, and reports an error if the dump fails.](../../assets/7irafi/diagrams/backup.webp)

![The same request ID travels from the gateway through Applications to Jobs and appears in each service's logs.](../../assets/7irafi/diagrams/request-id.webp)

![Logstash reads the Docker logs and sends them to Elasticsearch, where Kibana can find the records by request ID.](../../assets/7irafi/diagrams/elk.webp)

![Logstash buffers events in a persistent queue during an Elasticsearch outage and forwards them after recovery.](../../assets/7irafi/diagrams/log-outage.webp)

![Prometheus scrapes application and host metrics, Grafana displays them, and Alertmanager receives alerts.](../../assets/7irafi/diagrams/monitoring.webp)

![A stopped User service causes failed Prometheus scrapes, which move the alert from pending to firing and send it to Alertmanager.](../../assets/7irafi/diagrams/service-down.webp)

</details>

## What we learned

- **Protect the rules in the database.** A unique constraint prevents duplicate applications. A version check catches competing updates when two requests try to assign the same job.

- **Save the change and its event together.** An outbox lets Kafka publishing retry after a failure. The consumer tracks event IDs and job versions so a retry or an older event can’t undo newer work.

- **Treat uploads as a separate step.** We save the job first, then upload photos against its ID. PostgreSQL keeps the storage key, and the file stays in MinIO. A failed upload can be retried without creating another listing.
