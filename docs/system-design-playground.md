# Mimir Nest system design playground

This guide covers all 20 problems: what each asks, its reference workflow, every component in it, and how the playground judges an answer.

## How the playground works

```mermaid
flowchart LR
  a[Open /playground] --> b[Pick a question]
  b --> c[Read requirements]
  c --> d[Drag parts and connect them]
  d --> e{Test my design}
  e -->|rules or traffic fail| d
  e -->|passes| f[Solved]
  f --> g[Break it: inject failures]
  g --> h[Next question]
```

1. **Pick a question** from the list, or choose Free canvas.
2. **Build.** Drag parts from the left and connect them. In the checklist, **+ Add** places a missing part.
3. **Test my design.** Checks the design rules, then simulates 20 seconds at normal traffic and at 5× traffic.
4. **Solved** means every rule passes and fewer than 5% of requests fail at normal traffic. The 5× run is shown but does not block.
5. **Break it** injects failures to find weak points. **See solution** loads the reference workflow.

The simulator uses default part sizes, not each question's stated scale, so its numbers are illustrative. Monthly costs are fixed per component type.

## Component types

| Component | What it does | Cost / month | Simulated as |
|---|---|---|---|
| Desktop / external sender | A desktop app or outside system that sends traffic in. | $0 | client |
| DNS | Turns a name into an address and steers users to a nearby region. | $15 | lb |
| API gateway | Single entry point: authentication, rate limits and routing. | $60 | apigateway |
| Load balancer | Spreads requests across copies of a service and skips unhealthy ones. | $45 | lb |
| Backend service | Runs the business logic. | $180 | service |
| Microservice | A separately deployed service owning one job. | $150 | service |
| Auth / platform service | Identity checks (also used for supporting services such as telemetry). | $90 | service |
| PostgreSQL | Relational database for data that must stay correct and queryable. | $350 | db |
| Object storage | Cheap durable storage for files and large blobs. | $220 | objectstore |
| Kafka stream | Durable ordered log that decouples producers from consumers. | $450 | streambroker |
| Browser | Web client where user requests start. | $0 | client |
| CDN | Caches content close to users so most reads never reach your servers. | $120 | cdn |
| Redis cache | In-memory store for hot data, counters and sessions. | $200 | cache |
| Mobile app | Phone client where user requests start. | $0 | client |
| External API | A third-party service you call but do not run. | $100 | service |
| Search index | Full-text or similarity lookup across many records. | $400 | searchindex |
| NoSQL database | Horizontally scaled store for very large, simple-access data. | $340 | db |
| Message queue | Holds work until a worker is free; absorbs spikes. | $80 | queue |

## Problems

| # | Problem | Company | Difficulty | Budget |
|---|---|---|---|---|
| 1 | [Gmail Spam Filter](#1-gmail-spam-filter) | Google | Easy | $3,000/month |
| 2 | [URL Shortener](#2-url-shortener) | Bitly | Easy | $1,000/month |
| 3 | [Distributed Rate Limiter](#3-distributed-rate-limiter) | Cloudflare | Easy | $1,200/month |
| 4 | [Scalable Notification System](#4-scalable-notification-system) | Uber | Medium | $2,500/month |
| 5 | [Distributed Cache Cluster](#5-distributed-cache-cluster) | Amazon | Medium | $4,000/month |
| 6 | [Cloud File Storage (Dropbox)](#6-cloud-file-storage-dropbox) | Dropbox | Medium | $15,000/month |
| 7 | [YouTube Video Recommendation Engine](#7-youtube-video-recommendation-engine) | YouTube | Hard | $50,000/month |
| 8 | [Netflix Home Page Recommendation](#8-netflix-home-page-recommendation) | Netflix | Hard | $40,000/month |
| 9 | [Real-Time Ride Matching & ETA Prediction](#9-real-time-ride-matching--eta-prediction) | Uber | Hard | $25,000/month |
| 10 | [Real-Time Payment Fraud Detection (Radar)](#10-real-time-payment-fraud-detection-radar) | Stripe | Hard | $30,000/month |
| 11 | [Typeahead Search Autocomplete](#11-typeahead-search-autocomplete) | Google | Medium | $10,000/month |
| 12 | [Amazon Item-to-Item Collaborative Filter](#12-amazon-item-to-item-collaborative-filter) | Amazon | Medium | $35,000/month |
| 13 | [Instagram News Feed & Photo Publishing](#13-instagram-news-feed--photo-publishing) | Meta | Medium | $45,000/month |
| 14 | [X (Twitter) Real-Time Trending Topics](#14-x-twitter-real-time-trending-topics) | Twitter / X | Medium | $20,000/month |
| 15 | [WhatsApp 1-on-1 & Group Chat](#15-whatsapp-1-on-1--group-chat) | Meta | Hard | $30,000/month |
| 16 | [Distributed Web Crawler](#16-distributed-web-crawler) | Google | Hard | $25,000/month |
| 17 | [Search Engine Inverted Indexer](#17-search-engine-inverted-indexer) | Elastic | Hard | $30,000/month |
| 18 | [Distributed Centralized Logging (ELK/Datadog)](#18-distributed-centralized-logging-elkdatadog) | Datadog | Medium | $8,000/month |
| 19 | [Time-Series Metrics Monitoring (Prometheus)](#19-time-series-metrics-monitoring-prometheus) | Prometheus | Medium | $6,000/month |
| 20 | [Distributed Cron & Job Scheduler](#20-distributed-cron--job-scheduler) | Temporal | Medium | $5,000/month |

---

## 1. Gmail Spam Filter

**Google** · Easy · Product Systems · 25–35 min  
**Open:** `/playground?challenge=gmail-spam-filter`

Design a real-time email ingestion and spam classification pipeline capable of evaluating incoming messages with ML heuristics, rule-based fallbacks, and user feedback telemetry.

**Scale:** 100M+ emails/day · 50ms latency SLA  
**Budget:** $3,000/month (reference solution costs $1,560)

### Requirements

- Classify every incoming email before delivering to inbox in < 100ms
- Support high-throughput stream ingestion for incoming SMTP traffic
- Rule-based fallback engine when ML inference models are degraded
- User feedback telemetry loop (spam/not-spam clicks) to retrain models
- System metrics, quarantine storage, and error alerting

### Constraints

- Total estimated architecture cost must stay under $3,000/month
- Must include Client / Ingestion source, Load Balancer or Gateway, and Compute Service
- Must connect a Message Queue / Stream (Kafka or Queue) for asynchronous feedback processing
- Must include Persistent Storage or Database for quarantine & classification rules
- Compute engine must have both input from gateway and output to storage/queues

### Starting canvas

You start with: Mail Sender, SMTP Gateway.

### Reference workflow

A high-throughput email classification pipeline routing SMTP traffic through ML inference with an instant rule-based fallback, quarantine blob storage, and an asynchronous Kafka telemetry loop for model retraining.

```mermaid
flowchart LR
  n0["Mail Senders / MTAs<br/><small>Desktop / external sender</small>"]
  n1["DNS MX Routing<br/><small>DNS</small>"]
  n2["SMTP Edge Gateway<br/><small>API gateway</small>"]
  n3["Ingestion Load Balancer<br/><small>Load balancer</small>"]
  n4["ML Spam Classifier<br/><small>Backend service</small>"]
  n5["Rule Fallback Engine<br/><small>Microservice</small>"]
  n6["Telemetry & Alerting<br/><small>Auth / platform service</small>"]
  n7["Rules & Policy DB<br/><small>PostgreSQL</small>"]
  n8["Quarantine Blob Storage<br/><small>Object storage</small>"]
  n9["User Feedback Stream<br/><small>Kafka stream</small>"]
  n0 -->|"Lookup"| n1
  n1 -->|"SMTP / TLS"| n2
  n2 -->|"Validated Payloads"| n3
  n3 -->|"Evaluate"| n4
  n4 -->|"Fallback on Degrade"| n5
  n4 -->|"Emit Metrics"| n6
  n4 -->|"Policy & Quarantine State"| n7
  n4 -->|"Quarantined Blobs"| n8
  n5 -->|"Rule Telemetry"| n9
  n9 -->|"Model Retraining Loop"| n7
```

### Connections, step by step

1. **Mail Senders / MTAs → DNS MX Routing**: Lookup
2. **DNS MX Routing → SMTP Edge Gateway**: SMTP / TLS
3. **SMTP Edge Gateway → Ingestion Load Balancer**: Validated Payloads
4. **Ingestion Load Balancer → ML Spam Classifier**: Evaluate
5. **ML Spam Classifier → Rule Fallback Engine**: Fallback on Degrade
6. **ML Spam Classifier → Telemetry & Alerting**: Emit Metrics
7. **ML Spam Classifier → Rules & Policy DB**: Policy & Quarantine State
8. **ML Spam Classifier → Quarantine Blob Storage**: Quarantined Blobs
9. **Rule Fallback Engine → User Feedback Stream**: Rule Telemetry
10. **User Feedback Stream → Rules & Policy DB**: Model Retraining Loop

### Components

| Component | Type | Role | Why it is here |
|---|---|---|---|
| Mail Senders / MTAs | Desktop / external sender | SMTP Traffic Source | External SMTP client senders delivering inbound email messages to the Google MX records. |
| DNS MX Routing | DNS | Edge DNS Resolver | Routes incoming SMTP connection requests to regional edge gateways with geo-DNS load balancing. |
| SMTP Edge Gateway | API gateway | TLS Termination & SPF/DKIM | Terminates inbound TLS sessions, validates SPF/DKIM/DMARC headers, and rate-limits abusive connections. |
| Ingestion Load Balancer | Load balancer | L7 Traffic Distribution | Evenly balances parsed email payloads across redundant ML classification worker clusters. |
| ML Spam Classifier | Backend service | Inference Engine (<50ms) | Scores incoming email features against trained deep learning heuristics in sub-50ms latency. |
| Rule Fallback Engine | Microservice | Deterministic RegEx / Blocklists | Provides continuous fail-open/fail-closed classification when ML inference clusters experience high load or degradation. |
| Telemetry & Alerting | Auth / platform service | Prometheus & SLO Watcher | Continuously tracks classification error rates, p99 latency, and model drift anomalies in real time. |
| Rules & Policy DB | PostgreSQL | Sender Reputation & Rules | Relational store for user blocklists, custom filter policies, sender reputation history, and quarantine metadata. |
| Quarantine Blob Storage | Object storage | Encrypted Sandbox Store | Safely persists quarantined spam payloads and suspicious attachments away from user inboxes. |
| User Feedback Stream | Kafka stream | Kafka Telemetry Queue | Buffers user 'Report Spam' and 'Not Spam' actions for asynchronous model retraining and evaluation. |

### What the checklist requires

- Total cost at most $3,000 a month
- A client sending traffic
- At least 5 components, connected
- These component families: Load balancer, Backend service, Kafka stream, PostgreSQL, Object storage
- A connection from Browser or Mobile app or Desktop / external sender or DNS to Load balancer or API gateway
- A connection from Load balancer or API gateway to Backend service or Microservice or server
- A connection from Backend service or Microservice or server to Kafka stream or rabbitmq or Message queue
- A connection from Backend service or Microservice or server to PostgreSQL or mysql or mongodb or NoSQL database

---

## 2. URL Shortener

**Bitly** · Easy · Fundamentals · 20–30 min  
**Open:** `/playground?challenge=url-shortener`

Build a high-performance URL shortening service like TinyURL or Bitly that generates 7-character aliases, handles 100:1 read-to-write ratios, and caches hot redirect lookups.

**Scale:** 100M URLs/month · 10B redirects/month  
**Budget:** $1,000/month (reference solution costs $895)

### Requirements

- Generate unique, non-predictable 7-character shortened URLs
- Redirect user within 15ms latency p99
- High availability: 99.99% uptime with read-heavy optimization
- Analytics telemetry on click counts and geographic origins

### Constraints

- Monthly infrastructure cost under $1,000/month
- Must include an in-memory cache (Redis / Memcached) for top 20% hot URLs
- Relational or NoSQL database with secondary indexing for fast lookups
- Load balancer routing traffic to redundant backend nodes

### Starting canvas

You start with an empty canvas.

### Reference workflow

A high-read 100:1 URL redirect pipeline caching hot aliases in Redis with sub-15ms p99 response times and backing persistence in PostgreSQL.

```mermaid
flowchart LR
  n0["Web / Mobile Client<br/><small>Browser</small>"]
  n1["Edge CDN / DNS<br/><small>CDN</small>"]
  n2["L7 Load Balancer<br/><small>Load balancer</small>"]
  n3["URL Service Cluster<br/><small>Backend service</small>"]
  n4["Redis Hot Cache<br/><small>Redis cache</small>"]
  n5["PostgreSQL Database<br/><small>PostgreSQL</small>"]
  n0 -->|"HTTPS / GET"| n1
  n1 -->|"Proxied Requests"| n2
  n2 -->|"Route"| n3
  n3 -->|"Cache Lookup"| n4
  n3 -->|"DB Fallback / Insert"| n5
```

### Connections, step by step

1. **Web / Mobile Client → Edge CDN / DNS**: HTTPS / GET
2. **Edge CDN / DNS → L7 Load Balancer**: Proxied Requests
3. **L7 Load Balancer → URL Service Cluster**: Route
4. **URL Service Cluster → Redis Hot Cache**: Cache Lookup
5. **URL Service Cluster → PostgreSQL Database**: DB Fallback / Insert

### Components

| Component | Type | Role | Why it is here |
|---|---|---|---|
| Web / Mobile Client | Browser | Redirect & Create Traffic | End users requesting short link redirects or submitting long URLs for shortening. |
| Edge CDN / DNS | CDN | Static Asset & Geo Edge | Terminates global SSL connections and serves cached static web assets close to users. |
| L7 Load Balancer | Load balancer | Round-robin & Health Check | Distributes read/write traffic evenly across stateless backend URL redirect instances. |
| URL Service Cluster | Backend service | Base62 Hash & Redirect | Generates unique 7-char Base62 keys and handles HTTP 301/302 redirect responses. |
| Redis Hot Cache | Redis cache | Top 20% Hot Short Links | In-memory cache absorbing 80%+ of redirect lookups with sub-5ms latency. |
| PostgreSQL Database | PostgreSQL | Primary URL Store & Index | Persistent relational store with unique B-tree index on short_key. |

### What the checklist requires

- Total cost at most $1,000 a month
- A client sending traffic
- At least 4 components, connected
- These component families: Load balancer, Backend service, Redis cache, PostgreSQL
- A connection from Load balancer or API gateway to Backend service or Microservice
- A connection from Backend service or Microservice to Redis cache or memcached
- A connection from Backend service or Microservice to PostgreSQL or NoSQL database or mysql

---

## 3. Distributed Rate Limiter

**Cloudflare** · Easy · Infrastructure · 20–30 min  
**Open:** `/playground?challenge=rate-limiter`

Design an edge-tier rate limiting system to protect APIs against abuse, credential stuffing, and DDoS using sliding-window counter algorithms and fast distributed caches.

**Scale:** 50,000 requests/sec · < 2ms latency penalty  
**Budget:** $1,200/month (reference solution costs $790)

### Requirements

- Support customizable limits per IP, User ID, and API Key
- Sub-2ms check latency with distributed synchronization
- Graceful degradation to allow traffic if rate limiter cluster fails (fail-open)
- Return HTTP 429 Too Many Requests with Retry-After header

### Constraints

- Cost within $1,200/month
- Edge Reverse Proxy or API Gateway connected to distributed cache
- In-memory store (Redis / Memcached) for sliding window timestamps
- Centralized rule storage (Database) for policy configuration

### Starting canvas

You start with an empty canvas.

### Reference workflow

An edge-tier sliding window counter architecture validating rate limits in sub-2ms using in-memory Redis token buckets with fallback to origin policy stores.

```mermaid
flowchart LR
  n0["API Consumer / Client<br/><small>Browser</small>"]
  n1["Edge API Gateway<br/><small>API gateway</small>"]
  n2["Redis Counter Store<br/><small>Redis cache</small>"]
  n3["Downstream API Services<br/><small>Backend service</small>"]
  n4["Policy & Tier DB<br/><small>PostgreSQL</small>"]
  n0 -->|"API Calls"| n1
  n1 -->|"Evaluate Token Bucket"| n2
  n1 -->|"Allowed Traffic (200 OK)"| n3
  n3 -->|"Sync Policies"| n4
```

### Connections, step by step

1. **API Consumer / Client → Edge API Gateway**: API Calls
2. **Edge API Gateway → Redis Counter Store**: Evaluate Token Bucket
3. **Edge API Gateway → Downstream API Services**: Allowed Traffic (200 OK)
4. **Downstream API Services → Policy & Tier DB**: Sync Policies

### Components

| Component | Type | Role | Why it is here |
|---|---|---|---|
| API Consumer / Client | Browser | Public API Requests | External client applications and users submitting high-frequency API traffic. |
| Edge API Gateway | API gateway | Sliding Window Check | Inspects incoming API keys and client IPs, enforcing rate limits before proxying downstream. |
| Redis Counter Store | Redis cache | Sliding Window Buckets | High-throughput in-memory Redis cluster executing atomic Lua scripts for token checks in <2ms. |
| Downstream API Services | Backend service | Protected App Core | Upstream application compute instances receiving only legitimate, un-throttled requests. |
| Policy & Tier DB | PostgreSQL | Tier Quota Definitions | Stores customer subscription tiers, per-route rate limits, and client whitelists. |

### What the checklist requires

- Total cost at most $1,200 a month
- A client sending traffic
- At least 4 components, connected
- These component families: API gateway, Redis cache, Backend service, PostgreSQL

---

## 4. Scalable Notification System

**Uber** · Medium · Product Systems · 30–45 min  
**Open:** `/playground?challenge=notification-system`

Architect a multi-channel notification engine supporting iOS APNS, Android FCM, SMS (Twilio), and transactional emails with priority routing and deduplication.

**Scale:** 10M+ notifications/day · Global delivery  
**Budget:** $2,500/month (reference solution costs $1,140)

### Requirements

- Multi-channel fan-out: Push, SMS, Email, and In-App inbox
- Priority tiers: OTP & emergency alerts bypass promotional queues
- User preference filtering and quiet hour rate limiting
- Idempotent delivery preventing duplicate notifications

### Constraints

- Total cost under $2,500/month
- Dedicated message queue (Kafka / RabbitMQ / Queue) to prevent backpressure
- Worker pool / microservices for provider dispatch
- Third-party external API integration nodes for gateways (APNs/FCM/Twilio)

### Starting canvas

You start with an empty canvas.

### Reference workflow

A decoupled notification engine separating high-priority transactional alerts from bulk broadcasts via partitioned Kafka topics and worker pools with third-party gateway dispatch.

```mermaid
flowchart LR
  n0["Internal Services & Apps<br/><small>Mobile app</small>"]
  n1["Notification Gateway<br/><small>API gateway</small>"]
  n2["Kafka Priority Queues<br/><small>Kafka stream</small>"]
  n3["Dispatch Worker Cluster<br/><small>Backend service</small>"]
  n4["External Providers (APNs/FCM)<br/><small>External API</small>"]
  n5["Notification & Template DB<br/><small>PostgreSQL</small>"]
  n0 -->|"Trigger Event"| n1
  n1 -->|"Enqueue by Priority"| n2
  n2 -->|"Worker Pull"| n3
  n3 -->|"HTTP API Push"| n4
  n3 -->|"Log Delivery State"| n5
```

### Connections, step by step

1. **Internal Services & Apps → Notification Gateway**: Trigger Event
2. **Notification Gateway → Kafka Priority Queues**: Enqueue by Priority
3. **Kafka Priority Queues → Dispatch Worker Cluster**: Worker Pull
4. **Dispatch Worker Cluster → External Providers (APNs/FCM)**: HTTP API Push
5. **Dispatch Worker Cluster → Notification & Template DB**: Log Delivery State

### Components

| Component | Type | Role | Why it is here |
|---|---|---|---|
| Internal Services & Apps | Mobile app | Notification Triggers | Backend microservices emitting OTP, trip update, and marketing notification events. |
| Notification Gateway | API gateway | Auth & Deduplication | Validates payload schema, performs idempotency checks, and enforces user quiet-hour preferences. |
| Kafka Priority Queues | Kafka stream | Priority / High / Low Topics | Buffers notification messages into distinct priority topics so OTPs bypass marketing backpressure. |
| Dispatch Worker Cluster | Backend service | Provider Orchestration | Consumes queued notifications, formats templates, and dispatches to appropriate carrier APIs. |
| External Providers (APNs/FCM) | External API | Push, SMS, Email Gateways | Apple APNs, Google FCM, Twilio SMS, and SendGrid email delivery endpoints. |
| Notification & Template DB | PostgreSQL | Delivery Logs & Preferences | Stores user device tokens, notification settings, localized templates, and delivery status logs. |

### What the checklist requires

- Total cost at most $2,500 a month
- A client sending traffic
- At least 5 components, connected
- These component families: API gateway, Backend service, Kafka stream, External API, PostgreSQL

---

## 5. Distributed Cache Cluster

**Amazon** · Medium · Distributed Systems · 30–45 min  
**Open:** `/playground?challenge=distributed-cache`

Design a distributed in-memory key-value caching system supporting consistent hashing, replication, write-through/write-back policies, and LRU eviction.

**Scale:** 1M operations/sec · 500GB cache cluster  
**Budget:** $4,000/month (reference solution costs $775)

### Requirements

- Sub-millisecond read/write latency at 99.9th percentile
- Consistent hashing with virtual nodes to minimize rebalancing keys
- Master-replica redundancy with automated failover
- Configurable eviction policies: LRU, LFU, and TTL expiration

### Constraints

- Cost limit: $4,000/month
- Multiple cache nodes (Redis / Memcached) partitioned logically
- Load Balancer or Proxy for client key routing
- Persistent backing database for cache misses

### Starting canvas

You start with an empty canvas.

### Reference workflow

A distributed caching cluster using consistent hashing rings across replicated in-memory Redis nodes with automatic failover and backing database hydration.

```mermaid
flowchart LR
  n0["Client Applications<br/><small>Browser</small>"]
  n1["Consistent Hash Router<br/><small>Load balancer</small>"]
  n2["Redis Cluster Shards<br/><small>Redis cache</small>"]
  n3["Cache Miss Hydrator<br/><small>Backend service</small>"]
  n4["Backing PostgreSQL DB<br/><small>PostgreSQL</small>"]
  n0 -->|"GET / SET Key"| n1
  n1 -->|"Direct Shard Query"| n2
  n1 -->|"Cache Miss"| n3
  n3 -->|"Hydrate"| n4
  n3 -->|"Set Key"| n2
```

### Connections, step by step

1. **Client Applications → Consistent Hash Router**: GET / SET Key
2. **Consistent Hash Router → Redis Cluster Shards**: Direct Shard Query
3. **Consistent Hash Router → Cache Miss Hydrator**: Cache Miss
4. **Cache Miss Hydrator → Backing PostgreSQL DB**: Hydrate
5. **Cache Miss Hydrator → Redis Cluster Shards**: Set Key

### Components

| Component | Type | Role | Why it is here |
|---|---|---|---|
| Client Applications | Browser | Read/Write Traffic | Application microservices issuing key-value read and write queries. |
| Consistent Hash Router | Load balancer | Virtual Node Partitioning | Hashes query keys along a ring of virtual nodes and routes traffic to the designated cache shard. |
| Redis Cluster Shards | Redis cache | Master-Replica Nodes | In-memory key-value storage shards with asynchronous replication and LRU memory eviction. |
| Cache Miss Hydrator | Backend service | Write-through / Read-through | Handles cache misses by querying the persistent store and repopulating cache keys. |
| Backing PostgreSQL DB | PostgreSQL | Source of Truth Store | Durable relational database holding the complete persistent dataset. |

### What the checklist requires

- Total cost at most $4,000 a month
- A client sending traffic
- At least 4 components, connected
- These component families: Load balancer, Redis cache, Backend service, PostgreSQL

---

## 6. Cloud File Storage (Dropbox)

**Dropbox** · Medium · Data Systems · 35–50 min  
**Open:** `/playground?challenge=file-storage-system`

Design a cloud sync and file storage architecture featuring block-level chunking, deduplication, delta synchronization, and metadata version control.

**Scale:** 50PB storage · 500M registered users  
**Budget:** $15,000/month (reference solution costs $1,260)

### Requirements

- Chunk large files into 4MB blocks to support resumable uploads
- Content-addressed deduplication (SHA-256 hash per block)
- Instant metadata sync across all connected user devices
- 99.999999999% (11 9's) data durability

### Constraints

- Budget ceiling: $15,000/month
- Object Storage (Blob storage) for file chunks
- Relational or Document DB for metadata, directories, and revision trees
- Message queue for change notification fanout to client sync workers

### Starting canvas

You start with an empty canvas.

### Reference workflow

A block-level cloud file sync architecture chunking files into SHA-256 deduplicated blocks saved in Object Storage while metadata and version DAGs are stored in PostgreSQL with Kafka sync notifications.

```mermaid
flowchart LR
  n0["Sync Client Agent<br/><small>Desktop / external sender</small>"]
  n1["Upload & Sync Gateway<br/><small>API gateway</small>"]
  n2["Block & Metadata Service<br/><small>Backend service</small>"]
  n3["S3 Object Storage<br/><small>Object storage</small>"]
  n4["Metadata & Version DB<br/><small>PostgreSQL</small>"]
  n5["Sync Notification Stream<br/><small>Kafka stream</small>"]
  n0 -->|"Upload Chunks"| n1
  n1 -->|"Chunk Hashes"| n2
  n2 -->|"Write Chunks"| n3
  n2 -->|"Update File Manifest"| n4
  n2 -->|"Publish Change Event"| n5
```

### Connections, step by step

1. **Sync Client Agent → Upload & Sync Gateway**: Upload Chunks
2. **Upload & Sync Gateway → Block & Metadata Service**: Chunk Hashes
3. **Block & Metadata Service → S3 Object Storage**: Write Chunks
4. **Block & Metadata Service → Metadata & Version DB**: Update File Manifest
5. **Block & Metadata Service → Sync Notification Stream**: Publish Change Event

### Components

| Component | Type | Role | Why it is here |
|---|---|---|---|
| Sync Client Agent | Desktop / external sender | Desktop & Mobile Watcher | Local client detecting file system changes and chunking modified files into 4MB blocks. |
| Upload & Sync Gateway | API gateway | Chunk Hash Validator | Validates chunk SHA-256 hashes against existing blocks for instant deduplication. |
| Block & Metadata Service | Backend service | Version DAG & Chunk Index | Coordinates chunk indexing, reconstructs file manifests, and handles delta sync diffs. |
| S3 Object Storage | Object storage | Encrypted 4MB Chunks | Durable multi-region object storage persisting deduplicated file blocks with 11 9's durability. |
| Metadata & Version DB | PostgreSQL | Directory Trees & Revisions | Relational store tracking user namespaces, file version trees, permissions, and chunk maps. |
| Sync Notification Stream | Kafka stream | Kafka Change Feed | Broadcasts real-time file modification events to connected client devices via WebSockets. |

### What the checklist requires

- Total cost at most $15,000 a month
- A client sending traffic
- At least 5 components, connected
- These component families: API gateway, Backend service, Object storage, PostgreSQL, Kafka stream

---

## 7. YouTube Video Recommendation Engine

**YouTube** · Hard · Product Systems · 45–60 min  
**Open:** `/playground?challenge=youtube-recommendation-system`

Design YouTube's two-stage recommendation pipeline: candidate generation (filtering millions to hundreds) followed by ranking & scoring for personalized user home feeds.

**Scale:** 500M Daily Active Users · 1B+ hours watched/day  
**Budget:** $50,000/month (reference solution costs $1,930)

### Requirements

- Candidate Generation: Retrieve ~500 candidates from billions in < 20ms
- Ranking Model: Score candidates using feature store & user telemetry
- Near-instantaneous feedback integration when user watches or skips
- Diverse results preventing narrow filter bubbles

### Constraints

- Budget within $50,000/month
- Edge CDN and API Gateway for video catalog distribution
- Stream ingestion (Kafka) for view history and interaction telemetry
- Fast feature store / cache (Redis) and Search / Embedding index
- Persistent data lake / DB for watch history and content catalog

### Starting canvas

You start with an empty canvas.

### Reference workflow

A two-stage deep learning recommendation pipeline combining sub-20ms vector candidate retrieval with deep ranking scoring, real-time Kafka telemetry, and Redis feature caches.

```mermaid
flowchart LR
  n0["YouTube Viewers<br/><small>Browser</small>"]
  n1["Global Edge CDN<br/><small>CDN</small>"]
  n2["Recommendation Gateway<br/><small>API gateway</small>"]
  n3["Candidate Generation<br/><small>Backend service</small>"]
  n4["Deep Ranking Model<br/><small>Backend service</small>"]
  n5["Vector Search Index<br/><small>Search index</small>"]
  n6["Redis Feature Store<br/><small>Redis cache</small>"]
  n7["Watch & Click Stream<br/><small>Kafka stream</small>"]
  n8["Catalog & Watch History<br/><small>NoSQL database</small>"]
  n0 -->|"Request Feed"| n1
  n1 -->|"Proxied Feed API"| n2
  n2 -->|"Retrieve 500 Candidates"| n3
  n3 -->|"Vector Search (<20ms)"| n5
  n3 -->|"Send Candidates"| n4
  n4 -->|"Fetch Features"| n6
  n0 -->|"Log Telemetry"| n7
  n4 -->|"Watch History"| n8
```

### Connections, step by step

1. **YouTube Viewers → Global Edge CDN**: Request Feed
2. **Global Edge CDN → Recommendation Gateway**: Proxied Feed API
3. **Recommendation Gateway → Candidate Generation**: Retrieve 500 Candidates
4. **Candidate Generation → Vector Search Index**: Vector Search (<20ms)
5. **Candidate Generation → Deep Ranking Model**: Send Candidates
6. **Deep Ranking Model → Redis Feature Store**: Fetch Features
7. **YouTube Viewers → Watch & Click Stream**: Log Telemetry
8. **Deep Ranking Model → Catalog & Watch History**: Watch History

### Components

| Component | Type | Role | Why it is here |
|---|---|---|---|
| YouTube Viewers | Browser | Mobile, Web & TV Clients | End users consuming personalized recommendation home feeds and watch next carousels. |
| Global Edge CDN | CDN | Video & Thumbnail Edge | Delivers cached thumbnails and video segments close to users with minimum TTFB latency. |
| Recommendation Gateway | API gateway | Context & Rate Limiter | Authenticates requests and injects real-time device, country, and time-of-day contextual features. |
| Candidate Generation | Backend service | Two-Tower ANN Retrieval | Filters catalog of billions of videos down to top 500 candidate IDs in <20ms using vector embeddings. |
| Deep Ranking Model | Backend service | CTR & Watch Time Predictor | Ranks 500 candidates by predicting user click probability and expected watch time using rich features. |
| Vector Search Index | Search index | HNSW / ScaNN Embeddings | In-memory approximate nearest neighbor vector search index for candidate filtering. |
| Redis Feature Store | Redis cache | Real-Time User History | Ultra-fast feature store serving user recent watch sequence and video freshness metadata. |
| Watch & Click Stream | Kafka stream | Kafka Event Telemetry | Buffers user interactions (watch duration, impressions, skips) for real-time model retraining. |
| Catalog & Watch History | NoSQL database | Persistent Store | Durably stores the video catalog and each user's watch history. |

### What the checklist requires

- Total cost at most $50,000 a month
- A client sending traffic
- At least 6 components, connected
- These component families: CDN, API gateway, Backend service, Kafka stream, Redis cache, Search index, NoSQL database

---

## 8. Netflix Home Page Recommendation

**Netflix** · Hard · Product Systems · 40–60 min  
**Open:** `/playground?challenge=netflix-recommendation-system`

Design Netflix's personalized row generation system that curates customized titles, tailored artwork thumbnails, and dynamic row rankings for every member profile.

**Scale:** 250M paid subscribers · 150M row requests/day  
**Budget:** $40,000/month (reference solution costs $1,225)

### Requirements

- Sub-100ms cold-start page assembly across TV, mobile, and web
- Dynamic row hierarchy based on contextual signals (time, device, location)
- Bandit algorithms for personalized artwork selection per movie
- Offline matrix factorization combined with real-time stream scoring

### Constraints

- Cost threshold: $40,000/month
- Global CDN for media assets and artwork
- Microservice orchestration mesh with fallback fallback caching
- High-speed distributed cache for profile state and recommendation pre-computation

### Starting canvas

You start with an empty canvas.

### Reference workflow

A microservice page curation pipeline fetching precomputed row candidates from EVCache, personalizing artwork thumbnails with contextual bandits, and delivering rich metadata from Cassandra.

```mermaid
flowchart LR
  n0["Member Profile / App<br/><small>Browser</small>"]
  n1["Open Connect CDN<br/><small>CDN</small>"]
  n2["Zuul Edge Router<br/><small>Load balancer</small>"]
  n3["Page Assembly Service<br/><small>Microservice</small>"]
  n4["Bandit Artwork Service<br/><small>Microservice</small>"]
  n5["EVCache In-Memory Store<br/><small>Redis cache</small>"]
  n6["Cassandra Metadata DB<br/><small>NoSQL database</small>"]
  n7["S3 Artwork Storage<br/><small>Object storage</small>"]
  n0 -->|"Fetch Assets"| n1
  n0 -->|"GET /home/rows"| n2
  n2 -->|"Assemble Rows"| n3
  n3 -->|"Select Thumbnail"| n4
  n3 -->|"Get Candidates"| n5
  n3 -->|"Hydrate Metadata"| n6
  n4 -->|"Read Image Cuts"| n7
```

### Connections, step by step

1. **Member Profile / App → Open Connect CDN**: Fetch Assets
2. **Member Profile / App → Zuul Edge Router**: GET /home/rows
3. **Zuul Edge Router → Page Assembly Service**: Assemble Rows
4. **Page Assembly Service → Bandit Artwork Service**: Select Thumbnail
5. **Page Assembly Service → EVCache In-Memory Store**: Get Candidates
6. **Page Assembly Service → Cassandra Metadata DB**: Hydrate Metadata
7. **Bandit Artwork Service → S3 Artwork Storage**: Read Image Cuts

### Components

| Component | Type | Role | Why it is here |
|---|---|---|---|
| Member Profile / App | Browser | Smart TV, Web & Mobile | Subscriber device initiating home page loads and thumbnail asset requests. |
| Open Connect CDN | CDN | Edge Artwork & Video Stream | Netflix edge caching appliance delivering personalized video thumbnails and preview streams. |
| Zuul Edge Router | Load balancer | Dynamic Routing & Auth | Terminates mTLS sessions, applies client device routing filters, and prevents traffic surges. |
| Page Assembly Service | Microservice | Row Ranker & Composer | Coordinates parallel microservice queries to assemble Top 10, Continue Watching, and genre rows in <100ms. |
| Bandit Artwork Service | Microservice | Multi-Armed Bandit Engine | Dynamically picks the highest-converting video cover image tailored to the member taste profile. |
| EVCache In-Memory Store | Redis cache | Precomputed Recommendations | Sub-millisecond in-memory cache holding precomputed offline recommendation candidate rows. |
| Cassandra Metadata DB | NoSQL database | Show Details & Cast Info | Distributed NoSQL database storing title details, video tags, maturity ratings, and watch progress. |
| S3 Artwork Storage | Object storage | Multi-Variant Image Assets | Object storage containing dozens of tailored artwork cuts and high-res video posters per title. |

### What the checklist requires

- Total cost at most $40,000 a month
- A client sending traffic
- At least 5 components, connected
- These component families: CDN, Load balancer, Microservice, Redis cache, Object storage, NoSQL database

---

## 9. Real-Time Ride Matching & ETA Prediction

**Uber** · Hard · Distributed Systems · 45–60 min  
**Open:** `/playground?challenge=uber-eta-prediction`

Architect Uber's dispatch and routing system combining geospatial H3 hex indexing, live GPS driver telemetry, graph routing engines, and surge pricing calculators.

**Scale:** 20M trips/day · 5M active drivers sending GPS every 4s  
**Budget:** $25,000/month (reference solution costs $1,405)

### Requirements

- Process 1.25M GPS location pings per second with < 500ms lag
- Geospatial lookup: find nearest 10 available drivers within 3km in < 15ms
- ETA graph pathfinding considering historical and live traffic congestion
- Atomic lock on driver matching to prevent race conditions across riders

### Constraints

- Budget limit: $25,000/month
- Persistent WebSocket / TCP connections for driver location streams
- High-throughput message streaming buffer (Kafka)
- In-memory spatial index (Redis Geospatial / memory store)
- Transactional DB for ride state and payment settlement

### Starting canvas

You start with an empty canvas.

### Reference workflow

A real-time geospatial dispatch architecture streaming driver GPS into Kafka, updating H3 hex indexes in Redis, and executing graph routing ETA computations before atomic ride confirmation.

```mermaid
flowchart LR
  n0["Rider & Driver Apps<br/><small>Mobile app</small>"]
  n1["Edge TCP Load Balancer<br/><small>Load balancer</small>"]
  n2["WebSocket Gateway<br/><small>Backend service</small>"]
  n3["GPS Telemetry Stream<br/><small>Kafka stream</small>"]
  n4["H3 Geospatial Index<br/><small>Redis cache</small>"]
  n5["Dispatch Matching Engine<br/><small>Backend service</small>"]
  n6["Trip & Payment DB<br/><small>PostgreSQL</small>"]
  n0 -->|"GPS Stream (4s)"| n1
  n1 -->|"TCP / Sockets"| n2
  n2 -->|"Ingest GPS"| n3
  n3 -->|"Update H3 Index"| n4
  n2 -->|"Request Ride"| n5
  n5 -->|"Find Nearest Drivers"| n4
  n5 -->|"Lock & Confirm Ride"| n6
```

### Connections, step by step

1. **Rider & Driver Apps → Edge TCP Load Balancer**: GPS Stream (4s)
2. **Edge TCP Load Balancer → WebSocket Gateway**: TCP / Sockets
3. **WebSocket Gateway → GPS Telemetry Stream**: Ingest GPS
4. **GPS Telemetry Stream → H3 Geospatial Index**: Update H3 Index
5. **WebSocket Gateway → Dispatch Matching Engine**: Request Ride
6. **Dispatch Matching Engine → H3 Geospatial Index**: Find Nearest Drivers
7. **Dispatch Matching Engine → Trip & Payment DB**: Lock & Confirm Ride

### Components

| Component | Type | Role | Why it is here |
|---|---|---|---|
| Rider & Driver Apps | Mobile app | Live GPS & Ride Requests | Mobile apps continuously broadcasting GPS location telemetry and requesting trip matches. |
| Edge TCP Load Balancer | Load balancer | Connection Load Balancing | Distributes persistent socket connections across backend gateway instances. |
| WebSocket Gateway | Backend service | Session & Ping Ingestion | Maintains millions of live duplex WebSockets, decrypting driver telemetry. |
| GPS Telemetry Stream | Kafka stream | Kafka High-Throughput Topic | Buffers 1.25M GPS pings per second for spatial indexing and historical traffic analysis. |
| H3 Geospatial Index | Redis cache | Redis Hex Shards (<15ms) | In-memory spatial index partitioning driver locations into Uber H3 hexagonal bins for instant neighbor queries. |
| Dispatch Matching Engine | Backend service | Bipartite Graph Matching | Computes optimal supply-demand matching and acquires distributed locks to assign trips. |
| Trip & Payment DB | PostgreSQL | PostgreSQL Ledger | ACID-compliant transactional store for active trip state, rider receipts, and driver earnings. |

### What the checklist requires

- Total cost at most $25,000 a month
- A client sending traffic
- At least 5 components, connected
- These component families: Load balancer, Backend service, Kafka stream, Redis cache, PostgreSQL

---

## 10. Real-Time Payment Fraud Detection (Radar)

**Stripe** · Hard · Data Systems · 40–60 min  
**Open:** `/playground?challenge=stripe-fraud-detection`

Design an ultra-low latency payment risk engine evaluating global network behavioral signals, velocity counters, and ML risk scoring before transaction authorization.

**Scale:** 10,000 transactions/sec · < 80ms hard evaluation budget  
**Budget:** $30,000/month (reference solution costs $1,590)

### Requirements

- Evaluate transactions against thousands of fraud rules in < 50ms
- Global velocity counters (e.g., cards per IP in 10 mins)
- Asynchronous risk graph construction without blocking payment flow
- Zero-downtime rule updates and dynamic merchant risk thresholds

### Constraints

- Budget: $30,000/month
- API Gateway with strict TLS termination and mutual auth
- Dual path architecture: Synchronous decision path + Asynchronous feature pipeline
- In-memory ultra-fast cache for velocity checks
- Audit-proof immutable logging database

### Starting canvas

You start with an empty canvas.

### Reference workflow

A dual-path payment risk evaluation architecture: sub-50ms synchronous rule execution with Redis velocity counters alongside asynchronous Kafka risk graph aggregation and immutable PostgreSQL audit logs.

```mermaid
flowchart LR
  n0["Merchant Checkout<br/><small>Browser</small>"]
  n1["Stripe API Gateway<br/><small>API gateway</small>"]
  n2["Radar ML Scorer (<50ms)<br/><small>Backend service</small>"]
  n3["Redis Velocity Cache<br/><small>Redis cache</small>"]
  n4["Audit & Training Stream<br/><small>Kafka stream</small>"]
  n5["Rules & Policy DB<br/><small>PostgreSQL</small>"]
  n6["Immutable Audit Ledger<br/><small>PostgreSQL</small>"]
  n0 -->|"POST /charges"| n1
  n1 -->|"Evaluate Risk"| n2
  n2 -->|"Check Velocity"| n3
  n2 -->|"Match Custom Rules"| n5
  n2 -->|"Async Telemetry"| n4
  n4 -->|"Persist Audit Record"| n6
```

### Connections, step by step

1. **Merchant Checkout → Stripe API Gateway**: POST /charges
2. **Stripe API Gateway → Radar ML Scorer (<50ms)**: Evaluate Risk
3. **Radar ML Scorer (<50ms) → Redis Velocity Cache**: Check Velocity
4. **Radar ML Scorer (<50ms) → Rules & Policy DB**: Match Custom Rules
5. **Radar ML Scorer (<50ms) → Audit & Training Stream**: Async Telemetry
6. **Audit & Training Stream → Immutable Audit Ledger**: Persist Audit Record

### Components

| Component | Type | Role | Why it is here |
|---|---|---|---|
| Merchant Checkout | Browser | Charge Authorization API | E-commerce apps submitting customer card charges requiring real-time fraud scoring. |
| Stripe API Gateway | API gateway | TLS Termination & Auth | Validates API keys, terminates TLS with hardware security, and initiates evaluation pipeline. |
| Radar ML Scorer (<50ms) | Backend service | Risk Score Inference | Scores transaction features against machine learning models and merchant custom rules within 50ms. |
| Redis Velocity Cache | Redis cache | Sliding Window Velocity | Tracks card, IP, and fingerprint transaction frequencies across 1m, 10m, and 24h sliding windows. |
| Audit & Training Stream | Kafka stream | Async Feature Pipeline | Feeds transaction telemetry to background graph engines and risk model training pipelines. |
| Rules & Policy DB | PostgreSQL | Merchant Radar Rules | PostgreSQL database holding merchant blocklists, 3D Secure rules, and custom allowlists. |
| Immutable Audit Ledger | PostgreSQL | Compliance & Dispute History | Tamper-evident audit store recording every charge decision for dispute resolution and compliance. |

### What the checklist requires

- Total cost at most $30,000 a month
- A client sending traffic
- At least 5 components, connected
- These component families: API gateway, Backend service, Redis cache, Kafka stream, PostgreSQL

---

## 11. Typeahead Search Autocomplete

**Google** · Medium · Fundamentals · 30–45 min  
**Open:** `/playground?challenge=google-autocomplete`

Design a high-availability typeahead suggestion service returning top 5 search completions within 20ms of every keystroke using distributed trie structures.

**Scale:** 5 Billion queries/day · 20ms keystroke SLA  
**Budget:** $10,000/month (reference solution costs $885)

### Requirements

- Real-time suggestion response in < 20ms
- Prefix matching ranked by global & personal query popularity
- Offline frequency aggregation and daily dictionary rebuilds
- Edge caching of top 100k hot prefixes

### Constraints

- Cost limit: $10,000/month
- CDN edge caching for popular single & double letter prefixes
- Dedicated in-memory Trie index servers
- Batch stream processing to update query frequency tables

### Starting canvas

You start with an empty canvas.

### Reference workflow

A sub-20ms prefix search architecture serving single-character prefixes from CDN edge caches, distributed in-memory Trie index nodes, and NoSQL frequency analytics.

```mermaid
flowchart LR
  n0["Search Clients<br/><small>Browser</small>"]
  n1["Edge CDN Cache<br/><small>CDN</small>"]
  n2["Prefix Load Balancer<br/><small>Load balancer</small>"]
  n3["Trie Index Server<br/><small>Backend service</small>"]
  n4["Trending Query Cache<br/><small>Redis cache</small>"]
  n5["Query Frequency DB<br/><small>NoSQL database</small>"]
  n0 -->|"Keystroke /complete?q="| n1
  n1 -->|"Cache Miss"| n2
  n2 -->|"Route to Trie Partition"| n3
  n3 -->|"Check Trending Boost"| n4
  n3 -->|"Sync Frequencies"| n5
```

### Connections, step by step

1. **Search Clients → Edge CDN Cache**: Keystroke /complete?q=
2. **Edge CDN Cache → Prefix Load Balancer**: Cache Miss
3. **Prefix Load Balancer → Trie Index Server**: Route to Trie Partition
4. **Trie Index Server → Trending Query Cache**: Check Trending Boost
5. **Trie Index Server → Query Frequency DB**: Sync Frequencies

### Components

| Component | Type | Role | Why it is here |
|---|---|---|---|
| Search Clients | Browser | Keystroke Query Traffic | End-user browser or mobile app emitting debounced prefix search queries on every keystroke. |
| Edge CDN Cache | CDN | Top 100k Hot Prefixes | Absorbs 40%+ of global autocomplete keystrokes (e.g. 'y', 'gm', 'am') directly at edge points of presence. |
| Prefix Load Balancer | Load balancer | L7 Shard Router | Routes prefix search queries across distributed in-memory Trie search partition clusters. |
| Trie Index Server | Backend service | In-Memory Prefix Trees | Traverses compressed radix/trie trees holding top 5 suggestions per prefix in sub-10ms. |
| Trending Query Cache | Redis cache | Redis Real-Time Boost | In-memory cache boosting breaking news and fast-rising trending queries in suggestion results. |
| Query Frequency DB | NoSQL database | Historical Aggregations | Persistent NoSQL store recording global query frequency counters for daily Trie regeneration. |

### What the checklist requires

- Total cost at most $10,000 a month
- A client sending traffic
- At least 4 components, connected
- These component families: CDN, Load balancer, Backend service, Redis cache, NoSQL database

---

## 12. Amazon Item-to-Item Collaborative Filter

**Amazon** · Medium · Product Systems · 35–50 min  
**Open:** `/playground?challenge=amazon-product-recommendation`

Design the 'Customers who bought this also bought' recommendation engine scaling to hundreds of millions of catalog products with precomputed item similarities.

**Scale:** 300M active customers · 400M products catalog  
**Budget:** $35,000/month (reference solution costs $1,200)

### Requirements

- Fast item correlation lookups on every product detail page (< 30ms)
- Offline co-occurrence matrix computation across purchase baskets
- Real-time filtering of out-of-stock and user-purchased items
- A/B testing framework support for diverse recommendation algorithms

### Constraints

- Budget: $35,000/month
- High-throughput key-value or document database for product catalog
- Fast cache for top-selling product recommendations
- Stream processing for real-time shopping cart additions

### Starting canvas

You start with an empty canvas.

### Reference workflow

An item-to-item collaborative filtering architecture precomputing co-occurrence matrix product similarities in DynamoDB, serving hot recommendations from Redis, and streaming live shopping cart additions through Kafka.

```mermaid
flowchart LR
  n0["Shopper / App Client<br/><small>Browser</small>"]
  n1["Commerce API Gateway<br/><small>API gateway</small>"]
  n2["Recs Orchestrator<br/><small>Microservice</small>"]
  n3["Top Recs Cache<br/><small>Redis cache</small>"]
  n4["Item Similarity Matrix<br/><small>NoSQL database</small>"]
  n5["Purchase & Cart Stream<br/><small>Kafka stream</small>"]
  n0 -->|"GET /products/{id}/recs"| n1
  n1 -->|"Resolve Similar Items"| n2
  n2 -->|"Cache Lookup (<5ms)"| n3
  n2 -->|"Fetch Item Matrix"| n4
  n1 -->|"Publish Cart Event"| n5
```

### Connections, step by step

1. **Shopper / App Client → Commerce API Gateway**: GET /products/{id}/recs
2. **Commerce API Gateway → Recs Orchestrator**: Resolve Similar Items
3. **Recs Orchestrator → Top Recs Cache**: Cache Lookup (<5ms)
4. **Recs Orchestrator → Item Similarity Matrix**: Fetch Item Matrix
5. **Commerce API Gateway → Purchase & Cart Stream**: Publish Cart Event

### Components

| Component | Type | Role | Why it is here |
|---|---|---|---|
| Shopper / App Client | Browser | Product Detail Page Views | Shopper loading product pages and looking at 'Customers who bought this also bought' carousels. |
| Commerce API Gateway | API gateway | Session & Cart Ingestion | Validates customer session tokens and aggregates product recommendations with live inventory state. |
| Recs Orchestrator | Microservice | Filter & Rank Candidates | Filters out out-of-stock and previously purchased products, ranking top 10 similar items in <30ms. |
| Top Recs Cache | Redis cache | Redis Hot Product Cache | Serves precomputed recommendations for top 20% high-traffic products with sub-5ms latency. |
| Item Similarity Matrix | NoSQL database | DynamoDB Co-occurrence | Fast key-value store holding precomputed offline basket co-occurrence similarity scores. |
| Purchase & Cart Stream | Kafka stream | Real-Time Telemetry Feed | Streams cart additions and order completions to update similarity weights and inventory in real time. |

### What the checklist requires

- Total cost at most $35,000 a month
- A client sending traffic
- At least 5 components, connected
- These component families: API gateway, Microservice, Redis cache, NoSQL database, Kafka stream

---

## 13. Instagram News Feed & Photo Publishing

**Meta** · Medium · Product Systems · 35–50 min  
**Open:** `/playground?challenge=instagram-feed`

Design Instagram's timeline generation system supporting photo/video uploads, fanout-on-write for regular users, and fanout-on-read for celebrity accounts.

**Scale:** 1B+ Monthly Active Users · 500M stories/day  
**Budget:** $45,000/month (reference solution costs $1,130)

### Requirements

- Publish photos & videos with asynchronous transcoding pipelines
- Deliver home timeline to users with < 150ms latency
- Hybrid fanout strategy: push model for normal users, pull model for VIPs (>1M followers)
- Image/video media delivery via global edge CDN

### Constraints

- Monthly cost within $45,000/month
- CDN edge network for image/video streaming
- Object storage for original and resized photo assets
- In-memory feed cache storing precomputed timelines (Redis)
- Relational / Document DB for social graph and post metadata

### Starting canvas

You start with an empty canvas.

### Reference workflow

A hybrid fanout social feed architecture delivering home timelines from Redis in <150ms with S3 media asset storage, global CDN edge delivery, and PostgreSQL social graphs.

```mermaid
flowchart LR
  n0["Instagram App Users<br/><small>Mobile app</small>"]
  n1["Edge Media CDN<br/><small>CDN</small>"]
  n2["Edge API Gateway<br/><small>API gateway</small>"]
  n3["Timeline Fanout Worker<br/><small>Backend service</small>"]
  n4["User Feed Cache (Redis)<br/><small>Redis cache</small>"]
  n5["S3 Media Storage<br/><small>Object storage</small>"]
  n6["Social Graph & Post DB<br/><small>PostgreSQL</small>"]
  n0 -->|"Stream Media"| n1
  n0 -->|"Publish / Read Feed"| n2
  n2 -->|"Fanout Event"| n3
  n3 -->|"Update Feed Cache"| n4
  n2 -->|"Upload Images"| n5
  n3 -->|"Query Follow Graph"| n6
```

### Connections, step by step

1. **Instagram App Users → Edge Media CDN**: Stream Media
2. **Instagram App Users → Edge API Gateway**: Publish / Read Feed
3. **Edge API Gateway → Timeline Fanout Worker**: Fanout Event
4. **Timeline Fanout Worker → User Feed Cache (Redis)**: Update Feed Cache
5. **Edge API Gateway → S3 Media Storage**: Upload Images
6. **Timeline Fanout Worker → Social Graph & Post DB**: Query Follow Graph

### Components

| Component | Type | Role | Why it is here |
|---|---|---|---|
| Instagram App Users | Mobile app | Uploads & Timeline Feed | Mobile users publishing photos and scrolling chronological/ranked home timelines. |
| Edge Media CDN | CDN | Photos, Reels & Stories | Caches image thumbnails and transcoded video segments worldwide close to followers. |
| Edge API Gateway | API gateway | Session & Upload Router | Routes upload streams to media transcoders and feed requests to timeline generators. |
| Timeline Fanout Worker | Backend service | Hybrid Push/Pull Model | Pushes posts into follower feed caches on write (fanout-on-write) while merging celebrity posts on read. |
| User Feed Cache (Redis) | Redis cache | Precomputed Timeline Lists | Stores top 800 post IDs per user timeline in sorted sets for sub-10ms home feed pagination. |
| S3 Media Storage | Object storage | Photos & Resized Variants | Durable object storage preserving original high-res uploads and multiple WebP image resolutions. |
| Social Graph & Post DB | PostgreSQL | Followers & Post Metadata | Relational store tracking user followers, likes, comments, and post location tags. |

### What the checklist requires

- Total cost at most $45,000 a month
- A client sending traffic
- At least 6 components, connected
- These component families: CDN, API gateway, Backend service, Redis cache, Object storage, PostgreSQL

---

## 14. X (Twitter) Real-Time Trending Topics

**Twitter / X** · Medium · Data Systems · 35–50 min  
**Open:** `/playground?challenge=x-trending-topics`

Design a real-time stream processing pipeline to identify velocity spikes in hashtags and topics across regions with decay algorithms to prevent stale trends.

**Scale:** 500M tweets/day · 5-minute sliding trend detection  
**Budget:** $20,000/month (reference solution costs $1,230)

### Requirements

- Detect trending topic spikes within 60 seconds of real-world events
- Filter spam, bot coordinated bursts, and sensitive keywords
- Localize trends by country, city, and user interest graph
- Exponential time-decay algorithm to retire fading topics

### Constraints

- Budget: $20,000/month
- Distributed event streaming (Kafka) for tweet stream ingestion
- Stream processing compute cluster
- Fast in-memory cache for regional top-50 leaderboards
- NoSQL / Relational database for historical trend archival

### Starting canvas

You start with an empty canvas.

### Reference workflow

A real-time trend detection pipeline ingesting 500M tweets/day through Kafka, computing sliding-window frequency velocity in stream workers, and serving regional leaderboards from Redis.

```mermaid
flowchart LR
  n0["X Clients & Mobile<br/><small>Browser</small>"]
  n1["Tweet Ingestion Gateway<br/><small>API gateway</small>"]
  n2["Firehose Event Stream<br/><small>Kafka stream</small>"]
  n3["Sliding Window Velocity<br/><small>Backend service</small>"]
  n4["Regional Trends Cache<br/><small>Redis cache</small>"]
  n5["Trend History DB<br/><small>NoSQL database</small>"]
  n0 -->|"POST /tweets"| n1
  n1 -->|"Publish Token Stream"| n2
  n2 -->|"Stream Window (5m)"| n3
  n3 -->|"Update Top 50 Rankings"| n4
  n3 -->|"Archive Trend Data"| n5
  n0 -->|"Fetch Live Trends"| n4
```

### Connections, step by step

1. **X Clients & Mobile → Tweet Ingestion Gateway**: POST /tweets
2. **Tweet Ingestion Gateway → Firehose Event Stream**: Publish Token Stream
3. **Firehose Event Stream → Sliding Window Velocity**: Stream Window (5m)
4. **Sliding Window Velocity → Regional Trends Cache**: Update Top 50 Rankings
5. **Sliding Window Velocity → Trend History DB**: Archive Trend Data
6. **X Clients & Mobile → Regional Trends Cache**: Fetch Live Trends

### Components

| Component | Type | Role | Why it is here |
|---|---|---|---|
| X Clients & Mobile | Browser | Tweets & Trends Widget | Users publishing posts with hashtags and viewing localized 'What's happening' trend lists. |
| Tweet Ingestion Gateway | API gateway | Tokenization & Bot Filter | Tokenizes tweet text, strips stop words, extracts hashtags, and filters known bot accounts. |
| Firehose Event Stream | Kafka stream | Kafka Region Partitioned | Partitions tokenized topic streams by geographic location and language for parallel stream processing. |
| Sliding Window Velocity | Backend service | Decay & Z-Score Anomaly | Computes 5-minute hashtag velocity against 24-hour historical baseline using exponential time decay. |
| Regional Trends Cache | Redis cache | Top 50 Ranked Leaderboards | In-memory sorted sets serving sub-5ms queries for localized trending topic leaderboards. |
| Trend History DB | NoSQL database | Historical Analytics Store | NoSQL document database storing historical trend lifecycles, peak velocities, and audit logs. |

### What the checklist requires

- Total cost at most $20,000 a month
- A client sending traffic
- At least 5 components, connected
- These component families: API gateway, Backend service, Kafka stream, Redis cache, NoSQL database

---

## 15. WhatsApp 1-on-1 & Group Chat

**Meta** · Hard · Distributed Systems · 45–60 min  
**Open:** `/playground?challenge=whatsapp-messaging`

Design an end-to-end encrypted instant messaging platform supporting persistent connections, ephemeral delivery receipts, and efficient group message fan-out.

**Scale:** 2 Billion users · 100 Billion messages/day  
**Budget:** $30,000/month (reference solution costs $855)

### Requirements

- Sub-second real-time message delivery over flaky mobile connections
- Delivery status receipts: Sent (✓), Delivered (✓✓), Read (blue ✓✓)
- Store-and-forward offline buffer for disconnected devices
- Group chats up to 1,024 members with decentralized fan-out

### Constraints

- Budget ceiling: $30,000/month
- Gateway cluster maintaining millions of concurrent WebSocket/TCP connections
- Fast session routing cache (Redis) mapping user IDs to active gateway servers
- Ephemeral message queue buffer (Kafka / Queue) for offline delivery
- Secure key store and user profile DB

### Starting canvas

You start with an empty canvas.

### Reference workflow

An instant messaging architecture maintaining persistent WebSocket connections, routing active chat sessions via Redis, buffering offline messages in queues, and syncing cryptographic pre-keys via PostgreSQL.

```mermaid
flowchart LR
  n0["WhatsApp Clients<br/><small>Mobile app</small>"]
  n1["L4 TCP Load Balancer<br/><small>Load balancer</small>"]
  n2["Chat Gateway Cluster<br/><small>Backend service</small>"]
  n3["Session Registry (Redis)<br/><small>Redis cache</small>"]
  n4["Offline Message Queue<br/><small>Message queue</small>"]
  n5["Account & Pre-Key DB<br/><small>PostgreSQL</small>"]
  n0 -->|"Persistent TCP"| n1
  n1 -->|"Route Sockets"| n2
  n2 -->|"Lookup Recipient Socket"| n3
  n2 -->|"Buffer if Offline"| n4
  n2 -->|"Verify Pre-Keys"| n5
```

### Connections, step by step

1. **WhatsApp Clients → L4 TCP Load Balancer**: Persistent TCP
2. **L4 TCP Load Balancer → Chat Gateway Cluster**: Route Sockets
3. **Chat Gateway Cluster → Session Registry (Redis)**: Lookup Recipient Socket
4. **Chat Gateway Cluster → Offline Message Queue**: Buffer if Offline
5. **Chat Gateway Cluster → Account & Pre-Key DB**: Verify Pre-Keys

### Components

| Component | Type | Role | Why it is here |
|---|---|---|---|
| WhatsApp Clients | Mobile app | End-to-End Encrypted Apps | Mobile and desktop clients exchanging Signal-protocol encrypted message packets. |
| L4 TCP Load Balancer | Load balancer | TLS & Connection Splitting | Balances millions of persistent duplex TCP sessions across distributed connection gateway nodes. |
| Chat Gateway Cluster | Backend service | Erlang/Elixir Socket Nodes | Lightweight connection handlers maintaining active device sockets and delivering messages. |
| Session Registry (Redis) | Redis cache | User-to-Server Mapping | In-memory mapping storing which gateway server ID currently holds each recipient's socket. |
| Offline Message Queue | Message queue | Store & Forward Buffer | Ephemeral queue holding messages for offline recipients until their device reconnects. |
| Account & Pre-Key DB | PostgreSQL | E2E Identity & Group State | Durable PostgreSQL store for public cryptographic pre-keys, user profiles, and group membership rosters. |

### What the checklist requires

- Total cost at most $30,000 a month
- A client sending traffic
- At least 5 components, connected
- These component families: Load balancer, Backend service, Redis cache, Message queue, PostgreSQL

---

## 16. Distributed Web Crawler

**Google** · Hard · Distributed Systems · 40–60 min  
**Open:** `/playground?challenge=distributed-web-crawler`

Architect a scalable web crawler that downloads, parses, deduplicates, and indexes billions of web pages while strictly respecting robots.txt and politeness policies.

**Scale:** 10 Billion pages/month · 5,000 pages/sec download rate  
**Budget:** $25,000/month (reference solution costs $835)

### Requirements

- Frontier URL manager ensuring host-level politeness delays
- Content deduplication using 64-bit SimHash / MinHash fingerprints
- DNS caching layer to eliminate domain resolution bottlenecks
- Raw HTML blob storage + extracted link graph pipeline

### Constraints

- Budget: $25,000/month
- Distributed priority queue for URL frontier management
- Worker cluster for fetching and parsing HTML
- DNS cache server cluster
- Object storage for raw HTML snapshots
- NoSQL database for crawled metadata and document checksums

### Starting canvas

You start with an empty canvas.

### Reference workflow

A high-scale web crawling pipeline using a polite URL frontier priority queue, dedicated DNS cache clusters, worker fetchers with SimHash deduplication, and S3 raw HTML storage.

```mermaid
flowchart LR
  n0["Seed URL Source<br/><small>Desktop / external sender</small>"]
  n1["URL Frontier Queue<br/><small>Message queue</small>"]
  n2["DNS Cache Cluster<br/><small>DNS</small>"]
  n3["Web Fetcher & Parser<br/><small>Backend service</small>"]
  n4["Raw HTML Blob Store<br/><small>Object storage</small>"]
  n5["Doc & Fingerprint DB<br/><small>NoSQL database</small>"]
  n0 -->|"Seed URLs"| n1
  n1 -->|"Pull Next URL"| n3
  n3 -->|"Resolve Host IP"| n2
  n3 -->|"Save Raw HTML"| n4
  n3 -->|"Save Checksum & Metadata"| n5
  n3 -->|"Enqueue Discovered Links"| n1
```

### Connections, step by step

1. **Seed URL Source → URL Frontier Queue**: Seed URLs
2. **URL Frontier Queue → Web Fetcher & Parser**: Pull Next URL
3. **Web Fetcher & Parser → DNS Cache Cluster**: Resolve Host IP
4. **Web Fetcher & Parser → Raw HTML Blob Store**: Save Raw HTML
5. **Web Fetcher & Parser → Doc & Fingerprint DB**: Save Checksum & Metadata
6. **Web Fetcher & Parser → URL Frontier Queue**: Enqueue Discovered Links

### Components

| Component | Type | Role | Why it is here |
|---|---|---|---|
| Seed URL Source | Desktop / external sender | Crawl Seeds & Schedules | Feeds seed and recrawl URLs into the frontier; this is where traffic enters. |
| URL Frontier Queue | Message queue | Politeness & Priority Queues | Manages host-partitioned queues enforcing 1-second politeness delays between requests to the same domain. |
| DNS Cache Cluster | DNS | Local Unbound DNS Layer | Eliminates internet DNS resolution bottlenecks by caching domain-to-IP lookups locally. |
| Web Fetcher & Parser | Backend service | Async HTML Scraper | Downloads HTML pages, parses DOM trees, extracts outgoing hyperlinks, and computes 64-bit SimHash checksums. |
| Raw HTML Blob Store | Object storage | Compressed Page Storage | Durable S3 object storage persisting compressed Gzip raw HTML page snapshots. |
| Doc & Fingerprint DB | NoSQL database | SimHash & Crawl Metadata | High-throughput database recording visited URL hashes, last-modified dates, and deduplication fingerprints. |

### What the checklist requires

- Total cost at most $25,000 a month
- A client sending traffic
- At least 5 components, connected
- These component families: DNS, Backend service, Message queue, Object storage, NoSQL database

---

## 17. Search Engine Inverted Indexer

**Elastic** · Hard · Data Systems · 40–60 min  
**Open:** `/playground?challenge=search-engine-indexer`

Design an inverted index and full-text search cluster supporting tokenization, TF-IDF / BM25 ranking, and distributed partition query execution.

**Scale:** 1 Billion documents · 50,000 search queries/sec  
**Budget:** $30,000/month (reference solution costs $1,415)

### Requirements

- Fast keyword search query resolution in < 30ms
- Inverted index sharding with replica segment merging
- Document ingestion pipeline with NLP stemming and stop-word filtering
- Distributed scatter-gather query coordinator

### Constraints

- Budget: $30,000/month
- Load balancer routing search queries to query coordinators
- Dedicated Search Engine nodes (Elastic/Search index cluster)
- Document storage database for full document retrieval
- Message queue for continuous document update ingestion

### Starting canvas

You start with an empty canvas.

### Reference workflow

A full-text search architecture streaming document updates through Kafka into inverted index shards with BM25 ranking and distributed scatter-gather query coordinators.

```mermaid
flowchart LR
  n0["Search Clients<br/><small>Browser</small>"]
  n1["Query Load Balancer<br/><small>Load balancer</small>"]
  n2["Scatter-Gather Coordinator<br/><small>Backend service</small>"]
  n3["Inverted Index Shards<br/><small>Search index</small>"]
  n4["Primary Document Store<br/><small>NoSQL database</small>"]
  n5["Doc Ingestion Stream<br/><small>Kafka stream</small>"]
  n0 -->|"Execute Search Query"| n1
  n1 -->|"Route Query"| n2
  n2 -->|"Scatter to Shards"| n3
  n2 -->|"Fetch Top Document Bodies"| n4
  n5 -->|"Ingest & Re-Index"| n3
```

### Connections, step by step

1. **Search Clients → Query Load Balancer**: Execute Search Query
2. **Query Load Balancer → Scatter-Gather Coordinator**: Route Query
3. **Scatter-Gather Coordinator → Inverted Index Shards**: Scatter to Shards
4. **Scatter-Gather Coordinator → Primary Document Store**: Fetch Top Document Bodies
5. **Doc Ingestion Stream → Inverted Index Shards**: Ingest & Re-Index

### Components

| Component | Type | Role | Why it is here |
|---|---|---|---|
| Search Clients | Browser | Full-Text Query Traffic | Applications and users issuing complex multi-term boolean and keyword search queries. |
| Query Load Balancer | Load balancer | L7 Traffic Distribution | Distributes incoming search queries across stateless query coordinator instances. |
| Scatter-Gather Coordinator | Backend service | Query Plan & Aggregation | Fans out queries to index shards in parallel and merges ranked BM25 score result lists in <30ms. |
| Inverted Index Shards | Search index | Lucene / Search Segments | In-memory inverted posting lists mapping token terms to document IDs with TF-IDF weights. |
| Primary Document Store | NoSQL database | Complete JSON Documents | Durable document store returning full document bodies for top matching search hits. |
| Doc Ingestion Stream | Kafka stream | Kafka Indexing Pipeline | Streams newly added or modified documents to background index worker nodes. |

### What the checklist requires

- Total cost at most $30,000 a month
- A client sending traffic
- At least 5 components, connected
- These component families: Load balancer, Backend service, Search index, NoSQL database, Kafka stream

---

## 18. Distributed Centralized Logging (ELK/Datadog)

**Datadog** · Medium · Infrastructure · 30–45 min  
**Open:** `/playground?challenge=distributed-logging-system`

Design a high-volume log aggregation pipeline that collects application stdout/syslogs across thousands of microservices, parses JSON structures, and supports real-time search.

**Scale:** 10 TB logs/day · 100,000 events/sec peak  
**Budget:** $8,000/month (reference solution costs $1,310)

### Requirements

- Reliable backpressure-safe log ingestion agents
- Log indexing with configurable retention tiers (7 days hot, 90 days warm, 1 yr cold)
- Real-time alerting triggers on error spikes
- Full-text log search with filtering by service, trace ID, and log level

### Constraints

- Cost under $8,000/month
- Message queue buffer (Kafka) to decouple producers from indexing speed
- Log processing / enrichment worker nodes
- Search Engine cluster for fast querying
- Object storage for cold log archival

### Starting canvas

You start with an empty canvas.

### Reference workflow

A high-volume telemetry logging architecture streaming log records through Kafka, enriching structured JSON with worker clusters, and partitioning logs across OpenSearch and cold S3 archives.

```mermaid
flowchart LR
  n0["Log Shipper Agents<br/><small>Desktop / external sender</small>"]
  n1["Ingestion API Gateway<br/><small>API gateway</small>"]
  n2["Log Stream Buffer (Kafka)<br/><small>Kafka stream</small>"]
  n3["Log Enrichment Workers<br/><small>Backend service</small>"]
  n4["OpenSearch Index Cluster<br/><small>Search index</small>"]
  n5["S3 Cold Log Archive<br/><small>Object storage</small>"]
  n0 -->|"Push Batched Logs"| n1
  n1 -->|"Publish Log Events"| n2
  n2 -->|"Consume Stream"| n3
  n3 -->|"Index Hot Logs"| n4
  n3 -->|"Compress & Archive"| n5
```

### Connections, step by step

1. **Log Shipper Agents → Ingestion API Gateway**: Push Batched Logs
2. **Ingestion API Gateway → Log Stream Buffer (Kafka)**: Publish Log Events
3. **Log Stream Buffer (Kafka) → Log Enrichment Workers**: Consume Stream
4. **Log Enrichment Workers → OpenSearch Index Cluster**: Index Hot Logs
5. **Log Enrichment Workers → S3 Cold Log Archive**: Compress & Archive

### Components

| Component | Type | Role | Why it is here |
|---|---|---|---|
| Log Shipper Agents | Desktop / external sender | Fluentbit & Microservices | Agents on application nodes tailing stdout and shipping structured log JSON payloads. |
| Ingestion API Gateway | API gateway | Batching & Backpressure | Authenticates log shippers and enforces ingestion rate limits during traffic surges. |
| Log Stream Buffer (Kafka) | Kafka stream | High-Throughput Topics | Decouples high-volume log producers from downstream indexing pipelines with zero log drop. |
| Log Enrichment Workers | Backend service | Logstash / Rust Indexers | Parses log traces, masks PII / secrets, and routes records to hot/cold storage tiers. |
| OpenSearch Index Cluster | Search index | 7-Day Hot Search Tier | Distributed search cluster indexing log fields for real-time investigation and error alerting. |
| S3 Cold Log Archive | Object storage | Parquet Compressed Cold Store | Long-term durable object storage retaining compressed logs for 1 year compliance. |

### What the checklist requires

- Total cost at most $8,000 a month
- A client sending traffic
- At least 5 components, connected
- These component families: API gateway, Backend service, Kafka stream, Search index, Object storage

---

## 19. Time-Series Metrics Monitoring (Prometheus)

**Prometheus** · Medium · Infrastructure · 30–45 min  
**Open:** `/playground?challenge=metrics-monitoring-system`

Design a time-series telemetry monitoring system supporting pull/push metric collection, downsampling rollups, PromQL-style aggregation, and pager duty alerting.

**Scale:** 50 Million metrics collected/minute · 1-year data retention  
**Budget:** $6,000/month (reference solution costs $855)

### Requirements

- High-density time-series data compression (Gorilla / DoubleDelta encoding)
- Automated downsampling from 10s raw to 5m, 1h, and 1d rollups
- Fast dashboard query rendering for Grafana visualization
- Rule evaluation engine triggering alerts on anomaly thresholds

### Constraints

- Cost limit: $6,000/month
- Time-series database / NoSQL for metric storage
- Query & ingestion service layer
- In-memory cache for recent hot metrics
- Alerting notification service dispatch

### Starting canvas

You start with an empty canvas.

### Reference workflow

A metrics monitoring architecture scraping telemetry from app targets, caching recent samples in Redis, storing compressed time-series in VictoriaMetrics/NoSQL, and firing alerts via Alertmanager.

```mermaid
flowchart LR
  n0["Monitored App Targets<br/><small>Desktop / external sender</small>"]
  n1["Scrape Load Balancer<br/><small>Load balancer</small>"]
  n2["Prometheus Server Core<br/><small>Backend service</small>"]
  n3["Recent Metrics Buffer<br/><small>Redis cache</small>"]
  n4["Alertmanager Dispatch<br/><small>Auth / platform service</small>"]
  n5["Long-Term TSDB Storage<br/><small>NoSQL database</small>"]
  n0 -->|"Scrape /metrics"| n1
  n1 -->|"Ingest Samples"| n2
  n2 -->|"Write Hot Buffer"| n3
  n2 -->|"Trigger Alerts"| n4
  n2 -->|"Persist Long-Term"| n5
```

### Connections, step by step

1. **Monitored App Targets → Scrape Load Balancer**: Scrape /metrics
2. **Scrape Load Balancer → Prometheus Server Core**: Ingest Samples
3. **Prometheus Server Core → Recent Metrics Buffer**: Write Hot Buffer
4. **Prometheus Server Core → Alertmanager Dispatch**: Trigger Alerts
5. **Prometheus Server Core → Long-Term TSDB Storage**: Persist Long-Term

### Components

| Component | Type | Role | Why it is here |
|---|---|---|---|
| Monitored App Targets | Desktop / external sender | HTTP /metrics Endpoints | Microservice endpoints exposing Prometheus OpenMetrics text telemetry. |
| Scrape Load Balancer | Load balancer | Target Discovery & Scrape | Orchestrates periodic 15-second scraping intervals across server instances. |
| Prometheus Server Core | Backend service | Ingestion & Rule Evaluator | Evaluates PromQL alert rules and compresses metric timestamps using Gorilla encoding. |
| Recent Metrics Buffer | Redis cache | Hot 2-Hour Ring Buffer | Ultra-fast in-memory cache rendering live Grafana dashboard metrics without hitting disk. |
| Alertmanager Dispatch | Auth / platform service | Slack, PagerDuty & Webhooks | Deduplicates, groups, and routes active threshold alerts to on-call engineering teams. |
| Long-Term TSDB Storage | NoSQL database | Downsampled 1-Year Store | Compressed long-term time-series storage with automated 5m, 1h, and 1d downsampling rollups. |

### What the checklist requires

- Total cost at most $6,000 a month
- A client sending traffic
- At least 4 components, connected
- These component families: Load balancer, Backend service, NoSQL database, Redis cache, Auth / platform service

---

## 20. Distributed Cron & Job Scheduler

**Temporal** · Medium · Distributed Systems · 30–45 min  
**Open:** `/playground?challenge=job-scheduler`

Design a fault-tolerant distributed job orchestrator capable of triggering millions of delayed, recurring, and dependency-chained background tasks with at-least-once guarantees.

**Scale:** 5 Million jobs executed/day · Millisecond trigger precision  
**Budget:** $5,000/month (reference solution costs $1,050)

### Requirements

- Schedule one-time delayed jobs and recurring cron intervals
- Worker pull model with heartbeat monitoring and automatic retry on failure
- DAG execution for multi-step dependent workflow chains
- Distributed lock to prevent duplicate execution across leader partitions

### Constraints

- Cost ceiling: $5,000/month
- Message queue (Kafka / Queue) for task distribution to worker pools
- Relational / NoSQL database for job definitions, state, and execution history
- In-memory store (Redis) for distributed leader election and timers

### Starting canvas

You start with an empty canvas.

### Reference workflow

A fault-tolerant distributed scheduler using Redis hierarchical timing wheels for millisecond precision, message queues for worker task distribution, and PostgreSQL for DAG execution state.

```mermaid
flowchart LR
  n0["Triggering Services<br/><small>Browser</small>"]
  n1["Schedule API Gateway<br/><small>API gateway</small>"]
  n2["Scheduler Coordinator<br/><small>Backend service</small>"]
  n3["Timer Wheel & Lock (Redis)<br/><small>Redis cache</small>"]
  n4["Task Execution Queue<br/><small>Message queue</small>"]
  n5["Task Worker Cluster<br/><small>Backend service</small>"]
  n6["Job State & History DB<br/><small>PostgreSQL</small>"]
  n0 -->|"POST /jobs/schedule"| n1
  n1 -->|"Register Task"| n2
  n2 -->|"Schedule Timer Slot"| n3
  n2 -->|"Enqueue Triggered Task"| n4
  n4 -->|"Worker Pull Task"| n5
  n5 -->|"Record Result Status"| n6
```

### Connections, step by step

1. **Triggering Services → Schedule API Gateway**: POST /jobs/schedule
2. **Schedule API Gateway → Scheduler Coordinator**: Register Task
3. **Scheduler Coordinator → Timer Wheel & Lock (Redis)**: Schedule Timer Slot
4. **Scheduler Coordinator → Task Execution Queue**: Enqueue Triggered Task
5. **Task Execution Queue → Task Worker Cluster**: Worker Pull Task
6. **Task Worker Cluster → Job State & History DB**: Record Result Status

### Components

| Component | Type | Role | Why it is here |
|---|---|---|---|
| Triggering Services | Browser | Job Submission Clients | Applications and services registering delayed tasks or recurring cron definitions. |
| Schedule API Gateway | API gateway | Job Registration & Auth | Validates job schemas, assigns unique execution IDs, and confirms idempotency keys. |
| Scheduler Coordinator | Backend service | Hashed Time Wheel Engine | Leader cluster polling time wheels and dispatching due tasks to worker queues precisely on time. |
| Timer Wheel & Lock (Redis) | Redis cache | Sorted Sets & Redlock | In-memory sorted sets indexed by target execution timestamps with distributed leader locking. |
| Task Execution Queue | Message queue | Worker Distribution Queue | Buffers triggered tasks for worker consumption, preventing job dropped during peak spikes. |
| Task Worker Cluster | Backend service | Job Execution & Retries | Pulls tasks from queue, executes background logic, sends heartbeats, and handles exponential retries. |
| Job State & History DB | PostgreSQL | DAG Definitions & Logs | Durable PostgreSQL database recording task definitions, execution logs, and output payloads. |

### What the checklist requires

- Total cost at most $5,000 a month
- A client sending traffic
- At least 5 components, connected
- These component families: API gateway, Backend service, Message queue, Redis cache, PostgreSQL
