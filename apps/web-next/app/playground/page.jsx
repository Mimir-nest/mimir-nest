"use client";

import { useCallback, useEffect, useRef, useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  MarkerType,
  MiniMap,
  Position,
  ReactFlow,
  ReactFlowProvider,
  reconnectEdge,
  useReactFlow,
} from "@xyflow/react";
import {
  ArrowLeftRight,
  Boxes,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cloud,
  Database,
  FileBox,
  GitBranch,
  Globe,
  HardDrive,
  Layers3,
  MessageSquare,
  MoreHorizontal,
  Network,
  Pencil,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  Search,
  Server,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TerminalSquare,
  Trash2,
  Undo2,
  X,
  Zap,
  Activity,
  DollarSign,
  AlertCircle,
  ExternalLink,
  Award,
  ArrowRight,
} from "lucide-react";
import {
  getProblemBySlug,
  calculateArchitectureCost,
  systemDesignProblems,
} from "../system-design/data/problems";

const icons = {
  browser: Globe,
  mobile: Smartphone,
  desktop: TerminalSquare,
  dns: Network,
  cdn: Cloud,
  load_balancer: GitBranch,
  api_gateway: ArrowLeftRight,
  reverse_proxy: ArrowLeftRight,
  server: Server,
  backend: Boxes,
  microservice: Layers3,
  serverless: Zap,
  container: Boxes,
  postgres: Database,
  mysql: Database,
  mongodb: Database,
  sql: Database,
  nosql: Database,
  redis: Zap,
  memcached: Zap,
  kafka: MessageSquare,
  rabbitmq: MessageSquare,
  queue: MessageSquare,
  object_storage: FileBox,
  file_storage: HardDrive,
  auth: ShieldCheck,
  search: Search,
  external_api: Globe,
  custom: Sparkles,
};
const groups = [
  [
    "Client",
    [
      ["browser", "Browser", "Web Client"],
      ["mobile", "Mobile App", "Mobile Client"],
      ["desktop", "Desktop App", "Desktop Client"],
    ],
  ],
  [
    "Network",
    [
      ["dns", "DNS", "Name Resolution"],
      ["cdn", "CDN", "Edge Network"],
      ["load_balancer", "Load Balancer", "Traffic Router"],
      ["api_gateway", "API Gateway", "API Entry Point"],
      ["reverse_proxy", "Reverse Proxy", "Traffic Proxy"],
    ],
  ],
  [
    "Compute",
    [
      ["server", "Server", "Compute Instance"],
      ["backend", "Backend Service", "Application Service"],
      ["microservice", "Microservice", "Service Boundary"],
      ["serverless", "Serverless Function", "Event Function"],
      ["container", "Container", "Containerized App"],
    ],
  ],
  [
    "Database",
    [
      ["postgres", "PostgreSQL", "Relational Database"],
      ["mysql", "MySQL", "Relational Database"],
      ["mongodb", "MongoDB", "Document Database"],
      ["sql", "SQL Database", "Relational Database"],
      ["nosql", "NoSQL Database", "Non-relational Database"],
    ],
  ],
  [
    "Cache",
    [
      ["redis", "Redis", "In-memory Cache"],
      ["memcached", "Memcached", "Distributed Cache"],
    ],
  ],
  [
    "Messaging",
    [
      ["kafka", "Kafka", "Event Streaming"],
      ["rabbitmq", "RabbitMQ", "Message Broker"],
      ["queue", "Message Queue", "Async Queue"],
    ],
  ],
  [
    "Storage",
    [
      ["object_storage", "Object Storage", "Blob Storage"],
      ["file_storage", "File Storage", "File System"],
    ],
  ],
  [
    "Other",
    [
      ["auth", "Authentication Service", "Identity Provider"],
      ["search", "Search Engine", "Full-text Search"],
      ["external_api", "External API", "Third-party Service"],
      ["custom", "Custom Component", "System Component"],
    ],
  ],
];
const registry = Object.fromEntries(
  groups.flatMap(([category, items]) =>
    items.map(([type, label, subtitle]) => [
      type,
      { type, label, subtitle, category },
    ]),
  ),
);
const node = (id, type, position) => ({
  id,
  type: "system",
  position,
  data: { ...registry[type], description: "" },
});
const initialNodes = [
  node("browser", "browser", { x: 40, y: 220 }),
  node("lb", "load_balancer", { x: 360, y: 220 }),
  node("gateway", "api_gateway", { x: 680, y: 220 }),
  node("backend", "backend", { x: 1000, y: 220 }),
  node("postgres", "postgres", { x: 1330, y: 80 }),
  node("redis", "redis", { x: 1330, y: 220 }),
  node("kafka", "kafka", { x: 1330, y: 360 }),
];
const initialEdges = [
  ["browser-lb", "browser", "lb", "HTTPS"],
  ["lb-gateway", "lb", "gateway", ""],
  ["gateway-backend", "gateway", "backend", "REST"],
  ["backend-postgres", "backend", "postgres", "Read / Write"],
  ["backend-redis", "backend", "redis", "TCP"],
  ["backend-kafka", "backend", "kafka", "Events"],
].map(([id, source, target, label]) => ({
  id,
  source,
  target,
  label,
  type: "smoothstep",
  animated: true,
  markerEnd: { type: MarkerType.ArrowClosed, color: "#087BCB" },
}));

function SystemDesignNode({ data, selected }) {
  const Icon = icons[data.type] || Sparkles;
  return (
    <div className={`sd-node ${selected ? "selected" : ""}`}>
      <Handle type="target" position={Position.Left} />
      <div className="sd-icon">
        <Icon size={16} />
      </div>
      <div>
        <strong>{data.label}</strong>
        <small>{data.subtitle}</small>
      </div>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}
const nodeTypes = { system: SystemDesignNode };
const defaultEdgeOptions = {
  type: "smoothstep",
  animated: true,
  reconnectable: true,
  markerEnd: { type: MarkerType.ArrowClosed, color: "#087BCB" },
};
const connectionLineStyle = {
  stroke: "#087BCB",
  strokeWidth: 2,
  filter: "drop-shadow(0 0 5px #ff765799)",
};
const snapGrid = [20, 20];
const proOptions = { hideAttribution: true };
function Sidebar({ onAdd }) {
  const [query, setQuery] = useState("");
  const drag = (event, type) => {
    event.dataTransfer.setData("system-design", type);
    event.dataTransfer.effectAllowed = "move";
  };
  return (
    <aside className="sidebar">
      <div className="side-title">
        <div>
          <em>LIBRARY</em>
          <h2>Components</h2>
        </div>
        <MoreHorizontal size={17} />
      </div>
      <label className="search">
        <Search size={14} />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search components"
        />
        <kbd>/</kbd>
      </label>
      <div className="component-list">
        {groups.map(([category, items]) => {
          const filtered = items.filter(([, label, subtitle]) =>
            `${label} ${subtitle}`.toLowerCase().includes(query.toLowerCase()),
          );
          if (!filtered.length) return null;
          return (
            <section key={category}>
              <div className="category">
                {category}
                <span>{filtered.length}</span>
              </div>
              {filtered.map(([type, label, subtitle]) => {
                const Icon = icons[type];
                return (
                  <button
                    key={type}
                    draggable
                    onDragStart={(event) => drag(event, type)}
                    onClick={() => onAdd(type)}
                  >
                    <i>
                      <Icon size={15} />
                    </i>
                    <span>
                      <b>{label}</b>
                      <small>{subtitle}</small>
                    </span>
                    <Plus className="plus" size={14} />
                  </button>
                );
              })}
            </section>
          );
        })}
      </div>
      <footer>
        <span /> Drag to add to canvas
      </footer>
    </aside>
  );
}
function Properties({ selection, onUpdate, onClose, onDelete, isReadOnly = false }) {
  if (!selection) return null;
  const nodeSelected = selection.kind === "node";
  const item = selection.item;
  const Icon = nodeSelected ? icons[item.data?.type] || Sparkles : null;
  const rationale = item.data?.rationale || "";

  return (
    <aside className="properties">
      <div className="side-title">
        <div>
          <em>{isReadOnly ? "REFERENCE INFO" : "INSPECTOR"}</em>
          <h2>{nodeSelected ? "Node properties" : "Connection properties"}</h2>
        </div>
        <button onClick={onClose}>
          <X size={16} />
        </button>
      </div>
      <div className="property-body">
        {nodeSelected ? (
          <>
            <div className="preview">
              <i>
                <Icon size={17} />
              </i>
              <div>
                <b>{item.data?.label}</b>
                <small>{item.data?.category || item.data?.subtitle}</small>
              </div>
            </div>

            {rationale && (
              <div className="p-3 rounded-xl bg-surface-tint/10 border border-surface-tint/30 text-xs text-on-surface space-y-1.5 my-2">
                <div className="flex items-center gap-1.5 text-surface-tint font-mono font-bold text-[10px] uppercase tracking-wider">
                  <Sparkles size={12} />
                  <span>Why this component exists</span>
                </div>
                <p className="text-[11px] text-on-surface leading-relaxed m-0">
                  {rationale}
                </p>
              </div>
            )}

            {!isReadOnly ? (
              <>
                <Field
                  label="Name"
                  value={item.data?.label}
                  update={(value) => onUpdate({ label: value })}
                />
                <Field
                  label="Subtitle"
                  value={item.data?.subtitle}
                  update={(value) => onUpdate({ subtitle: value })}
                />
                <label>
                  Description
                  <textarea
                    value={item.data?.description || ""}
                    onChange={(event) =>
                      onUpdate({ description: event.target.value })
                    }
                    placeholder="Describe this component..."
                  />
                </label>
              </>
            ) : (
              <div className="space-y-2 pt-2 text-xs font-mono text-on-surface-variant">
                <div className="p-2.5 rounded-lg bg-mn-background border border-outline-variant">
                  <span className="text-outline block text-[10px] uppercase tracking-wider mb-0.5">Role / Subtitle</span>
                  <span className="text-on-surface font-semibold">{item.data?.subtitle || item.data?.type}</span>
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            {!isReadOnly ? (
              <>
                <label>
                  Connection label
                  <select
                    value={item.label || ""}
                    onChange={(event) => onUpdate({ label: event.target.value })}
                  >
                    <option value="">No label</option>
                    {[
                      "HTTP",
                      "HTTPS",
                      "REST",
                      "GraphQL",
                      "gRPC",
                      "WebSocket",
                      "TCP",
                      "Read",
                      "Write",
                      "Events",
                      "Async",
                    ].map((label) => (
                      <option key={label}>{label}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Description
                  <textarea
                    value={item.data?.description || ""}
                    onChange={(event) =>
                      onUpdate({ description: event.target.value })
                    }
                    placeholder="Describe this connection..."
                  />
                </label>
              </>
            ) : (
              <div className="space-y-2 text-xs font-mono">
                <div className="p-2.5 rounded-lg bg-mn-background border border-outline-variant">
                  <span className="text-outline block text-[10px] uppercase tracking-wider mb-0.5">Protocol / Connection</span>
                  <span className="text-on-surface font-semibold">{item.label || "Direct Link"}</span>
                </div>
              </div>
            )}
          </>
        )}

        {!isReadOnly && (
          <button className="delete-property" onClick={onDelete}>
            <Trash2 size={14} />
            Delete {nodeSelected ? "node" : "connection"}
          </button>
        )}
      </div>
    </aside>
  );
}
function Field({ label, value, update }) {
  return (
    <label>
      {label}
      <input
        value={value || ""}
        onChange={(event) => update(event.target.value)}
      />
    </label>
  );
}
// ── Helper: Evaluate Architecture Constraints for Challenge ──
function evaluateChallengeConstraints(challenge, nodes, edges) {
  if (!challenge) return { allPassed: false, results: [], totalCost: 0 };

  const nodeTypes = new Set(nodes.map((n) => n.data?.type).filter(Boolean));
  const totalCost = calculateArchitectureCost(nodes);
  const results = [];

  // 1. Cost constraint
  const maxBudget = challenge.maxBudgetUsd || 5000;
  const costPassed = totalCost <= maxBudget && totalCost > 0;
  results.push({
    id: "cost",
    label: `Cost within budget ($${totalCost.toLocaleString()}/mo ≤ $${maxBudget.toLocaleString()}/mo)`,
    passed: costPassed,
  });

  // 2. Component tier requirements
  const reqTypes = challenge.validationRules?.requiredNodeTypes || [];
  reqTypes.forEach((reqType) => {
    let passed = false;
    let label = reqType;

    if (reqType === "load_balancer" || reqType === "api_gateway" || reqType === "reverse_proxy") {
      passed = nodeTypes.has("load_balancer") || nodeTypes.has("api_gateway") || nodeTypes.has("reverse_proxy");
      label = "Load Balancer / API Gateway";
    } else if (reqType === "backend" || reqType === "microservice" || reqType === "server" || reqType === "serverless" || reqType === "container") {
      passed = nodeTypes.has("backend") || nodeTypes.has("microservice") || nodeTypes.has("server") || nodeTypes.has("serverless") || nodeTypes.has("container");
      label = "Compute / Backend Service";
    } else if (reqType === "postgres" || reqType === "mysql" || reqType === "sql" || reqType === "mongodb" || reqType === "nosql") {
      passed = nodeTypes.has("postgres") || nodeTypes.has("mysql") || nodeTypes.has("sql") || nodeTypes.has("mongodb") || nodeTypes.has("nosql");
      label = "Database (SQL / NoSQL)";
    } else if (reqType === "redis" || reqType === "memcached") {
      passed = nodeTypes.has("redis") || nodeTypes.has("memcached");
      label = "In-Memory Cache (Redis / Memcached)";
    } else if (reqType === "kafka" || reqType === "rabbitmq" || reqType === "queue") {
      passed = nodeTypes.has("kafka") || nodeTypes.has("rabbitmq") || nodeTypes.has("queue");
      label = "Message Stream / Queue (Kafka / RabbitMQ)";
    } else if (reqType === "object_storage" || reqType === "file_storage") {
      passed = nodeTypes.has("object_storage") || nodeTypes.has("file_storage");
      label = "Blob / Object Storage";
    } else if (reqType === "search") {
      passed = nodeTypes.has("search");
      label = "Search Engine Indexer";
    } else if (reqType === "cdn") {
      passed = nodeTypes.has("cdn");
      label = "CDN Edge Network";
    } else if (reqType === "dns") {
      passed = nodeTypes.has("dns");
      label = "DNS Service";
    } else if (reqType === "auth") {
      passed = nodeTypes.has("auth");
      label = "Authentication Service";
    } else if (reqType === "external_api" || reqType === "custom") {
      passed = nodeTypes.has("external_api") || nodeTypes.has("custom");
      label = "External Service Integration";
    } else {
      passed = nodeTypes.has(reqType);
      label = reqType.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    }

    results.push({
      id: `req-${reqType}`,
      label: `Includes ${label}`,
      passed,
    });
  });

  // 3. Minimum component threshold
  const minNodes = challenge.validationRules?.minNodes || 4;
  results.push({
    id: "min-nodes",
    label: `Contains at least ${minNodes} components (${nodes.length} placed)`,
    passed: nodes.length >= minNodes,
  });

  // 4. Edge connectivity
  const hasConnections = edges.length >= Math.max(2, Math.floor(nodes.length / 2));
  results.push({
    id: "connections",
    label: `Tier connectivity established (${edges.length} active connections)`,
    passed: hasConnections,
  });

  const allPassed = results.every((r) => r.passed);
  return { allPassed, results, totalCost };
}

// ── Challenge Overlay Panel ──
function ChallengePanel({ challenge, validation, onValidate, onReset, isCollapsed, setIsCollapsed }) {
  if (!challenge) return null;

  const passedCount = validation.results.filter((r) => r.passed).length;
  const totalCount = validation.results.length;

  if (isCollapsed) {
    return (
      <div className="absolute top-4 left-4 z-20 flex items-center gap-3 p-2.5 px-3.5 rounded-xl bg-mn-background/95 border border-outline-variant backdrop-blur-md shadow-pop text-xs font-mono text-on-surface">
        <div className="w-2 h-2 rounded-full bg-surface-tint animate-pulse" />
        <div className="flex items-center gap-2">
          <strong className="text-on-surface">{challenge.title}</strong>
          <span className="text-outline">·</span>
          <span className="text-good font-semibold">{passedCount}/{totalCount} Passed</span>
        </div>
        <button
          onClick={() => setIsCollapsed(false)}
          className="p-1 text-on-surface-variant hover:text-on-surface transition-colors rounded hover:bg-white/5 border-none bg-transparent cursor-pointer"
          title="Expand Challenge Panel"
        >
          <ChevronDown size={15} />
        </button>
      </div>
    );
  }

  const maxBudget = challenge.maxBudgetUsd || 5000;
  const isOverBudget = validation.totalCost > maxBudget;

  return (
    <div className="absolute top-4 left-4 z-20 w-80 sm:w-96 rounded-2xl bg-mn-background/95 border border-outline-variant backdrop-blur-md shadow-pop overflow-hidden font-sans text-xs text-on-surface max-h-[calc(100vh-140px)] flex flex-col">
      {/* Panel Header */}
      <div className="p-3.5 px-4 bg-surface-container-lowest border-b border-outline-variant flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2 truncate">
          <div className="w-2 h-2 rounded-full bg-surface-tint shrink-0" />
          <span className="font-mono text-[10px] uppercase tracking-widest text-surface-tint font-semibold">
            {challenge.company} Challenge
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
            challenge.difficulty === "Easy"
              ? "bg-emerald-500/10 text-good border border-emerald-500/30"
              : challenge.difficulty === "Hard"
              ? "bg-rose-500/10 text-alert border border-rose-500/30"
              : "bg-amber-500/10 text-warn border border-amber-500/30"
          }`}>
            {challenge.difficulty}
          </span>
          <button
            onClick={() => setIsCollapsed(true)}
            className="p-1 text-on-surface-variant hover:text-on-surface transition-colors rounded hover:bg-white/5 border-none bg-transparent cursor-pointer"
            title="Collapse Challenge Panel"
          >
            <ChevronUp size={15} />
          </button>
        </div>
      </div>

      {/* Challenge Title & Stats */}
      <div className="p-4 space-y-3 overflow-y-auto flex-1">
        <div>
          <h3 className="text-sm font-bold text-on-surface tracking-tight">
            {challenge.title}
          </h3>
          <p className="text-[11px] text-on-surface-variant leading-relaxed mt-1">
            {challenge.description}
          </p>
        </div>

        {/* Live Scale & Budget */}
        <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
          <div className="p-2 rounded-lg bg-mn-background border border-outline-variant">
            <span className="text-outline block mb-0.5">Scale SLA</span>
            <span className="text-on-surface font-semibold truncate block" title={challenge.scale}>
              {challenge.scale.split("·")[0].trim()}
            </span>
          </div>

          <div className={`p-2 rounded-lg bg-mn-background border ${
            isOverBudget ? "border-rose-500/40 text-alert" : "border-outline-variant text-good"
          }`}>
            <span className="text-outline block mb-0.5">Cost vs Budget</span>
            <span className="font-semibold block truncate">
              ${validation.totalCost.toLocaleString()} / {challenge.budget}
            </span>
          </div>
        </div>

        {/* Architecture Constraints List */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-[11px] font-mono font-semibold text-on-surface-variant">
            <span className="uppercase tracking-wider">Architecture Constraints</span>
            <span className={validation.allPassed ? "text-good" : "text-surface-tint"}>
              {passedCount}/{totalCount}
            </span>
          </div>

          <div className="space-y-1.5">
            {validation.results.map((rule) => (
              <div
                key={rule.id}
                className={`p-2 px-2.5 rounded-lg border text-[11px] flex items-start gap-2 transition-all ${
                  rule.passed
                    ? "bg-emerald-500/5 border-emerald-500/25 text-on-surface"
                    : "bg-mn-background border-outline-variant text-on-surface-variant"
                }`}
              >
                {rule.passed ? (
                  <CheckCircle2 size={13} className="text-good shrink-0 mt-0.5" />
                ) : (
                  <div className="w-3.5 h-3.5 rounded-full border border-outline shrink-0 mt-0.5" />
                )}
                <span className="leading-snug flex-1">{rule.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Validate / Reset / View Specs / Workflow Footer */}
      <div className="p-3.5 bg-surface-container-lowest border-t border-outline-variant flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <Link
            href={`/system-design/problems/${challenge.slug}`}
            className="text-[11px] font-mono text-on-surface-variant hover:text-on-surface transition-colors"
          >
            Specs ↗
          </Link>
          <span className="text-outline-variant">|</span>
          <button
            onClick={onReset}
            className="text-[11px] font-mono text-on-surface-variant hover:text-alert transition-colors bg-transparent border-none cursor-pointer p-0"
            title="Reset challenge architecture"
          >
            Reset
          </button>
          {challenge.referenceWorkflow && (
            <>
              <span className="text-outline-variant">|</span>
              <Link
                href={`/playground?challenge=${challenge.slug}&mode=solution`}
                className="text-[11px] font-mono text-surface-tint hover:underline transition-colors flex items-center gap-0.5"
                title="View reference architecture workflow"
              >
                <Sparkles size={11} />
                <span>Workflow ↗</span>
              </Link>
            </>
          )}
        </div>

        <button
          onClick={onValidate}
          className={`px-4 py-2 rounded-xl text-xs font-bold font-mono tracking-wider uppercase transition-all duration-200 cursor-pointer border-none shadow-md ${
            validation.allPassed
              ? "bg-emerald-500 hover:bg-emerald-400 text-fg shadow-emerald-500/20"
              : "bg-surface-tint hover:bg-surface-tint text-primary-foreground"
          }`}
        >
          {validation.allPassed ? "Complete ✓" : "Validate"}
        </button>
      </div>
    </div>
  );
}

// ── Solution Mode Floating Banner ──
function SolutionBanner({ challenge, onTryYourself }) {
  if (!challenge) return null;

  return (
    <div className="absolute top-4 left-4 right-4 z-20 flex flex-col md:flex-row md:items-center justify-between gap-3 p-3.5 sm:px-5 rounded-2xl bg-mn-background/95 border border-surface-tint/40 backdrop-blur-md shadow-pop font-sans text-xs text-on-surface">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-surface-tint/15 border border-surface-tint/30 flex items-center justify-center text-surface-tint shrink-0">
          <Sparkles size={17} />
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-[10px] uppercase tracking-widest text-surface-tint font-bold">
              Reference Workflow
            </span>
            <span className="text-outline">·</span>
            <strong className="text-xs text-on-surface">{challenge.title}</strong>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/5 text-on-surface-variant">
              Read-Only
            </span>
          </div>
          <p className="text-[11px] text-on-surface-variant m-0 mt-0.5 leading-snug">
            {challenge.referenceWorkflow?.explanation || "Explore one valid reference architecture with component rationales. Click any node to inspect why it exists."}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <Link
          href={`/system-design/problems/${challenge.slug}`}
          className="px-3 py-1.5 rounded-xl bg-surface-container-lowest hover:bg-surface-container-high border border-outline-variant text-xs font-mono text-on-surface-variant hover:text-on-surface transition-colors"
        >
          Specs ↗
        </Link>
        <button
          onClick={onTryYourself}
          className="px-4 py-2 rounded-xl bg-surface-tint hover:bg-surface-tint text-primary-foreground text-xs font-bold font-mono tracking-wider uppercase transition-all shadow-md flex items-center gap-1.5 cursor-pointer border-none"
        >
          <span>Try Yourself</span>
          <ArrowRight size={13} />
        </button>
      </div>
    </div>
  );
}

// ── Completion Success Modal ──
function CompletionModal({ challenge, validation, onClose, onReset, onNextChallenge }) {
  if (!challenge) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="max-w-md w-full p-6 sm:p-7 rounded-2xl bg-mn-background border border-outline-variant shadow-pop space-y-6 text-center">
        <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-good flex items-center justify-center mx-auto">
          <Award size={28} />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-mono uppercase tracking-widest text-good font-bold block">
            Challenge Complete
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-on-surface tracking-tight">
            {challenge.title}
          </h2>
          <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
            All required architecture constraints, tier connectivity, and monthly cost thresholds have been successfully satisfied.
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-mn-background border border-outline-variant grid grid-cols-2 gap-2 text-xs font-mono">
          <div>
            <span className="text-outline block text-[10px]">Monthly Architecture Cost</span>
            <span className="text-good font-bold">
              ${validation.totalCost.toLocaleString()}/mo
            </span>
          </div>
          <div>
            <span className="text-outline block text-[10px]">Constraints Passed</span>
            <span className="text-on-surface font-bold">
              {validation.results.length}/{validation.results.length} (100%)
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <button
            onClick={() => {
              onClose();
              if (onReset) onReset();
            }}
            className="w-full py-2.5 px-4 rounded-xl bg-surface-container-lowest hover:bg-surface-container-high border border-outline-variant text-xs font-mono font-medium text-on-surface transition-colors cursor-pointer"
          >
            Try Again
          </button>

          {onNextChallenge ? (
            <button
              onClick={onNextChallenge}
              className="w-full py-2.5 px-4 rounded-xl bg-surface-tint hover:bg-surface-tint text-primary-foreground font-bold text-xs font-mono tracking-wider uppercase transition-all cursor-pointer border-none shadow-lg"
            >
              Next Challenge →
            </button>
          ) : (
            <Link
              href="/system-design/problems"
              className="w-full py-2.5 px-4 rounded-xl bg-surface-tint hover:bg-surface-tint text-primary-foreground font-bold text-xs font-mono tracking-wider uppercase transition-all text-center no-underline"
            >
              All Problems
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

function Toolbar({
  title,
  setTitle,
  undo,
  redo,
  canUndo,
  canRedo,
  onDelete,
  onSave,
  onFit,
  onZoom,
  activeChallenge,
  isSolutionMode = false,
  onTryYourself,
}) {
  const Button = ({ label, children, ...props }) => (
    <button className="tool" title={label} {...props}>
      {children}
    </button>
  );
  return (
    <header>
      <div className="brand">
        <Link href="/" className="brand-link" aria-label="Go to Mimir Nest home">
          <img className="brand-logo" src="/logo/logo.png?v=2" alt="Mimir Nest" />
          <div>
            <b>Mimir <span>Nest</span></b>
            <small>Developer workspace</small>
          </div>
        </Link>
      </div>
      <div className="playground-heading">
        <strong>{isSolutionMode ? "Reference Architecture" : "System Design Playground"}</strong>
        <small>
          {isSolutionMode
            ? `${activeChallenge?.title} · Solution Mode`
            : activeChallenge
            ? `${activeChallenge.title} Challenge`
            : "Architecture canvas"}
        </small>
      </div>
      <div className="diagram-title">
        <Pencil size={13} />
        <input
          value={title}
          onChange={(event) => !isSolutionMode && setTitle(event.target.value)}
          readOnly={isSolutionMode}
        />
        <ChevronDown size={14} />
      </div>
      <div className="actions">
        {activeChallenge && (
          <Link
            href="/system-design/problems"
            className="px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant text-xs font-mono text-on-surface-variant hover:text-on-surface transition-colors no-underline hidden md:inline-flex items-center gap-1 mr-2"
          >
            <span>Challenges</span>
            <ExternalLink size={12} />
          </Link>
        )}
        {isSolutionMode && onTryYourself && (
          <button
            onClick={onTryYourself}
            className="px-3 py-1.5 rounded-lg bg-surface-tint hover:bg-surface-tint text-primary-foreground text-xs font-mono font-bold uppercase transition-colors border-none cursor-pointer hidden sm:inline-flex items-center gap-1 mr-2"
          >
            <span>Try Yourself</span>
            <ArrowRight size={12} />
          </button>
        )}
        {!isSolutionMode && (
          <>
            <Button label="Undo" onClick={undo} disabled={!canUndo}>
              <Undo2 size={16} />
            </Button>
            <Button label="Redo" onClick={redo} disabled={!canRedo}>
              <Redo2 size={16} />
            </Button>
            <i />
          </>
        )}
        <Button label="Zoom in" onClick={() => onZoom(1.2)}>
          <Plus size={16} />
        </Button>
        <Button label="Zoom out" onClick={() => onZoom(0.8)}>
          <span className="minus">-</span>
        </Button>
        <Button label="Fit view" onClick={onFit}>
          <RotateCcw size={15} />
        </Button>
        {!isSolutionMode && (
          <>
            <i />
            <Button label="Delete selected" onClick={onDelete}>
              <Trash2 size={16} />
            </Button>
            <button className="save" onClick={onSave}>
              <Save size={15} /> Save
            </button>
          </>
        )}
      </div>
    </header>
  );
}

function Editor() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const challengeSlug = searchParams.get("challenge");
  const mode = searchParams.get("mode");
  const isSolutionMode = mode === "solution";

  const activeChallenge = useMemo(() => {
    return challengeSlug ? getProblemBySlug(challengeSlug) : null;
  }, [challengeSlug]);

  const [coarse] = useState(() => typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches);
  const [nodes, setNodes] = useState(initialNodes);
  const [loading, setloading] = useState(false);
  const [edges, setEdges] = useState(initialEdges);
  const [title, setTitle] = useState(
    activeChallenge ? `${activeChallenge.title} Architecture` : "Checkout architecture"
  );
  const [selection, setSelection] = useState(null);
  const [past, setPast] = useState([]);
  const [future, setFuture] = useState([]);
  const [saved, setSaved] = useState(false);
  const [contextMenu, setContextMenu] = useState(null);
  const [isChallengePanelCollapsed, setIsChallengePanelCollapsed] = useState(false);
  const [isCompletedModalOpen, setIsCompletedModalOpen] = useState(false);

  const reactFlow = useReactFlow();
  const dragStart = useRef(null);
  const clipboard = useRef(null);

  // Live architecture validation against active challenge
  const validation = useMemo(() => {
    return evaluateChallengeConstraints(activeChallenge, nodes, edges);
  }, [activeChallenge, nodes, edges]);

  const resetChallenge = useCallback(() => {
    if (activeChallenge) {
      if (activeChallenge.starterNodes && activeChallenge.starterNodes.length > 0) {
        const customNodes = activeChallenge.starterNodes.map((sn) =>
          node(sn.id, sn.type, sn.position)
        );
        setNodes(customNodes);
        if (activeChallenge.starterEdges) {
          const customEdges = activeChallenge.starterEdges.map((se) => ({
            id: se.id,
            source: se.source,
            target: se.target,
            label: se.label || "",
            type: "smoothstep",
            animated: true,
            markerEnd: { type: MarkerType.ArrowClosed, color: "#087BCB" },
          }));
          setEdges(customEdges);
        } else {
          setEdges([]);
        }
      } else {
        setNodes([]);
        setEdges([]);
      }
    } else {
      setNodes(initialNodes);
      setEdges(initialEdges);
    }
    setPast([]);
    setFuture([]);
    setSelection(null);
    setIsCompletedModalOpen(false);
  }, [activeChallenge]);

  // Load appropriate nodes depending on mode (Solution Mode vs Build Mode)
  useEffect(() => {
    if (activeChallenge) {
      if (isSolutionMode && activeChallenge.referenceWorkflow) {
        setTitle(`${activeChallenge.title} Reference Architecture`);
        const refNodes = activeChallenge.referenceWorkflow.nodes.map((rn) => {
          const baseNode = node(rn.id, rn.type, rn.position);
          return {
            ...baseNode,
            data: {
              ...baseNode.data,
              label: rn.label || baseNode.data.label,
              subtitle: rn.subtitle || baseNode.data.subtitle,
              category: rn.category || baseNode.data.category,
              rationale: rn.rationale || "",
            },
          };
        });
        const refEdges = activeChallenge.referenceWorkflow.edges.map((re) => ({
          id: re.id,
          source: re.source,
          target: re.target,
          label: re.label || "",
          type: "smoothstep",
          animated: true,
          markerEnd: { type: MarkerType.ArrowClosed, color: "#087BCB" },
          data: {
            label: re.label || "",
            rationale: re.rationale || "",
          },
        }));
        setNodes(refNodes);
        setEdges(refEdges);
        setPast([]);
        setFuture([]);
        setSelection(null);

        // Auto-fit view for pristine initial layout presentation
        setTimeout(() => {
          reactFlow.fitView({ padding: 0.25, duration: 400 });
        }, 150);
      } else {
        setTitle(`${activeChallenge.title} Architecture`);
        resetChallenge();
        setTimeout(() => {
          reactFlow.fitView({ padding: 0.2, duration: 350 });
        }, 150);
      }
    }
  }, [activeChallenge, isSolutionMode, resetChallenge, reactFlow]);

  const handleTryYourself = useCallback(() => {
    if (activeChallenge) {
      router.push(`/playground?challenge=${activeChallenge.slug}`);
    }
  }, [activeChallenge, router]);

  const handleValidate = () => {
    if (validation.allPassed) {
      setIsCompletedModalOpen(true);
    } else {
      setIsChallengePanelCollapsed(false);
    }
  };

  const handleNextChallenge = () => {
    setIsCompletedModalOpen(false);
    if (!activeChallenge) return;
    const currIdx = systemDesignProblems.findIndex((p) => p.slug === activeChallenge.slug);
    const nextIdx = (currIdx + 1) % systemDesignProblems.length;
    const nextProblem = systemDesignProblems[nextIdx];
    router.push(`/playground?challenge=${nextProblem.slug}`);
  };

  const snapshot = useCallback(() => ({ nodes, edges }), [nodes, edges]);
  const history = useCallback(
    (state = snapshot()) => {
      if (isSolutionMode) return;
      setPast((items) => [...items.slice(-29), state]);
      setFuture([]);
    },
    [snapshot, isSolutionMode],
  );
  const onNodesChange = useCallback(
    (changes) => {
      if (isSolutionMode) return;
      if (changes.some((change) => change.type === "remove")) history();
      setNodes((items) => applyNodeChanges(changes, items));
    },
    [history, isSolutionMode],
  );
  const onEdgesChange = useCallback(
    (changes) => {
      if (isSolutionMode) return;
      if (changes.some((change) => change.type === "remove")) history();
      setEdges((items) => applyEdgeChanges(changes, items));
    },
    [history, isSolutionMode],
  );
  const add = useCallback(
    (type, customPosition) => {
      if (isSolutionMode) return;
      history();
      setNodes((items) => {
        let pos = customPosition;
        if (!pos) {
          // Calculate an unoccupied grid position with generous spacing so nodes and connection labels have breathing room
          const count = items.length;
          const col = Math.floor(count / 4);
          const row = count % 4;
          let candidateX = 220 + (col * 340) + (row * 15);
          let candidateY = 120 + (row * 130);

          // If there's an existing node too close, keep shifting until an open spot is found
          let attempts = 0;
          while (
            attempts < 30 &&
            items.some(
              (n) =>
                Math.abs(n.position.x - candidateX) < 220 &&
                Math.abs(n.position.y - candidateY) < 80
            )
          ) {
            candidateX += 60;
            candidateY += 45;
            attempts++;
          }
          pos = { x: candidateX, y: candidateY };
        }

        const newNodeId = `${type}-${Date.now()}`;
        return [...items, node(newNodeId, type, pos)];
      });
    },
    [history, isSolutionMode],
  );
  const remove = useCallback(() => {
    if (isSolutionMode || !selection) return;
    history();
    if (selection.kind === "node") {
      setNodes((items) =>
        items.filter((item) => item.id !== selection.item.id),
      );
      setEdges((items) =>
        items.filter(
          (item) =>
            item.source !== selection.item.id &&
            item.target !== selection.item.id,
        ),
      );
    } else
      setEdges((items) =>
        items.filter((item) => item.id !== selection.item.id),
      );
    setSelection(null);
  }, [selection, history, isSolutionMode]);
  const undo = useCallback(() => {
    if (isSolutionMode || !past.length) return;
    const previous = past[past.length - 1];
    setFuture((items) => [{ nodes, edges }, ...items]);
    setPast((items) => items.slice(0, -1));
    setNodes(previous.nodes);
    setEdges(previous.edges);
    setSelection(null);
  }, [past, nodes, edges, isSolutionMode]);
  const redo = useCallback(() => {
    if (isSolutionMode || !future.length) return;
    const next = future[0];
    setPast((items) => [...items, { nodes, edges }]);
    setFuture((items) => items.slice(1));
    setNodes(next.nodes);
    setEdges(next.edges);
    setSelection(null);
  }, [future, nodes, edges, isSolutionMode]);
  const update = useCallback(
    (changes) => {
      if (isSolutionMode || !selection) return;
      if (selection.kind === "node")
        setNodes((items) =>
          items.map((item) =>
            item.id === selection.item.id
              ? { ...item, data: { ...item.data, ...changes } }
              : item,
          ),
        );
      else
        setEdges((items) =>
          items.map((item) =>
            item.id === selection.item.id
              ? { ...item, ...changes, data: { ...item.data, ...changes } }
              : item,
          ),
        );
      setSelection((current) => ({
        ...current,
        item:
          selection.kind === "node"
            ? {
                ...selection.item,
                data: { ...selection.item.data, ...changes },
              }
            : { ...selection.item, ...changes },
      }));
    },
    [selection, isSolutionMode],
  );
  const onSelectionChange = useCallback(({ nodes: selectedNodes, edges: selectedEdges }) => {
    const selectedNode = selectedNodes[0];
    const selectedEdge = selectedEdges[0];
    const nextSelection = selectedNode
      ? { kind: "node", item: selectedNode }
      : selectedEdge
        ? { kind: "edge", item: selectedEdge }
        : null;

    setSelection((current) => {
      if (
        current?.kind === nextSelection?.kind &&
        current?.item.id === nextSelection?.item.id
      ) {
        return current;
      }
      return nextSelection;
    });
  }, []);
  const duplicate = useCallback(() => {
    if (isSolutionMode || !selection || selection.kind !== "node") return;
    const source = selection.item;
    clipboard.current = source;
    history();
    setNodes((items) => {
      let targetX = source.position.x + 50;
      let targetY = source.position.y + 50;
      let attempts = 0;
      while (
        attempts < 20 &&
        items.some(
          (n) =>
            Math.abs(n.position.x - targetX) < 50 &&
            Math.abs(n.position.y - targetY) < 40
        )
      ) {
        targetX += 35;
        targetY += 35;
        attempts++;
      }
      return [
        ...items,
        {
          ...source,
          id: `${source.data.type}-${Date.now()}`,
          position: { x: targetX, y: targetY },
          data: { ...source.data },
        },
      ];
    });
  }, [selection, history, isSolutionMode]);
  const openContextMenu = useCallback((event, kind, item) => {
    if (isSolutionMode) return;
    event.preventDefault();
    event.stopPropagation();
    setSelection({ kind, item });
    setContextMenu({
      x: event.clientX,
      y: event.clientY,
      kind,
    });
  }, [isSolutionMode]);
  const closeContextMenu = useCallback(() => setContextMenu(null), []);

  useEffect(() => {
    // Only load generic canvasstate if not opening a specific challenge or solution
    if (!challengeSlug && !isSolutionMode && localStorage.getItem("canvasstate")) {
      try {
        const data = localStorage.getItem("canvasstate");
        const parsed = JSON.parse(data);
        if (parsed.nodes) setNodes(parsed.nodes);
        if (parsed.edges) setEdges(parsed.edges);
      } catch (e) {
        console.debug("Failed to restore canvas state:", e);
      }
    }
  }, [challengeSlug, isSolutionMode]);

  useEffect(() => {
    const key = (event) => {
      if (isSolutionMode) return;
      const mod = event.metaKey || event.ctrlKey;
      if (mod && event.key.toLowerCase() === "z") {
        event.preventDefault();
        if (event.shiftKey) {
          redo();
        } else {
          undo();
        }
      } else if (mod && event.key.toLowerCase() === "d") {
        event.preventDefault();
        duplicate();
      } else if (
        mod &&
        event.key.toLowerCase() === "c" &&
        selection?.kind === "node"
      )
        clipboard.current = selection.item;
      else if (mod && event.key.toLowerCase() === "v" && clipboard.current) {
        event.preventDefault();
        const source = clipboard.current;
        history();
        setNodes((items) => {
          let targetX = source.position.x + 50;
          let targetY = source.position.y + 50;
          let attempts = 0;
          while (
            attempts < 20 &&
            items.some(
              (n) =>
                Math.abs(n.position.x - targetX) < 50 &&
                Math.abs(n.position.y - targetY) < 40
            )
          ) {
            targetX += 35;
            targetY += 35;
            attempts++;
          }
          return [
            ...items,
            {
              ...source,
              id: `${source.data.type}-${Date.now()}`,
              position: { x: targetX, y: targetY },
              data: { ...source.data },
            },
          ];
        });
      } else if (
        (event.key === "Delete" || event.key === "Backspace") &&
        selection
      ) {
        event.preventDefault();
        remove();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [undo, redo, duplicate, remove, selection, history, isSolutionMode]);

  return (
    <>
      {loading ? (
        <div className="flex items-center justify-center h-screen bg-mn-background text-on-surface-variant font-mono text-sm">
          Loading canvas...
        </div>
      ) : (
        <div className="editor">
          <Toolbar
            title={title}
            setTitle={setTitle}
            undo={undo}
            redo={redo}
            canUndo={!isSolutionMode && past.length > 0}
            canRedo={!isSolutionMode && future.length > 0}
            onDelete={remove}
            onFit={() => reactFlow.fitView({ padding: 0.2, duration: 350 })}
            onZoom={(factor) => reactFlow.zoomIn({ duration: 180, factor })}
            onSave={() => {
              localStorage.setItem(
                "canvasstate",
                JSON.stringify({ nodes, edges, viewport: reactFlow.getViewport() })
              );
              setSaved(true);
              setTimeout(() => setSaved(false), 1600);
            }}
            activeChallenge={activeChallenge}
            isSolutionMode={isSolutionMode}
            onTryYourself={handleTryYourself}
          />
          <div className="body">
            <Sidebar onAdd={add} />
            <main
              className="canvas relative"
              onClick={closeContextMenu}
              onDrop={(event) => {
                event.preventDefault();
                if (isSolutionMode) return;
                const type = event.dataTransfer.getData("system-design");
                if (type)
                  add(
                    type,
                    reactFlow.screenToFlowPosition({
                      x: event.clientX,
                      y: event.clientY,
                    }),
                  );
              }}
              onDragOver={(event) => {
                event.preventDefault();
              }}
            >
              {/* Solution Mode Header / Banner */}
              {isSolutionMode && activeChallenge && (
                <SolutionBanner
                  challenge={activeChallenge}
                  onTryYourself={handleTryYourself}
                />
              )}

              {/* Build Mode Challenge Floating Overlay */}
              {!isSolutionMode && activeChallenge && (
                <ChallengePanel
                  challenge={activeChallenge}
                  validation={validation}
                  onValidate={handleValidate}
                  onReset={resetChallenge}
                  isCollapsed={isChallengePanelCollapsed}
                  setIsCollapsed={setIsChallengePanelCollapsed}
                />
              )}

              {/* Invalid Challenge Notification Banner */}
              {challengeSlug && !activeChallenge && (
                <div className="absolute top-4 left-4 z-20 flex items-center gap-3 p-3 px-4 rounded-xl bg-panel border border-amber-500/40 text-xs font-mono text-warn backdrop-blur-md shadow-pop">
                  <AlertCircle size={15} className="shrink-0 text-warn" />
                  <span>
                    Challenge &quot;{challengeSlug}&quot; not found. Loaded blank playground.
                  </span>
                  <Link
                    href="/system-design/problems"
                    className="underline text-warn hover:text-white font-semibold ml-1 no-underline hover:underline"
                  >
                    Browse Challenges →
                  </Link>
                </div>
              )}

              <div className="canvas-label">
                <span /> {isSolutionMode ? "REFERENCE ARCHITECTURE" : "LIVE CANVAS"}{" "}
                <small>
                  {isSolutionMode
                    ? "Read-only architecture view · Select any component to inspect rationale"
                    : "Drag components from the library to begin"}
                </small>
              </div>
              <ReactFlow
                nodes={nodes}
                edges={edges}
                nodeTypes={nodeTypes}
                onNodesChange={onNodesChange}
                onEdgesChange={isSolutionMode ? undefined : onEdgesChange}
                nodesDraggable
                nodesConnectable={!isSolutionMode}
                elementsSelectable={true}
                onConnect={(connection) => {
                  if (isSolutionMode) return;
                  history();
                  setEdges((items) =>
                    addEdge(
                      {
                        ...connection,
                        id: `edge-${Date.now()}`,
                        type: "smoothstep",
                        animated: true,
                        markerEnd: {
                          type: MarkerType.ArrowClosed,
                          color: "#087BCB",
                        },
                      },
                      items,
                    ),
                  );
                }}
                onReconnect={(oldEdge, newConnection) => {
                  if (isSolutionMode) return;
                  history();
                  setEdges((items) => reconnectEdge(oldEdge, newConnection, items));
                }}
                onNodeDragStart={() => {
                  if (isSolutionMode) return;
                  dragStart.current = snapshot();
                }}
                onNodeDragStop={() => {
                  if (isSolutionMode) return;
                  if (dragStart.current) {
                    history(dragStart.current);
                    dragStart.current = null;
                  }
                }}
                onSelectionChange={onSelectionChange}
                onNodeContextMenu={(event, item) =>
                  !isSolutionMode && openContextMenu(event, "node", item)
                }
                onEdgeContextMenu={(event, item) =>
                  !isSolutionMode && openContextMenu(event, "edge", item)
                }
                onPaneContextMenu={closeContextMenu}
                connectionLineStyle={connectionLineStyle}
                snapToGrid
                snapGrid={snapGrid}
                fitView
                selectionOnDrag={!isSolutionMode && !coarse}
                panOnDrag={isSolutionMode || coarse ? true : [1, 2]}
                zoomOnPinch
                panOnScroll={false}
                zoomOnScroll
                defaultEdgeOptions={defaultEdgeOptions}
                proOptions={proOptions}
              >
                <Background
                  variant={BackgroundVariant.Dots}
                  gap={20}
                  size={1.2}
                  color="#C9CED6"
                />
                <Controls showInteractive={false} />
                <MiniMap
                  nodeColor={(item) =>
                    item.data?.category === "Database" ? "#5b8def" : "#087BCB"
                  }
                  maskColor="rgba(20,23,28,.08)"
                  pannable
                  zoomable
                />
              </ReactFlow>
              {contextMenu && (
                <div
                  className="context-menu"
                  style={{ left: contextMenu.x, top: contextMenu.y }}
                  onClick={(event) => event.stopPropagation()}
                >
                  <button
                    onClick={() => {
                      remove();
                      closeContextMenu();
                    }}
                  >
                    <Trash2 size={14} />
                    Delete {contextMenu.kind === "node" ? "node" : "connection"}
                  </button>
                </div>
              )}
            </main>
            <Properties
              selection={selection}
              onUpdate={update}
              onClose={() => setSelection(null)}
              onDelete={remove}
              isReadOnly={isSolutionMode}
            />
          </div>
          {saved && (
            <div className="toast">
              <Check size={15} /> Diagram saved to browser
            </div>
          )}

          {/* Completion Modal */}
          {isCompletedModalOpen && (
            <CompletionModal
              challenge={activeChallenge}
              validation={validation}
              onClose={() => setIsCompletedModalOpen(false)}
              onReset={resetChallenge}
              onNextChallenge={handleNextChallenge}
            />
          )}
      <style jsx global>{`
        * {
          box-sizing: border-box;
        }
        .editor {
          --bg: rgb(var(--c-fg));
          --panel: rgb(var(--c-fg));
          --line: rgb(var(--c-fg));
          --text: rgb(var(--c-fg));
          --orange: rgb(var(--c-accent));
          display: flex;
          flex-direction: column;
          height: 100vh;
          min-height: 620px;
          background: var(--bg);
          color: var(--text);
          font-family: Inter, ui-sans-serif, system-ui, sans-serif;
          overflow: hidden;
        }
        header {
          height: 64px;
          display: flex;
          align-items: center;
          gap: 28px;
          padding: 0 20px;
          border-bottom: 1px solid var(--line);
          background: rgb(var(--c-panel3));
          flex: none;
        }
        .brand,
        .diagram-title,
        .actions {
          display: flex;
          align-items: center;
        }
        .brand {
          gap: 10px;
          min-width: 205px;
        }
        .brand-link {
          display: flex;
          align-items: center;
          gap: 10px;
          color: inherit;
          text-decoration: none;
        }
        .brand b,
        .brand small {
          display: block;
        }
        .brand b {
          font-size: 13px;
        }
        .brand b span {
          color: rgb(var(--c-accent-ink)); /* orange text on the light header needs the darker ink */
        }
        .brand small {
          font-size: 11px;
          color: rgb(var(--c-muted));
          margin-top: 3px;
          font-family: "SFMono-Regular", Consolas, monospace;
        }
        .brandmark {
          width: 25px;
          height: 25px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 3px;
        }
        .brandmark span {
          background: var(--orange);
          border-radius: 2px;
        }
        .brandmark span:nth-child(2),
        .brandmark span:nth-child(3) {
          opacity: 0.46;
        }
        .brand-logo {
          width: 30px;
          height: 30px;
          object-fit: contain;
          flex: none;
        }
        .playground-heading {
          display: flex;
          flex-direction: column;
          gap: 3px;
          padding-left: 20px;
          border-left: 1px solid var(--line);
        }
        .playground-heading strong {
          color: var(--text);
          font-size: 13px;
          font-weight: 650;
        }
        .playground-heading small {
          color: rgb(var(--c-muted));
          font: 10px "SFMono-Regular", Consolas, monospace;
        }
        .diagram-title {
          gap: 8px;
          color: rgb(var(--c-muted));
          padding: 8px 10px;
        }
        .diagram-title input {
          width: 190px;
          border: 0;
          outline: 0;
          background: none;
          color: var(--text);
          font: 600 13px Inter, ui-sans-serif, system-ui, sans-serif;
        }
        .actions {
          gap: 5px;
          margin-left: auto;
        }
        .tool,
        .properties button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: none;
          border: 0;
          color: rgb(var(--c-dim));
          width: 31px;
          height: 31px;
          border-radius: 5px;
          cursor: pointer;
        }
        .tool:hover,
        .properties button:hover {
          color: var(--text);
          background: rgb(var(--c-panel3));
        }
        .tool:disabled {
          opacity: 0.3;
        }
        .actions > i {
          height: 20px;
          width: 1px;
          background: var(--line);
          margin: 0 7px;
        }
        .minus {
          font-size: 20px;
        }
        .save {
          display: flex;
          gap: 7px;
          align-items: center;
          margin-left: 9px;
          padding: 9px 14px;
          border: 0;
          border-radius: 5px;
          background: var(--orange);
          color: rgb(var(--c-onaccent));
          font: 700 12px Inter, ui-sans-serif, system-ui, sans-serif;
          cursor: pointer;
        }
        .body {
          display: flex;
          flex: 1;
          min-height: 0;
        }
        /* the library and properties panels are dark (--panel is --c-fg): light text and lighter muted tones inside them */
        .sidebar,
        .properties {
          --text: rgb(var(--c-bg));
          --c-muted: 168 175 185;
          --c-dim: 145 152 162;
          color: var(--text);
        }
        /* the search box is a light field inside the dark library panel: restore the light-surface tones */
        html:not([data-theme="dark"]) .sidebar .search {
          --c-muted: 89 96 106;
          --c-dim: 133 140 150;
        }
        html[data-theme="dark"] .sidebar,
        html[data-theme="dark"] .properties {
          --c-muted: 82 82 82;
          --c-dim: 105 105 105;
        }
        .sidebar,
        .properties {
          width: 260px;
          flex: none;
          background: var(--panel);
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .sidebar {
          border-right: 1px solid var(--line);
        }
        .properties {
          border-left: 1px solid var(--line);
        }
        .side-title {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 18px 16px;
          color: rgb(var(--c-muted));
        }
        .side-title h2 {
          font: 650 15px Inter, ui-sans-serif, system-ui, sans-serif;
          color: var(--text);
          margin: 5px 0 0;
        }
        .side-title em {
          font: 10px "SFMono-Regular", Consolas, monospace;
          letter-spacing: 0.14em;
          font-style: normal;
        }
        .search {
          display: flex;
          align-items: center;
          gap: 8px;
          height: 34px;
          margin: 0 14px 14px;
          padding: 0 9px;
          color: rgb(var(--c-muted));
          background: rgb(var(--c-panel2));
          border: 1px solid var(--line);
          border-radius: 5px;
        }
        .search input {
          width: 100%;
          min-width: 0;
          border: 0;
          outline: 0;
          background: none;
          color: var(--text);
          font: 11px "SFMono-Regular", Consolas, monospace;
        }
        .search kbd {
          font-size: 10px;
          border: 1px solid rgb(var(--c-linestrong));
          padding: 2px 5px;
          border-radius: 3px;
          color: rgb(var(--c-dim));
        }
        .component-list {
          overflow: auto;
          padding: 0 9px 14px;
        }
        .component-list section {
          margin-bottom: 17px;
        }
        .category {
          display: flex;
          justify-content: space-between;
          padding: 0 8px 7px;
          color: rgb(var(--c-muted));
          text-transform: uppercase;
          letter-spacing: 0.12em;
          font-size: 10px;
        }
        .category span {
          color: rgb(var(--c-dim));
        }
        .component-list button {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 7px 8px;
          background: none;
          border: 1px solid transparent;
          border-radius: 5px;
          color: var(--text);
          text-align: left;
          cursor: grab;
        }
        .component-list button:hover {
          background: rgb(var(--c-panel3));
          border-color: rgb(var(--c-linestrong));
        }
        .component-list button i,
        .preview i {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 28px;
          height: 28px;
          flex: none;
          border-radius: 5px;
          background: rgb(var(--c-panel3));
          color: rgb(var(--c-alert));
          font-style: normal;
        }
        .component-list b,
        .component-list small,
        .preview b,
        .preview small {
          display: block;
        }
        .component-list b,
        .preview b {
          font-size: 11px;
          font-weight: 500;
        }
        .component-list small,
        .preview small {
          color: rgb(var(--c-muted));
          font-size: 10px;
          margin-top: 3px;
        }
        .plus {
          margin-left: auto;
          color: rgb(var(--c-dim));
          opacity: 0;
        }
        .component-list button:hover .plus {
          opacity: 1;
        }
        .sidebar footer {
          margin-top: auto;
          border-top: 1px solid var(--line);
          padding: 13px 17px;
          color: rgb(var(--c-dim));
          font-size: 10px;
        }
        .sidebar footer span,
        .canvas-label span {
          display: inline-block;
          width: 6px;
          height: 6px;
          margin-right: 7px;
          border-radius: 50%;
          background: rgb(var(--c-panel3));
        }
        .canvas {
          position: relative;
          flex: 1;
          min-width: 0;
          background:
            rgb(var(--c-panel2));
        }
        .canvas-label {
          position: absolute;
          z-index: 5;
          top: 17px;
          left: 20px;
          color: rgb(var(--c-muted));
          font-size: 10px;
          letter-spacing: 0.08em;
          pointer-events: none;
        }
        .canvas-label small {
          color: rgb(var(--c-dim));
          letter-spacing: 0;
          margin-left: 10px;
        }
        .sd-node {
          position: relative;
          display: flex;
          align-items: center;
          gap: 10px;
          width: 196px;
          min-height: 58px;
          padding: 10px 13px;
          background: rgb(var(--c-panel));
          border: 1px solid rgb(var(--c-linestrong));
          border-radius: 7px;
          box-shadow: 0 7px 18px rgb(var(--c-fg) / 0.1);
          transition: border-color 0.15s, box-shadow 0.15s, transform 0.15s;
        }
        .sd-node:hover {
          border-color: rgb(var(--c-linestrong));
          transform: translateY(-1px);
          box-shadow: 0 8px 22px rgb(var(--c-fg) / 0.14), 0 0 14px rgb(var(--c-alert));
        }
        .sd-node.selected {
          border-color: var(--orange);
          box-shadow: 0 0 0 2px rgb(var(--c-alert)), 0 0 20px rgb(var(--c-alert));
        }
        .sd-node strong,
        .sd-node small {
          display: block;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .sd-node strong {
          font-size: 12px;
        }
        .sd-node small {
          color: rgb(var(--c-muted));
          font-size: 10px;
          margin-top: 4px;
        }
        .sd-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 31px;
          height: 31px;
          flex: none;
          border-radius: 6px;
          color: var(--orange);
          background: rgb(var(--c-panel3));
        }
        .sd-node .react-flow__handle {
          width: 7px;
          height: 7px;
          background: rgb(var(--c-panel3));
          border: 2px solid rgb(var(--c-linestrong));
        }
        .react-flow__edge-path {
          stroke: rgb(var(--c-accent));
          stroke-width: 1.7;
          filter: drop-shadow(0 0 3px rgb(var(--c-alert)));
        }
        .react-flow__edge.animated .react-flow__edge-path {
          stroke-dasharray: 7 5;
          animation: sd-edge-flow 0.75s linear infinite;
        }
        @keyframes sd-edge-flow {
          to {
            stroke-dashoffset: -12;
          }
        }
        .react-flow__edge.selected .react-flow__edge-path {
          stroke: rgb(var(--c-accent));
          stroke-width: 2.5;
          filter: drop-shadow(0 0 4px rgb(var(--c-alert)));
        }
        .react-flow__edge-text {
          fill: rgb(var(--c-onaccent));
          font: 10px / 1.2 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          font-weight: 600;
          letter-spacing: -0.01em;
        }
        .react-flow__edge-textbg {
          fill: rgb(var(--c-fg));
          stroke: rgb(var(--c-linestrong));
          stroke-width: 1px;
          rx: 5px;
          ry: 5px;
        }
        .react-flow__edge.selected .react-flow__edge-textbg {
          stroke: rgb(var(--c-accent));
          stroke-width: 1.5px;
          fill: rgb(var(--c-onaccent));
        }
        .react-flow__edge.selected .react-flow__edge-text {
          fill: rgb(var(--c-accent));
        }
        .react-flow__pane, .react-flow__renderer { touch-action: none; }
        .react-flow__controls {
          bottom: 18px;
          left: 18px;
          box-shadow: none;
          border: 1px solid var(--line);
          border-radius: 6px;
          overflow: hidden;
        }
        .react-flow__controls-button {
          width: 28px;
          height: 28px;
          background: rgb(var(--c-panel));
          border-bottom: 1px solid var(--line);
          fill: rgb(var(--c-muted));
        }
        .react-flow__minimap {
          bottom: 18px;
          right: 18px;
          border: 1px solid var(--line);
          border-radius: 7px;
          overflow: hidden;
          background: rgb(var(--c-panel3));
        }
        .property-body {
          padding: 0 17px;
          overflow: auto;
        }
        .preview {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 0 18px;
          border-bottom: 1px solid var(--line);
          margin-bottom: 18px;
        }
        .properties label {
          display: block;
          margin-bottom: 17px;
          color: rgb(var(--c-muted));
          font-size: 10px;
          letter-spacing: 0.04em;
        }
        .properties input,
        .properties select,
        .properties textarea {
          display: block;
          width: 100%;
          margin-top: 7px;
          padding: 9px 10px;
          color: rgb(var(--c-fg));
          background: rgb(var(--c-panel2));
          border: 1px solid rgb(var(--c-linestrong));
          border-radius: 5px;
          outline: 0;
          font: 11px monospace;
        }
        .properties input:focus,
        .properties select:focus,
        .properties textarea:focus {
          border-color: var(--orange);
        }
        .delete-property {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          width: 100%;
          margin: 5px 0 20px;
          padding: 9px 10px;
          border: 1px solid rgb(var(--c-linestrong));
          border-radius: 5px;
          background: rgb(var(--c-panel3));
          color: rgb(var(--c-accent));
          font: 11px monospace;
          cursor: pointer;
        }
        .delete-property:hover {
          border-color: rgb(var(--c-linestrong));
          background: rgb(var(--c-panel));
          color: rgb(var(--c-accent));
        }
        .context-menu {
          position: fixed;
          z-index: 30;
          min-width: 156px;
          padding: 4px;
          background: rgb(var(--c-panel));
          border: 1px solid rgb(var(--c-linestrong));
          border-radius: 6px;
          box-shadow: 0 12px 28px rgb(var(--c-fg) / 0.14);
        }
        .context-menu button {
          display: flex;
          align-items: center;
          gap: 8px;
          width: 100%;
          padding: 8px 9px;
          border: 0;
          border-radius: 4px;
          background: none;
          color: rgb(var(--c-accent));
          font: 11px monospace;
          text-align: left;
          cursor: pointer;
        }
        .context-menu button:hover {
          background: rgb(var(--c-panel));
          color: rgb(var(--c-accent));
        }
        .properties textarea {
          height: 110px;
          resize: vertical;
        }
        .toast {
          position: fixed;
          right: 22px;
          bottom: 22px;
          display: flex;
          gap: 8px;
          padding: 11px 14px;
          background: rgb(var(--c-panel3));
          border: 1px solid rgb(var(--c-linestrong));
          border-radius: 5px;
          color: rgb(var(--c-fg));
          font-size: 11px;
        }
        @media (max-width: 900px) {
          .sidebar {
            width: 220px;
          }
          .properties {
            width: 230px;
          }
          .brand {
            min-width: auto;
          }
          .diagram-title {
            display: none;
          }
        }
        @media (max-width: 680px) {
          .sidebar {
            width: 58px;
          }
          .side-title {
            padding: 16px 12px;
          }
          .side-title > div,
          .search,
          .category,
          .component-list button span:not(.plus),
          .component-list button .plus,
          .sidebar footer {
            display: none;
          }
          .brand small {
            display: none;
          }
          .playground-heading {
            display: none;
          }
          .brand b {
            white-space: nowrap;
          }
          .component-list button {
            justify-content: center;
          }
          .properties {
            position: absolute;
            z-index: 20;
            right: 0;
            top: 64px;
            bottom: 0;
            box-shadow: -10px 0 30px rgb(var(--c-fg) / 0.14);
          }
          .actions i,
          .actions .tool:nth-of-type(3),
          .actions .tool:nth-of-type(4) {
            display: none;
          }
          .save {
            padding: 8px;
          }
          .canvas-label small {
            display: none;
          }
        }
      `}</style>
        </div>
      )}
    </>
  );
}

export default function PlaygroundPage() {
  return (
    <Suspense fallback={
      <div className="flex h-screen w-screen items-center justify-center bg-[#0e1213] text-on-surface font-mono text-sm">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-surface-tint animate-ping" />
          <span>Loading System Design Canvas...</span>
        </div>
      </div>
    }>
      <ReactFlowProvider>
        <Editor />
      </ReactFlowProvider>
    </Suspense>
  );
}
